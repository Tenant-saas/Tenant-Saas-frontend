import { recordId } from '../../api/platform.api.js';

export { recordId };

export function nestedValue(record, path) {
  return path.split('.').reduce((value, key) => (value == null ? value : value[key]), record);
}

export function displayValue(value, fallback = '—') {
  if (value == null || value === '') return fallback;
  if (Array.isArray(value)) {
    const items = value
      .map((item) => {
        if (item == null) return '';
        if (typeof item === 'object') return item.name || item.code || item.email || recordId(item);
        return String(item);
      })
      .filter(Boolean);
    return items.length ? items.join(', ') : fallback;
  }
  if (typeof value === 'object') {
    return value.name || value.code || value.email || value.slug || recordId(value) || fallback;
  }
  return String(value);
}

export function pick(record, paths, fallback = '—') {
  for (const path of paths) {
    const value = nestedValue(record, path);
    const displayed = displayValue(value, '');
    if (displayed) return displayed;
  }
  return fallback;
}

export function titleCase(value) {
  const text = String(value || '').trim();
  if (!text || text === '—') return text || '—';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatWhen(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function slugifyCode(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function splitCsv(value = '') {
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function fieldErrorsFromApi(error) {
  const details = Array.isArray(error?.details) ? error.details : [];
  return details.reduce((errors, item) => {
    if (item?.field) errors[item.field] = item.message || 'Invalid value';
    return errors;
  }, {});
}

export function countLabel(count, meta) {
  if (meta?.hasNextPage) return `${count}+`;
  return String(count);
}
