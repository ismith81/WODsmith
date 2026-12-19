import { addDays, DAYS } from './weeks.js';

// Every lesson of the week in timetable order, empty ones included; a lesson is keyed '<day>.<classId>'.
export const lessonsOf = (monday, plan, timetable) =>
  DAYS.map((day, i) => ({
    day: addDays(monday, i),
    lessons: timetable
      .filter((c) => c.days.includes(day))
      .map((c) => ({ key: `${day}.${c.id}`, class: c.name, text: plan[`${day}.${c.id}`]?.text ?? '' })),
  }));

// The snapshot a published version holds, so a coach needs nothing else to read the week.
export const resolveWeek = (monday, plan, timetable) => ({
  days: lessonsOf(monday, plan, timetable).map(({ day, lessons }) => ({ day, lessons: lessons.filter((l) => l.text) })),
});

export const planOf = (snapshot) => Object.fromEntries(snapshot.days.flatMap((d) => d.lessons.map((l) => [l.key, { text: l.text }])));

// The plan stores only lessons with text, so an emptied lesson leaves it.
export function withLesson(plan, key, text) {
  const { [key]: _, ...rest } = plan;
  return text.trim() ? { ...rest, [key]: { text } } : rest;
}

export function sameContent(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && sameContent(a[k], b[k]));
}

export function publishStatus(content, latest) {
  if (!latest) return 'unpublished';
  return sameContent(content, latest.content) ? 'published' : 'changed';
}

// 'empty' has nothing planned and nothing published; a week emptied after publishing is 'changed'.
export function weekStatus(monday, plan, latest, timetable) {
  if (!latest && Object.keys(plan).length === 0) return 'empty';
  return publishStatus(resolveWeek(monday, plan, timetable), latest);
}

export const canPublish = (status) => status === 'changed' || status === 'unpublished';
