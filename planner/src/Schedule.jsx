import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { supabase } from './lib/supabase.js';
import { addWeeks, isoWeek, localToday, longDay, mondayOf, weekRange } from './lib/weeks.js';
import { periodOf } from './lib/periods.js';
import { lessonsOf, planOf, publishStatus, resolveWeek, sameContent, withLesson } from './lib/publish.js';
import { TIMETABLE } from './lib/timetable.js';
import Icon from './Icon.jsx';
import Sheet from './Sheet.jsx';

const SUB = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, minHeight: 20, fontSize: 14, color: 'var(--tx2)' };
const timeFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const publishedOn = (version) => timeFormat.format(new Date(version.published_at)).replace(',', '');
const headFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
const isEmpty = (plan) => Object.keys(plan).length === 0;
const STATUS = {
  unpublished: () => 'Not published',
  published: (v) => `Published · version ${v.nr}, ${publishedOn(v)}`,
  changed: (v) => `Changes not published · version ${v.nr}, ${publishedOn(v)}`,
};
const dbMessage = (error) => (error.code === '42501' ? 'This account may not change the plan.' : `The change did not go through: ${error.message}`);

const versionsOf = (monday) => supabase.from('week_versions').select('nr, content, published_at').eq('monday', monday).order('nr', { ascending: false });

async function loadWeek(monday, role) {
  // A coach never reads the plan, only published versions.
  const [plan, versions] = await Promise.all([
    role === 'head_coach' ? supabase.from('weeks').select('content').eq('monday', monday).maybeSingle() : { data: null },
    versionsOf(monday),
  ]);
  const failed = [plan, versions].find((result) => result.error);
  if (failed) return { monday, error: failed.error.message };
  return { monday, plan: plan.data?.content ?? {}, versions: versions.data };
}

function periodState(period, today) {
  if (today < period.starts_on) return 'Upcoming';
  return today > period.ends_on ? 'Done' : 'Now';
}

