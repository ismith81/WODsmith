import { addDays, addWeeks, isoWeek, mondayOf, sundayOf } from './weeks.js';

export const snapPeriod = (period) => ({ ...period, starts_on: mondayOf(period.starts_on), ends_on: sundayOf(period.ends_on) });

export function weeksOf({ starts_on, ends_on }) {
  const mondays = [];
  for (let monday = starts_on; monday <= ends_on; monday = addWeeks(monday, 1)) mondays.push(monday);
  return mondays;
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
