const UNIT_NAMES = { g: 'g', ml: 'ml', pc: 'pieces' };

export function money(value) {
  return Number(value).toFixed(2) + ' JOD';
}

export function count(value, word, plural = word + 's') {
  return value + ' ' + (Number(value) === 1 ? word : plural);
}

export function people(value) {
  return count(value, 'person', 'people');
}

export function unitName(unit) {
  return UNIT_NAMES[unit] || unit;
}

export function amount(quantity, unit) {
  const value = Math.round(Number(quantity) * 10) / 10;
  if (unit === 'pc') {
    return String(value);
  }
  if (value >= 1000) {
    return Number((value / 1000).toFixed(2)) + (unit === 'ml' ? ' L' : ' kg');
  }
  return value + ' ' + unit;
}

export function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function shortDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function groupBy(items, key) {
  const groups = new Map();
  for (const item of items) {
    groups.set(item[key], [...(groups.get(item[key]) || []), item]);
  }
  return [...groups];
}
