const TONE_MAP = {
  active: 'success',
  published: 'success',
  paid: 'success',
  online: 'success',
  completed: 'success',
  approved: 'success',
  trial: 'brand',
  open: 'brand',
  assigned: 'brand',
  pending: 'warning',
  waiting: 'warning',
  urgent: 'warning',
  suspended: 'warning',
  failed: 'warning',
  draft: 'muted',
  archived: 'muted',
};

export function statusTone(value = '') {
  return TONE_MAP[String(value).trim().toLowerCase()] || 'muted';
}

export function initials(name = '') {
  const words = String(name).split(' ').filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 2)
      .map((part) => part.replace(/[^A-Za-z0-9]/g, '')[0]?.toUpperCase() || '')
      .join('');
  }
  const cleaned = String(name).replace(/[^A-Za-z0-9]/g, '');
  return (cleaned.slice(0, 2) || String(name).slice(0, 2)).toUpperCase();
}
