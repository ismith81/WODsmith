import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, addWeeks, isDay, isoWeek, longDay, mondayOf, shortRange, sundayOf, weekRange } from '../src/lib/weeks.js';
import { checkDraft, checkPeriod, keepReason, newYearAt, nextPeriod, periodOf, rotationWeek, snapPeriod, weeksOf } from '../src/lib/periods.js';
import { canPublish, lessonsOf, planOf, publishStatus, resolveWeek, sameContent, weekStatus, withLesson } from '../src/lib/publish.js';

const y2026 = { id: 'a', name: '2026', starts_on: '2025-12-29', ends_on: '2027-01-03' };
const y2027 = { id: 'b', name: '2027', starts_on: '2027-01-04', ends_on: '2028-01-02' };
const season = { id: 'c', name: 'Year 2028', starts_on: '2028-01-03', ends_on: '2028-12-31' };
const oneToN = (n) => Array.from({ length: n }, (_, i) => i + 1);

test('day arithmetic stays on whole days across DST and leap days', () => {
  assert.equal(mondayOf('2026-03-29'), '2026-03-23');
  assert.equal(sundayOf('2026-03-23'), '2026-03-29');
  assert.equal(mondayOf('2026-10-26'), '2026-10-26');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2028-03-01', -1), '2028-02-29');
  assert.equal(addWeeks('2026-12-28', 1), '2027-01-04');
});

test('ISO week numbers', () => {
  assert.deepEqual(isoWeek('2025-12-29'), { year: 2026, week: 1 });
  assert.deepEqual(isoWeek('2027-01-03'), { year: 2026, week: 53 });
  assert.deepEqual(isoWeek('2027-01-04'), { year: 2027, week: 1 });
  assert.deepEqual(isoWeek('2028-01-02'), { year: 2027, week: 52 });
});

test('2026 holds 53 weeks and 2027 holds 52', () => {
  const weeks2026 = weeksOf(y2026);
  assert.equal(weeks2026.length, 53);
  assert.equal(weeks2026[0], '2025-12-29');
  assert.equal(weeks2026[52], '2026-12-28');
  assert.deepEqual(weeks2026.map((m) => isoWeek(m).week), oneToN(53));
  assert.ok(weeks2026.every((m) => isoWeek(m).year === 2026));

  const weeks2027 = weeksOf(y2027);
  assert.equal(weeks2027.length, 52);
  assert.equal(weeks2027[51], '2027-12-27');
  assert.deepEqual(weeks2027.map((m) => isoWeek(m).week), oneToN(52));
});

test('a September to August season snaps to whole weeks and runs over New Year', () => {
  const s = snapPeriod({ name: 'Season 27/28', starts_on: '2027-09-01', ends_on: '2028-08-31' });
  assert.deepEqual(s, { name: 'Season 27/28', starts_on: '2027-08-30', ends_on: '2028-09-03' });

  const weeks = weeksOf(s);
  assert.equal(weeks.length, 53);
  const i = weeks.indexOf('2027-12-20');
  assert.deepEqual(weeks.slice(i, i + 4).map((m) => isoWeek(m).week), [51, 52, 1, 2]);
  assert.deepEqual(weeks.slice(i, i + 4).map((m) => rotationWeek(s, m, 4)), [0, 1, 2, 3]);
  assert.equal(rotationWeek(s, '2027-08-30', 4), 0);
  assert.equal(rotationWeek(s, '2027-08-23', 4), -1);
  assert.equal(rotationWeek(s, '2028-09-04', 4), -1);
});

test('periodOf finds the period that holds a day', () => {
  assert.equal(periodOf([y2026, y2027], '2027-01-03'), y2026);
  assert.equal(periodOf([y2026, y2027], '2027-01-04'), y2027);
  assert.equal(periodOf([y2026, y2027], '2028-01-03'), null);
});

test('checkPeriod snaps and accepts an adjacent period', () => {
  assert.deepEqual(checkPeriod([y2026], { name: '2027', starts_on: '2027-01-06', ends_on: '2027-12-29' }, []), {
    ok: true,
    period: { name: '2027', starts_on: '2027-01-04', ends_on: '2028-01-02' },
  });
});

