import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const HEAD = '00000000-0000-0000-0000-00000000000a';
const COACH = '00000000-0000-0000-0000-00000000000b';
const STRANGER = '00000000-0000-0000-0000-00000000000c';
const RLS = /row-level security/;
const asAnon = () => db.exec('reset role; set role anon; reset request.jwt.claim.sub;');

let db;
const as = (uid) => db.exec(`reset role; set role authenticated; set request.jwt.claim.sub = '${uid}';`);
const asOwner = () => db.exec('reset role; reset request.jwt.claim.sub;');
const rows = async (sql, params) => (await db.query(sql, params)).rows;
const count = async (table) => (await rows(`select count(*)::int as n from public.${table}`))[0].n;

before(async () => {
  db = await PGlite.create();
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create role anon;
    create role authenticated;
    grant usage on schema auth to anon, authenticated;
    -- As on Supabase: every new table and function in public is open to both roles until the schema takes rights away.
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;
  `);
  const schema = await readFile(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
  await db.exec(schema);
  await db.exec(schema);
  await db.exec(`
    grant usage on schema public to anon, authenticated;
    insert into auth.users (id) values ('${HEAD}'), ('${COACH}'), ('${STRANGER}');
    insert into public.profiles (user_id, role, name) values ('${HEAD}', 'head_coach', 'Head'), ('${COACH}', 'coach', 'Coach');
  `);
});

test('periods hold whole weeks and never overlap', async () => {
  await as(HEAD);
  await assert.rejects(
    db.query(`insert into public.periods (name, starts_on, ends_on) values ('Tuesday', '2025-12-30', '2027-01-03')`),
    /check constraint/,
  );
  await db.query(`insert into public.periods (name, starts_on, ends_on) values ('2026', '2025-12-29', '2027-01-03')`);
  await assert.rejects(
    db.query(`insert into public.periods (name, starts_on, ends_on) values ('Overlap', '2026-12-28', '2027-12-26')`),
    /exclusion constraint/,
  );
  await db.query(`insert into public.periods (name, starts_on, ends_on) values ('2027', '2027-01-04', '2028-01-02')`);
  assert.deepEqual(await rows('select name from public.periods order by starts_on'), [{ name: '2026' }, { name: '2027' }]);
});

test('publish_week appends a version only when the content changed', async () => {
  await as(HEAD);
  const publish = async (content) =>
    (await rows('select public.publish_week($1, $2::jsonb) as nr', ['2026-01-05', JSON.stringify(content)]))[0].nr;
  assert.equal(await publish({ mon: 'Fran', tue: 'Grace' }), 1);
  assert.equal(await publish({ tue: 'Grace', mon: 'Fran' }), null);
  assert.equal(await publish({ mon: 'Fran', tue: 'Helen' }), 2);
  assert.deepEqual(await rows('select nr, content, published_by from public.week_versions order by nr'), [
    { nr: 1, content: { mon: 'Fran', tue: 'Grace' }, published_by: HEAD },
    { nr: 2, content: { mon: 'Fran', tue: 'Helen' }, published_by: HEAD },
  ]);
});

test('published versions cannot be changed or removed, not even by the head coach', async () => {
  await as(HEAD);
  await assert.rejects(db.query(`update public.week_versions set content = '{}'`), /permission denied/);
  await assert.rejects(db.query('delete from public.week_versions'), /permission denied/);
  assert.deepEqual(await rows('select nr, content from public.week_versions where nr = 1'), [
    { nr: 1, content: { mon: 'Fran', tue: 'Grace' } },
  ]);
});

test('a coach reads published versions but never the plan, and cannot write', async () => {
  await as(HEAD);
  await db.query(`insert into public.weeks (monday, content) values ('2026-01-05', '{"mon": "Fran"}'), ('2026-01-12', '{"mon": "Cindy"}')`);
  await db.query(`insert into public.setup (data) values ('{"classes": []}')`);
  assert.equal(await count('weeks'), 2);

  await as(COACH);
  assert.equal(await count('weeks'), 0);
  assert.equal(await count('week_versions'), 2);
  assert.equal(await count('periods'), 2);
  assert.equal(await count('setup'), 1);
  assert.deepEqual(await rows('select user_id from public.profiles'), [{ user_id: COACH }]);
  await assert.rejects(db.query(`insert into public.periods (name, starts_on, ends_on) values ('2028', '2028-01-03', '2028-12-31')`), RLS);
  await assert.rejects(db.query(`insert into public.weeks (monday, content) values ('2026-01-19', '{}')`), RLS);
  await assert.rejects(db.query(`insert into public.week_versions (monday, nr, content) values ('2026-01-19', 1, '{}')`), RLS);
  await assert.rejects(db.query(`select public.publish_week('2026-01-19', '{}')`), RLS);
  assert.equal((await db.query(`update public.periods set name = 'Mine'`)).affectedRows, 0);
});

test('latest_week_versions gives a coach the newest version of each week only', async () => {
  await as(HEAD);
  await db.query(`select public.publish_week('2026-01-12', '{"mon": "Cindy"}')`);
  await as(COACH);
  assert.deepEqual(await rows('select monday::text, nr, content from public.latest_week_versions order by monday'), [
    { monday: '2026-01-05', nr: 2, content: { mon: 'Fran', tue: 'Helen' } },
    { monday: '2026-01-12', nr: 1, content: { mon: 'Cindy' } },
  ]);
  // Without its own revoke the view would still fail for a visitor, but one step later, on week_versions.
  await asAnon();
  await assert.rejects(count('latest_week_versions'), /permission denied for view latest_week_versions/);
});

test('a signed-in user without a profile reads nothing', async () => {
  await as(STRANGER);
  for (const table of ['profiles', 'periods', 'weeks', 'week_versions', 'latest_week_versions', 'setup']) {
    assert.equal(await count(table), 0, table);
  }
});

test('a visitor who is not signed in reaches no table', async () => {
  await asAnon();
  for (const table of ['profiles', 'periods', 'weeks', 'week_versions', 'latest_week_versions', 'setup']) {
    await assert.rejects(count(table), /permission denied/, table);
  }
});

test('the owner still sees every row, so the reads above were filtered by policy', async () => {
  await asOwner();
  assert.deepEqual(
    await Promise.all(['profiles', 'periods', 'weeks', 'week_versions', 'latest_week_versions', 'setup'].map(count)),
    [2, 2, 2, 3, 2, 1],
  );
});
