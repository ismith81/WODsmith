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

const isEmpty = (content) => content == null || sameContent(content, {});

export const weeksToPublish = (plans, latest) =>
  Object.keys(plans)
    .filter((monday) => !isEmpty(plans[monday]) && publishStatus(plans[monday], latest[monday]) !== 'published')
    .sort();