test('checkPeriod rejects an end before the start', () => {
  assert.deepEqual(checkPeriod([], { name: 'x', starts_on: '2027-05-03', ends_on: '2027-05-02' }, []), {
    ok: false,
    reason: 'order',
  });
});

test('checkPeriod rejects an overlap and ignores the period being changed', () => {
  assert.deepEqual(checkPeriod([y2026, y2027], { name: 'x', starts_on: '2027-01-01', ends_on: '2027-03-01' }, []), {
    ok: false,
    reason: 'overlap',
    with: y2026,
  });
  assert.equal(checkPeriod([y2026, y2027], { ...y2027, ends_on: '2028-02-01' }, []).ok, true);
  assert.equal(checkPeriod([y2026, y2027, season], { ...y2027, ends_on: '2028-02-01' }, []).with, season);
});

test('checkPeriod rejects a range that leaves filled weeks outside', () => {
  const shorter = { ...y2027, ends_on: '2027-06-27' };
  assert.deepEqual(checkPeriod([y2026, y2027], shorter, ['2027-01-04', '2027-06-21', '2027-06-28', '2027-12-27']), {
    ok: false,
    reason: 'orphans',
    weeks: ['2027-06-28', '2027-12-27'],
  });
});

test('longDay and isDay', () => {
  assert.equal(longDay('2027-06-28'), 'Mon 28 Jun 2027');
  assert.equal(isDay('2027-06-28'), true);
  assert.equal(isDay(''), false);
  assert.equal(isDay('20270-06-28'), false);
});

test('checkDraft trims the name and snaps the dates of a new period', () => {
  assert.deepEqual(checkDraft([y2026, y2027], { id: null, name: ' 2028 ', starts_on: '2028-01-05', ends_on: '2028-12-28' }, ['2026-03-02']), {
    ok: true,
    period: { id: null, name: '2028', starts_on: '2028-01-03', ends_on: '2028-12-31' },
  });
});

test('checkDraft names the field to fix', () => {
  const draft = { id: null, name: '2028', starts_on: '2028-01-03', ends_on: '2028-12-31' };
  assert.deepEqual(checkDraft([], { ...draft, name: '  ' }, []), { ok: false, field: 'name', message: 'Give the period a name.' });
  assert.deepEqual(checkDraft([], { ...draft, starts_on: '' }, []), { ok: false, field: 'starts_on', message: 'Pick the first day of the period.' });
  assert.deepEqual(checkDraft([], { ...draft, ends_on: '' }, []), { ok: false, field: 'ends_on', message: 'Pick the last day of the period.' });
  assert.deepEqual(checkDraft([], { ...draft, ends_on: '2027-12-26' }, []), { ok: false, field: 'ends_on', message: 'The end is before the start.' });
});

test('checkDraft puts an overlap at the date that runs into the other period', () => {
  const overlap = 'That overlaps 2027, Mon 4 Jan 2027 to Sun 2 Jan 2028. Periods never overlap, so every week belongs to one period.';
  assert.deepEqual(checkDraft([y2027], { id: null, name: 'x', starts_on: '2027-12-01', ends_on: '2028-06-25' }, []), {
    ok: false,
    field: 'starts_on',
    message: overlap,
  });
  assert.deepEqual(checkDraft([y2027], { id: null, name: 'x', starts_on: '2026-06-01', ends_on: '2027-02-07' }, []), {
    ok: false,
    field: 'ends_on',
    message: overlap,
  });
});

test('checkDraft counts only the filled weeks the period holds now', () => {
  const filled = ['2026-03-02', '2027-01-04', '2027-06-28', '2027-12-27'];
  assert.deepEqual(checkDraft([y2026, y2027], { ...y2027, ends_on: '2027-06-27' }, filled), {
    ok: false,
    field: 'ends_on',
    message: '2 planned or published weeks would fall outside this period, the first in the week of Mon 28 Jun 2027. Keep them inside.',
  });
  assert.deepEqual(checkDraft([y2026, y2027], { ...y2027, starts_on: '2027-01-11' }, filled), {
    ok: false,
    field: 'starts_on',
    message: '1 planned or published week would fall outside this period, the first in the week of Mon 4 Jan 2027. Keep them inside.',
  });
});

