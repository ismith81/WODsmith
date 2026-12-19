import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { supabase } from './lib/supabase.js';
import { isDay, longDay, mondayOf, sundayOf } from './lib/weeks.js';
import { checkDraft, keepReason, nextPeriod, snapPeriod, weeksOf } from './lib/periods.js';
import Icon from './Icon.jsx';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const column = { display: 'flex', flexDirection: 'column', gap: 4 };
const visuallyHidden = { position: 'absolute', width: 1, height: 1, overflow: 'hidden' };

const DB_MESSAGES = {
  '23P01': 'These dates now overlap another period, perhaps changed in another window. Reload the page to see the current periods.',
  '42501': 'This account may not change periods.',
};
const dbMessage = (error) => DB_MESSAGES[error.code] ?? `The change did not go through: ${error.message}`;

function localToday() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function status(period, today) {
  if (today < period.starts_on) return 'Upcoming';
  if (today > period.ends_on) return 'Done';
  const weeks = weeksOf(period);
  return `Now, week ${weeks.indexOf(mondayOf(today)) + 1} of ${weeks.length}`;
}

export default function Periods({ role, periods, filledWeeks, onChanged, signOut }) {
  const [open, setOpen] = useState(null);
  const opener = useRef(null);
  const newButton = useRef(null);
  const canEdit = role === 'head_coach';
  const today = localToday();

  function openSheet(period, from) {
    opener.current = from;
    setOpen(period);
  }

  function closeSheet(deleted) {
    setOpen(null);
    // A deleted period takes its row, and the row's button, with it.
    (deleted ? newButton : opener).current?.focus();
  }

  return (
    <main className="pg" style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px', minHeight: 32 }}>
        <h1>Periods</h1>
        <span style={{ color: 'var(--tx3)', fontSize: 14 }}>{plural(periods.length, 'period')}</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          {canEdit && (
            <button
              ref={newButton}
              className="b p"
              type="button"
              onClick={(event) => openSheet({ id: null, ...nextPeriod(periods, today) }, event.currentTarget)}
            >
              <Icon size={14}>
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </Icon>
              New period
            </button>
          )}
          {signOut}
        </div>
      </div>
      <p className="hint">A period holds the weeks you plan as one whole, such as a year or a season. Periods never overlap.</p>
      <div style={{ background: 'var(--sf)', borderRadius: 12, overflowX: 'auto' }}>
        <table className="t" style={{ minWidth: 620 }}>
          <thead>
            <tr>
              <th scope="col">Period</th>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col">Weeks</th>
              <th scope="col">Status</th>
              {canEdit && (
                <th scope="col">
                  <span style={visuallyHidden}>Edit</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {periods.length === 0 && (
              <tr>
                <td colSpan={canEdit ? 6 : 5}>No periods yet.</td>
              </tr>
            )}
            {periods.map((period) => (
              <tr
                key={period.id}
                className={canEdit ? 'klik' : undefined}
                onClick={canEdit ? (event) => openSheet(period, event.currentTarget.querySelector('button')) : undefined}
              >
                <th scope="row" style={{ fontWeight: 500 }}>
                  {period.name}
                </th>
                <td>{longDay(period.starts_on)}</td>
                <td>{longDay(period.ends_on)}</td>
                <td>{weeksOf(period).length}</td>
                <td>{status(period, today)}</td>
                {canEdit && (
                  <td style={{ textAlign: 'right' }}>
                    <button type="button" className="ib" style={{ width: 28, height: 28 }} aria-label={`Edit ${period.name}`} title="Edit">
                      <Icon size={14}>
                        <path d="M12 20h9" />
                        <path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />
                      </Icon>
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && <PeriodSheet start={open} periods={periods} filledWeeks={filledWeeks} onClose={closeSheet} onChanged={onChanged} />}
    </main>
  );
}

function PeriodSheet({ start, periods, filledWeeks, onClose, onChanged }) {
  const [draft, setDraft] = useState(start);
  const [moved, setMoved] = useState({});
  const [problem, setProblem] = useState(null);
  const [dbError, setDbError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const sheet = useRef(null);
  const deleteButton = useRef(null);
  const keep = start.id ? keepReason(start, filledWeeks) : null;
  const span = isDay(draft.starts_on) && isDay(draft.ends_on) && draft.starts_on <= draft.ends_on ? snapPeriod(draft) : null;

  function change(event) {
    const { name, value } = event.target;
    setDraft((d) => ({ ...d, [name]: value }));
    setMoved((m) => ({ ...m, [name]: null }));
    setProblem((p) => (p?.field === name ? null : p));
  }

  function snap(event, toWeekEdge) {
    const { name, value } = event.target;
    if (!isDay(value) || toWeekEdge(value) === value) return;
    setDraft((d) => ({ ...d, [name]: toWeekEdge(value) }));
    setMoved((m) => ({ ...m, [name]: `Moved to ${longDay(toWeekEdge(value))}, so the period holds whole weeks.` }));
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const result = checkDraft(periods, draft, filledWeeks);
    if (!result.ok) {
      // Render the message first, so the field's description is in place when focus lands on it.
      flushSync(() => setProblem(result));
      event.currentTarget.elements[result.field].focus();
      return;
    }
    const { id, name, starts_on, ends_on } = result.period;
    setBusy(true);
    setDbError(null);
    // select() returns the written row; an empty answer means the period is gone.
    const { data, error } = id
      ? await supabase.from('periods').update({ name, starts_on, ends_on }).eq('id', id).select('id')
      : await supabase.from('periods').insert({ name, starts_on, ends_on }).select('id');
    setBusy(false);
    if (error) return setDbError(dbMessage(error));
    if (!data.length) return setDbError('This period was deleted in another window. Reload the page to see the current periods.');
    onClose(false);
    onChanged();
  }

  async function remove() {
    if (busy) return;
    setBusy(true);
    setDbError(null);
    const { error } = await supabase.from('periods').delete().eq('id', start.id);
    setBusy(false);
    if (error) return setDbError(dbMessage(error));
    onClose(true);
    onChanged();
  }

  function stopConfirming() {
    flushSync(() => setConfirming(false));
    deleteButton.current.focus();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') return onClose(false);
    if (event.key !== 'Tab') return;
    const items = sheet.current.querySelectorAll('input, button');
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === sheet.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const describedBy = (name) => [moved[name] && `${name}-moved`, problem?.field === name && `${name}-problem`].filter(Boolean).join(' ') || undefined;
  const field = (name) => ({
    name,
    className: 'fld',
    value: draft[name],
    onChange: change,
    'aria-invalid': problem?.field === name || undefined,
    'aria-describedby': describedBy(name),
  });
  const notes = (name) => (
    <>
      {moved[name] && (
        <p id={`${name}-moved`} className="msg" role="status">
          {moved[name]}
        </p>
      )}
      {problem?.field === name && (
        <p id={`${name}-problem`} className="msg" style={{ color: 'var(--at)' }}>
          {problem.message}
        </p>
      )}
    </>
  );

  return (
    <>
      <div className="shw" onClick={() => onClose(false)} />
      <div ref={sheet} className="sheet" role="dialog" aria-modal="true" aria-labelledby="period-sheet-title" tabIndex={-1} onKeyDown={onKeyDown}>
        <div className="shh">
          <h2 id="period-sheet-title">{start.id ? start.name : 'New period'}</h2>
          <button type="button" className="ib" aria-label="Close" title="Close" onClick={() => onClose(false)}>
            <Icon>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </Icon>
          </button>
        </div>
        <form id="period-form" className="shb" onSubmit={save} noValidate>
          <div style={column}>
            <label className="lb">
              Name
              <input {...field('name')} autoFocus autoComplete="off" />
            </label>
            {notes('name')}
          </div>
          <div style={column}>
            <label className="lb">
              From
              <input {...field('starts_on')} type="date" onBlur={(event) => snap(event, mondayOf)} />
            </label>
            {notes('starts_on')}
          </div>
          <div style={column}>
            <label className="lb">
              To
              <input {...field('ends_on')} type="date" onBlur={(event) => snap(event, sundayOf)} />
            </label>
            {notes('ends_on')}
          </div>
          {span && (
            <p className="hint">
              {longDay(span.starts_on)} to {longDay(span.ends_on)} · {plural(weeksOf(span).length, 'week')}
            </p>
          )}
          <p className="hint">A period starts on a Monday and ends on a Sunday, so a week never belongs to two periods.</p>
          {dbError && (
            <p className="msg" role="alert" style={{ color: 'var(--at)' }}>
              {dbError}
            </p>
          )}
        </form>
        <div className="shf" style={{ flexWrap: 'wrap' }}>
          {confirming ? (
            <>
              <span id="delete-question" className="msg" style={{ flex: '1 1 100%', padding: '0 12px' }}>
                Delete {start.name}? This cannot be undone.
              </span>
              <button type="button" className="b g" style={{ marginLeft: 'auto' }} autoFocus aria-describedby="delete-question" onClick={stopConfirming}>
                Keep
              </button>
              <button type="button" className="b" aria-describedby="delete-question" onClick={remove}>
                {busy ? 'Deleting…' : 'Delete'}
              </button>
            </>
          ) : (
            <>
              {start.id && (
                <button
                  ref={deleteButton}
                  type="button"
                  className={keep ? 'b g off' : 'b g'}
                  aria-disabled={keep ? true : undefined}
                  aria-describedby={keep ? 'keep-reason' : undefined}
                  onClick={() => {
                    if (!keep) setConfirming(true);
                  }}
                >
                  Delete period
                </button>
              )}
              {keep && (
                <span id="keep-reason" className="hint" style={{ flex: '1 1 120px' }}>
                  {keep}
                </span>
              )}
              <button type="submit" form="period-form" className="b p" style={{ marginLeft: 'auto' }}>
                {busy ? 'Saving…' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
