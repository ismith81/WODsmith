import { addDays, addWeeks, isDay, isoWeek, longDay, mondayOf, sundayOf } from './weeks.js';

export const snapPeriod = (period) => ({ ...period, starts_on: mondayOf(period.starts_on), ends_on: sundayOf(period.ends_on) });

export function weeksOf({ starts_on, ends_on }) {
  const mondays = [];
  for (let monday = starts_on; monday <= ends_on; monday = addWeeks(monday, 1)) mondays.push(monday);
  return mondays;
}

// The ISO year to show above week i of a list, only where it differs from the week before.
export function newYearAt(mondays, i) {
  const { year } = isoWeek(mondays[i]);
  return i > 0 && year !== isoWeek(mondays[i - 1]).year ? year : null;
}

export const periodOf = (periods, day) => periods.find((p) => p.starts_on <= day && day <= p.ends_on) ?? null;

export function rotationWeek(period, monday, length) {
  const index = weeksOf(period).indexOf(monday);
  return index < 0 ? -1 : index % length;
}

export function checkPeriod(periods, candidate, filledWeeks) {
  if (candidate.ends_on < candidate.starts_on) return { ok: false, reason: 'order' };
  const period = snapPeriod(candidate);
  const other = periods.find((p) => p.id !== period.id && p.starts_on <= period.ends_on && period.starts_on <= p.ends_on);
  if (other) return { ok: false, reason: 'overlap', with: other };
  const weeks = filledWeeks.filter((m) => m < period.starts_on || m > period.ends_on);
  if (weeks.length) return { ok: false, reason: 'orphans', weeks };
  return { ok: true, period };
}

const filledWeeksOf = (period, filledWeeks) => filledWeeks.filter((m) => period.starts_on <= m && m <= period.ends_on);
const plannedWeeks = (n) => `${n} planned or published week${n === 1 ? '' : 's'}`;

export function keepReason(period, filledWeeks) {
  const n = filledWeeksOf(period, filledWeeks).length;
  return n ? `This period holds ${plannedWeeks(n)}, so it cannot be deleted.` : null;
}

export function checkDraft(periods, draft, filledWeeks) {
  const name = draft.name.trim();
  if (!name) return { ok: false, field: 'name', message: 'Give the period a name.' };
  if (!isDay(draft.starts_on)) return { ok: false, field: 'starts_on', message: 'Pick the first day of the period.' };
  if (!isDay(draft.ends_on)) return { ok: false, field: 'ends_on', message: 'Pick the last day of the period.' };
  // Only weeks the period holds now can fall out of it; a new period holds none yet.
  const saved = periods.find((p) => p.id === draft.id);
  const result = checkPeriod(periods, { ...draft, name }, saved ? filledWeeksOf(saved, filledWeeks) : []);
  if (result.ok) return result;
  if (result.reason === 'order') return { ok: false, field: 'ends_on', message: 'The end is before the start.' };
  const starts_on = mondayOf(draft.starts_on);
  if (result.reason === 'overlap') {
    const other = result.with;
    return {
      ok: false,
      field: other.starts_on <= starts_on ? 'starts_on' : 'ends_on',
      message: `That overlaps ${other.name}, ${longDay(other.starts_on)} to ${longDay(other.ends_on)}. Periods never overlap, so every week belongs to one period.`,
    };
  }
  const [first] = result.weeks;
  return {
    ok: false,
    field: first < starts_on ? 'starts_on' : 'ends_on',
    message: `${plannedWeeks(result.weeks.length)} would fall outside this period, the first in the week of ${longDay(first)}. Keep them inside.`,
  };
}

const isoYearStart = (year) => mondayOf(`${year}-01-04`);

export function nextPeriod(periods, today) {
  if (!periods.length) {
    const { year } = isoWeek(today);
    return { name: String(year), starts_on: isoYearStart(year), ends_on: addDays(isoYearStart(year + 1), -1) };
  }
  const latest = periods.reduce((a, b) => (b.ends_on > a.ends_on ? b : a));
  const starts_on = addDays(latest.ends_on, 1);
  const name = /^\d{4}$/.test(latest.name) ? String(Number(latest.name) + 1) : '';
  // A period that starts in ISO week 1 runs to the end of that ISO year, so a 53-week year keeps its last week.
  const { year, week } = isoWeek(starts_on);
  const ends_on = week === 1 ? addDays(isoYearStart(year + 1), -1) : addDays(starts_on, 52 * 7 - 1);
  return { name, starts_on, ends_on };
}