test('keepReason blocks deleting a period that holds filled weeks', () => {
  assert.equal(keepReason(y2027, ['2026-03-02', '2027-01-04', '2028-01-03']), 'This period holds 1 planned or published week, so it cannot be deleted.');
  assert.equal(keepReason(y2027, ['2027-01-04', '2027-12-27']), 'This period holds 2 planned or published weeks, so it cannot be deleted.');
  assert.equal(keepReason(y2027, ['2026-03-02', '2028-01-03']), null);
});

test('nextPeriod continues after the latest period', () => {
  assert.deepEqual(nextPeriod([y2026], '2026-12-19'), { name: '2027', starts_on: '2027-01-04', ends_on: '2028-01-02' });
  assert.deepEqual(nextPeriod([y2027, y2026], '2026-12-19'), { name: '2028', starts_on: '2028-01-03', ends_on: '2028-12-31' });
  assert.deepEqual(nextPeriod([{ id: 'd', name: 'Season 27/28', starts_on: '2027-08-30', ends_on: '2028-09-03' }], '2026-12-19'), {
    name: '',
    starts_on: '2028-09-04',
    ends_on: '2029-09-02',
  });
});

test('nextPeriod with no periods covers the current ISO year, a 53-week year included', () => {
  assert.deepEqual(nextPeriod([], '2026-12-19'), { name: '2026', starts_on: '2025-12-29', ends_on: '2027-01-03' });
  assert.deepEqual(nextPeriod([], '2027-01-02'), { name: '2026', starts_on: '2025-12-29', ends_on: '2027-01-03' });
});

test('sameContent ignores key order but not array order', () => {
  assert.equal(sameContent({ a: 1, b: { c: [1, 2], d: null } }, { b: { d: null, c: [1, 2] }, a: 1 }), true);
  assert.equal(sameContent({ a: [1, 2] }, { a: [2, 1] }), false);
  assert.equal(sameContent({ a: 1 }, { a: 1, b: undefined }), false);
  assert.equal(sameContent({ a: '1' }, { a: 1 }), false);
  assert.equal(sameContent([], {}), false);
  assert.equal(sameContent({}, null), false);
});

test('publishStatus', () => {
  assert.equal(publishStatus({ a: 1 }, null), 'unpublished');
  assert.equal(publishStatus({ a: 1, b: 2 }, { nr: 3, content: { b: 2, a: 1 } }), 'published');
  assert.equal(publishStatus({ a: 1 }, { nr: 3, content: { a: 2 } }), 'changed');
});

test('weekStatus tells an empty week from one that is not published, and canPublish follows it', () => {
  const fran = { 'mon.cf': { text: 'Fran' } };
  const published = { nr: 1, content: resolveWeek('2027-01-04', fran, timetable) };
  const statuses = [
    weekStatus('2027-01-04', {}, null, timetable),
    weekStatus('2027-01-04', fran, null, timetable),
    weekStatus('2027-01-04', fran, published, timetable),
    weekStatus('2027-01-04', { 'mon.cf': { text: 'Grace' } }, published, timetable),
    weekStatus('2027-01-04', {}, published, timetable),
  ];
  assert.deepEqual(statuses, ['empty', 'unpublished', 'published', 'changed', 'changed']);
  assert.deepEqual(statuses.map(canPublish), [false, true, false, true, true]);
});

test('shortRange names the days of a week without weekdays or year', () => {
  assert.equal(shortRange('2026-12-14'), '14 Dec to 20 Dec');
  assert.equal(shortRange('2026-12-28'), '28 Dec to 3 Jan');
});

test('newYearAt marks only the first week of a new ISO year after the first row', () => {
  const marks = (period) => weeksOf(period).flatMap((m, i, all) => (newYearAt(all, i) ? [[m, newYearAt(all, i)]] : []));
  assert.deepEqual(marks(snapPeriod({ starts_on: '2027-09-01', ends_on: '2028-08-31' })), [['2028-01-03', 2028]]);
  assert.deepEqual(marks(y2026), []);
  assert.deepEqual(marks({ starts_on: '2026-12-28', ends_on: '2027-01-17' }), [['2027-01-04', 2027]]);
});