export default function Schedule({ role, periods, onSetup, signOut }) {
  const isHead = role === 'head_coach';
  const today = localToday();
  const [monday, setMonday] = useState(mondayOf(today));
  const [week, setWeek] = useState(null);
  const [tries, setTries] = useState(0);
  const [view, setView] = useState(isHead ? 'plan' : 'published');
  // Lesson fields keep their own text; a new rev remounts them when the plan is replaced as a whole.
  const [rev, setRev] = useState(0);
  const [saving, setSaving] = useState(null);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [versionsOpen, setVersionsOpen] = useState(false);
  // Plans still to write, by Monday. Writes run one at a time, so an older plan never lands after a newer one.
  const outbox = useRef(new Map());
  const draining = useRef(null);
  const menuButton = useRef(null);
  const publishButton = useRef(null);
  const statusLine = useRef(null);
  const versionsButton = useRef(null);

  const period = periodOf(periods, monday);
  const inPeriod = Boolean(period);
  const { week: weekNr } = isoWeek(monday);
  const ready = week?.monday === monday && !week.error ? week : null;

  useEffect(() => {
    if (!inPeriod) return;
    let live = true;
    loadWeek(monday, role)
      .catch((error) => ({ monday, error: error.message }))
      .then((next) => {
        if (!live) return;
        // A plan that failed to save stays what the head coach sees, until it is saved.
        if (outbox.current.has(monday) && !next.error) next.plan = outbox.current.get(monday);
        setWeek(next);
      });
    return () => {
      live = false;
    };
  }, [monday, role, inPeriod, tries]);

  function go(next) {
    setMonday(next);
    setSaving((s) => (s === 'saved' ? null : s));
  }

  function drain() {
    draining.current ??= (async () => {
      setSaving('saving');
      while (outbox.current.size) {
        const [day, content] = outbox.current.entries().next().value;
        // An empty plan has no row, because the period guards count rows as filled weeks.
        const { error } = isEmpty(content)
          ? await supabase.from('weeks').delete().eq('monday', day)
          : await supabase.from('weeks').upsert({ monday: day, content });
        if (error) return setSaving({ message: dbMessage(error) });
        if (outbox.current.get(day) === content) outbox.current.delete(day);
      }
      setSaving('saved');
    })()
      .catch((error) => setSaving({ message: dbMessage(error) }))
      .finally(() => {
        draining.current = null;
      });
    return draining.current;
  }

  function writePlan(next) {
    setWeek((w) => ({ ...w, plan: next }));
    outbox.current.set(monday, next);
    drain();
  }

  function saveLesson(key, text) {
    const next = withLesson(ready.plan, key, text);
    if (!sameContent(next, ready.plan)) writePlan(next);
  }

  async function publish() {
    if (confirm.busy) return;
    const day = monday;
    setConfirm({ busy: true });
    await draining.current;
    if (outbox.current.has(day)) return setConfirm({ error: 'The last change is not saved yet. Use Try again above first.' });
    const published = await supabase.rpc('publish_week', { p_monday: day, p_content: resolveWeek(day, ready.plan, TIMETABLE) });
    if (published.error) return setConfirm({ error: dbMessage(published.error) });
    // A null result means the latest version already holds this content; reading the versions shows it either way.
    const versions = await versionsOf(day);
    if (versions.error) return setConfirm({ error: `Week ${weekNr} is published, but the page could not show it: ${versions.error.message}. Reload the page.` });
    flushSync(() => {
      setWeek((w) => (w.monday === day ? { ...w, versions: versions.data } : w));
      setConfirm(null);
    });
    statusLine.current?.focus();
  }

  function closeConfirm() {
    setConfirm(null);
    publishButton.current?.focus();
  }

  function pick(p) {
    go(p.starts_on <= today && today <= p.ends_on ? mondayOf(today) : p.starts_on);
    setMenu(false);
    menuButton.current.focus();
  }

  function restore(version) {
    writePlan(planOf(version.content));
    setRev((r) => r + 1);
    setView('plan');
    closeVersions();
  }

  function closeVersions() {
    setVersionsOpen(false);
    versionsButton.current?.focus();
  }

  const latest = ready?.versions[0] ?? null;
  const status = ready && isHead ? publishStatus(resolveWeek(monday, ready.plan, TIMETABLE), latest) : null;
  const canPublish = status === 'changed' || (status === 'unpublished' && !isEmpty(ready.plan));
  const showPlan = isHead && view === 'plan';

  return (
    <main className="pg" style={{ padding: '16px 24px 32px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <div style={{ position: 'relative' }}>
          <button ref={menuButton} type="button" className="b" style={{ color: 'var(--tx)' }} aria-expanded={menu} aria-label={`Period: ${period?.name ?? 'none'}`} onClick={() => setMenu(!menu)}>
            {period?.name ?? 'No period'}
            <Icon size={14}>
              <path d="m6 9 6 6 6-6" />
            </Icon>
          </button>
          {menu && (
            <>
              <div className="popw" onClick={() => setMenu(false)} />
              <div
                className="pop"
                style={{ left: 0, right: 'auto', minWidth: 260 }}
                onKeyDown={(event) => {
                  if (event.key !== 'Escape') return;
                  setMenu(false);
                  menuButton.current.focus();
                }}
              >
                <div style={{ padding: '4px 10px 2px', fontSize: 12, fontWeight: 500, color: 'var(--tx3)' }}>Period</div>
                {periods.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    className={p === period ? 'mi on' : 'mi'}
                    aria-current={p === period || undefined}
                    autoFocus={period ? p === period : i === 0}
                    onClick={() => pick(p)}
                  >
                    <span style={{ flex: '1 1 auto' }}>{p.name}</span>{' '}
                    <span className="hint">{periodState(p, today)}</span>
                  </button>
                ))}
                <div style={{ height: 1, background: 'var(--ln)', margin: '4px 0' }} />
                <button type="button" className="mi" autoFocus={!periods.length} onClick={onSetup}>
                  Manage periods
                </button>
              </div>
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button type="button" className="ib" aria-label="Previous week" title="Previous week" onClick={() => go(addWeeks(monday, -1))}>
            <Icon>
              <path d="m15 18-6-6 6-6" />
            </Icon>
          </button>
          <button type="button" className="ib" aria-label="Next week" title="Next week" onClick={() => go(addWeeks(monday, 1))}>
            <Icon>
              <path d="m9 18 6-6-6-6" />
            </Icon>
          </button>
        </div>
        <h1>
          Week {weekNr} <span style={{ color: 'var(--tx3)', fontSize: 14 }}>· {weekRange(monday)}</span>
        </h1>
        {monday !== mondayOf(today) && (
          <button type="button" className="b g" onClick={() => go(mondayOf(today))}>
            Today
          </button>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {showPlan && canPublish && (
            <div style={{ position: 'relative' }}>
              <button ref={publishButton} type="button" className="b p" aria-expanded={Boolean(confirm)} onClick={() => setConfirm(confirm ? null : {})}>
                <Icon size={14}>
                  <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
                  <path d="m21.854 2.147-10.94 10.939" />
                </Icon>
                {latest ? 'Publish changes' : 'Publish'}
              </button>
              {confirm && (
                <>
                  <div className="popw" onClick={closeConfirm} />
                  <div
                    className="pop"
                    role="dialog"
                    aria-labelledby="publish-title"
                    aria-describedby="publish-text"
                    style={{ width: 320, maxWidth: 'calc(100vw - 48px)', padding: 16, gap: 12 }}
                    onKeyDown={(event) => event.key === 'Escape' && closeConfirm()}
                  >
                    <h2 id="publish-title">Publish week {weekNr}?</h2>
                    <p id="publish-text" className="msg">
                      The coaches then see this week as it stands now. Every publication is kept as a version.
                    </p>
                    {confirm.error && (
                      <p className="msg" role="alert" style={{ color: 'var(--at)' }}>
                        {confirm.error}
                      </p>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                      <button type="button" className="b g" onClick={closeConfirm}>
                        Cancel
                      </button>
                      <button type="button" className="b p" autoFocus onClick={publish}>
                        {confirm.busy ? 'Publishing…' : 'Publish'}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
          {isHead && inPeriod && (
            <div className="seg" role="group" aria-label="Version">
              <button type="button" className={view === 'plan' ? 'on' : undefined} aria-pressed={view === 'plan'} onClick={() => setView('plan')}>
                Plan
              </button>
              <button type="button" className={view === 'published' ? 'on' : undefined} aria-pressed={view === 'published'} onClick={() => setView('published')}>
                Published
              </button>
            </div>
          )}
          {isHead && ready?.versions.length > 0 && (
            <button ref={versionsButton} type="button" className="b" onClick={() => setVersionsOpen(true)}>
              Versions
            </button>
          )}
          {signOut}
        </div>
      </div>
      {inPeriod && (
        <div style={SUB}>
          {showPlan && status && (
            <span ref={statusLine} role="status" tabIndex={-1} style={{ outline: 'none' }}>
              {STATUS[status](latest)}
            </span>
          )}
          {!showPlan && latest && (
            <span>
              Version {latest.nr}, published {publishedOn(latest)}.{isHead && ' This is what the coaches see.'}
            </span>
          )}
          {saving === 'saving' && (
            <span className="hint" role="status">
              Saving…
            </span>
          )}
          {saving === 'saved' && (
            <span className="hint" role="status">
              Saved
            </span>
          )}
          {saving?.message && (
            <>
              <span className="msg" role="alert" style={{ color: 'var(--at)' }}>
                Not saved. {saving.message} Your text is still on the page.
              </span>
              <button type="button" className="b g" onClick={drain}>
                Try again
              </button>
            </>
          )}
        </div>
      )}
      {!inPeriod ? (
        <p className="msg">
          This week is in no period.{' '}
          <button type="button" className="lnk" onClick={onSetup}>
            Add a period in Setup
          </button>
        </p>
      ) : week?.monday === monday && week.error ? (
        <div style={SUB}>
          <p className="msg" role="alert">
            Could not load week {weekNr}: {week.error}
          </p>
          <button type="button" className="b g" onClick={() => setTries((n) => n + 1)}>
            Try again
          </button>
        </div>
      ) : !ready ? (
        <p className="msg" role="status">
          Loading…
        </p>
      ) : showPlan ? (
        <WeekGrid key={`${monday}:${rev}`} days={lessonsOf(monday, ready.plan, TIMETABLE)}>
          {(lesson, day) => (
            <div className="cb">
              <textarea
                className="fld grow"
                rows={3}
                defaultValue={lesson.text}
                aria-label={`${lesson.class}, ${longDay(day)}`}
                onBlur={(event) => saveLesson(lesson.key, event.target.value)}
              />
            </div>
          )}
        </WeekGrid>
      ) : latest ? (
        <WeekGrid days={latest.content.days}>{(lesson) => <div className="tx">{lesson.text}</div>}</WeekGrid>
      ) : (
        <p className="msg">Not published yet. The coaches see nothing for week {weekNr}.</p>
      )}
      {versionsOpen && (
        <VersionsSheet weekNr={weekNr} versions={ready.versions} plan={ready.plan} status={status} onUse={restore} onClose={closeVersions} />
      )}
    </main>
  );
}

function WeekGrid({ days, children }) {
  return (
    <div className="wks">
      <div className="wkg">
        {days.map(({ day, lessons }) => (
          <div key={day} className="col">
            <div className="dh" title={longDay(day)}>
              {headFormat.format(new Date(`${day}T00:00:00Z`))}
            </div>
            {lessons.map((lesson) => (
              <div key={lesson.key} className="card">
                <div className="lk">{lesson.class}</div>
                {children(lesson, day)}
              </div>
            ))}
            {!lessons.length && (
              <p className="hint" style={{ padding: '0 10px' }}>
                Nothing planned
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function VersionsSheet({ weekNr, versions, plan, status, onUse, onClose }) {
  const [picked, setPicked] = useState(null);
  const [asking, setAsking] = useState(false);
  const restoreButton = useRef(null);
  const chosen = versions.find((v) => v.nr === picked);
  const inPlan = chosen && sameContent(planOf(chosen.content), plan);

  function stopAsking() {
    flushSync(() => setAsking(false));
    restoreButton.current.focus();
  }

  return (
    <Sheet titleId="versions-title" title={`Versions of week ${weekNr}`} onClose={onClose}>
      <div className="shb">
        <p className="hint">Every publication is kept and never changes. The coaches see the newest.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {versions.map((v, i) => (
            <button
              key={v.nr}
              type="button"
              className={v.nr === picked ? 'li on' : 'li'}
              aria-pressed={v.nr === picked}
              autoFocus={i === 0}
              onClick={() => {
                setPicked(v.nr);
                setAsking(false);
              }}
            >
              <span style={{ fontWeight: 500 }}>Version {v.nr}</span>{' '}
              <span className="sub">
                {publishedOn(v)}
                {i === 0 && ' · the coaches see this'}
              </span>
            </button>
          ))}
        </div>
        {chosen && (
          <section aria-label={`Version ${chosen.nr}`} style={{ display: 'flex', flexDirection: 'column', gap: 12, borderTop: '1px solid var(--ln)', paddingTop: 12 }}>
            {chosen.content.days.every((d) => !d.lessons.length) && <p className="msg">This version is empty.</p>}
            {chosen.content.days
              .filter((d) => d.lessons.length)
              .map((d) => (
                <div key={d.day} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <h3 style={{ margin: 0, fontSize: 12, fontWeight: 500, color: 'var(--tx3)' }}>{longDay(d.day)}</h3>
                  {d.lessons.map((l) => (
                    <div key={l.key}>
                      <div style={{ fontWeight: 500 }}>{l.class}</div>
                      <div style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{l.text}</div>
                    </div>
                  ))}
                </div>
              ))}
          </section>
        )}
      </div>
      {chosen && (
        <div className="shf" style={{ flexWrap: 'wrap' }}>
          {asking ? (
            <>
              <span id="use-question" className="msg" style={{ flex: '1 1 100%', padding: '0 12px' }}>
                Replace the plan with version {chosen.nr}?{status === 'published' ? '' : ' The changes that are not published are lost.'}
              </span>
              <button type="button" className="b g" style={{ marginLeft: 'auto' }} autoFocus aria-describedby="use-question" onClick={stopAsking}>
                Keep the plan
              </button>
              <button type="button" className="b" aria-describedby="use-question" onClick={() => onUse(chosen)}>
                Use version {chosen.nr}
              </button>
            </>
          ) : inPlan ? (
            <span className="hint" style={{ padding: '0 12px' }}>
              The plan holds this version.
            </span>
          ) : (
            <button
              ref={restoreButton}
              type="button"
              className="b p"
              style={{ marginLeft: 'auto' }}
              onClick={() => (isEmpty(plan) ? onUse(chosen) : setAsking(true))}
            >
              Use this version
            </button>
          )}
        </div>
      )}
    </Sheet>
  );
}
