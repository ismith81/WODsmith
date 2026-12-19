const parse = (day) => new Date(`${day}T00:00:00Z`);
const isoDay = (day) => parse(day).getUTCDay() || 7;

export function addDays(day, n) {
  const d = parse(day);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// A date input gives '' or a valid date; this also rejects years past 9999, which Date cannot parse.
export const isDay = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

const dayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const longDay = (day) => dayFormat.format(parse(day)).replace(',', '');

const shortFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
// 'Mon 11 May to Sun 17 May 2026'; the first day keeps its year when the week runs into the next year.
export const weekRange = (monday) => {
  const sunday = addDays(monday, 6);
  return `${monday.slice(0, 4) === sunday.slice(0, 4) ? shortFormat.format(parse(monday)) : longDay(monday)} to ${longDay(sunday)}`;
};

const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
// '14 Dec to 20 Dec', for a list of weeks that names the year apart.
export const shortRange = (monday) => `${dayMonth.format(parse(monday))} to ${dayMonth.format(parse(addDays(monday, 6)))}`;

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function localToday() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export const addWeeks = (day, n) => addDays(day, 7 * n);
export const mondayOf = (day) => addDays(day, 1 - isoDay(day));
export const sundayOf = (day) => addDays(day, 7 - isoDay(day));

// ISO 8601: a week belongs to the year that holds its Thursday.
export function isoWeek(day) {
  const thursday = addDays(mondayOf(day), 3);
  const year = Number(thursday.slice(0, 4));
  const week = Math.floor((parse(thursday) - parse(`${year}-01-01`)) / 864e5 / 7) + 1;
  return { year, week };
}