test('weekRange names the days of a week, with both years when it runs into the next year', () => {
  assert.equal(weekRange('2026-05-11'), 'Mon 11 May to Sun 17 May 2026');
  assert.equal(weekRange('2026-12-28'), 'Mon 28 Dec 2026 to Sun 3 Jan 2027');
});

const timetable = [
  { id: 'cf', name: 'CrossFit', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] },
  { id: '50', name: '50+', days: ['mon', 'wed', 'fri'] },
  { id: 'pl', name: 'Powerlift', days: ['mon'] },
];
const plan = { 'mon.pl': { text: '5 x 5 back squat' }, 'mon.cf': { text: 'Fran' }, 'sun.cf': { text: 'Murph' } };

test('lessonsOf lists every lesson of the week in timetable order, empty ones too', () => {
  const days = lessonsOf('2026-05-11', plan, timetable);
  assert.deepEqual(days.map((d) => d.day), ['2026-05-11', '2026-05-12', '2026-05-13', '2026-05-14', '2026-05-15', '2026-05-16', '2026-05-17']);
  assert.deepEqual(days[0].lessons, [
    { key: 'mon.cf', class: 'CrossFit', text: 'Fran' },
    { key: 'mon.50', class: '50+', text: '' },
    { key: 'mon.pl', class: 'Powerlift', text: '5 x 5 back squat' },
  ]);
  assert.deepEqual(days[1].lessons, [{ key: 'tue.cf', class: 'CrossFit', text: '' }]);
});

test('resolveWeek gives all seven days with only the lessons that have text', () => {
  assert.deepEqual(resolveWeek('2026-12-28', plan, timetable), {
    days: [
      {
        day: '2026-12-28',
        lessons: [
          { key: 'mon.cf', class: 'CrossFit', text: 'Fran' },
          { key: 'mon.pl', class: 'Powerlift', text: '5 x 5 back squat' },
        ],
      },
      { day: '2026-12-29', lessons: [] },
      { day: '2026-12-30', lessons: [] },
      { day: '2026-12-31', lessons: [] },
      { day: '2027-01-01', lessons: [] },
      { day: '2027-01-02', lessons: [] },
      { day: '2027-01-03', lessons: [{ key: 'sun.cf', class: 'CrossFit', text: 'Murph' }] },
    ],
  });
});

test('planOf gives back the plan a snapshot was made from', () => {
  assert.deepEqual(planOf(resolveWeek('2026-05-11', plan, timetable)), plan);
  assert.deepEqual(planOf(resolveWeek('2026-05-11', {}, timetable)), {});
});

test('withLesson stores a lesson only while it has text', () => {
  assert.deepEqual(withLesson({}, 'tue.cf', 'Grace'), { 'tue.cf': { text: 'Grace' } });
  assert.deepEqual(withLesson(plan, 'mon.cf', 'Helen\n'), { ...plan, 'mon.cf': { text: 'Helen\n' } });
  assert.deepEqual(withLesson(plan, 'mon.cf', ' \n '), { 'mon.pl': { text: '5 x 5 back squat' }, 'sun.cf': { text: 'Murph' } });
  assert.deepEqual(withLesson({ 'mon.cf': { text: 'Fran' } }, 'mon.cf', ''), {});
});

test('the status of a week compares its snapshot with the latest version', () => {
  const snapshot = resolveWeek('2026-05-11', plan, timetable);
  assert.equal(publishStatus(snapshot, null), 'unpublished');
  const stored = JSON.parse(JSON.stringify(snapshot));
  assert.equal(publishStatus(snapshot, { nr: 2, content: stored }), 'published');
  const edited = resolveWeek('2026-05-11', withLesson(plan, 'tue.cf', 'Grace'), timetable);
  assert.equal(publishStatus(edited, { nr: 2, content: stored }), 'changed');
});
