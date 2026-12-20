export function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function daysSince(dateStr) {
  if (!dateStr) return null;
  const start = new Date(dateStr);
  if (Number.isNaN(start.getTime())) return null;
  const diff = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function formatDelta(value) {
  const num = Number(value);
  if (Number.isNaN(num) || num === 0) return '0';
  return num > 0 ? `+${num}` : `${num}`;
}

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

export function getRiskMeta(level) {
  switch (level) {
    case 'High':
      return {
        label: 'High',
        badgeClass: 'badge-high',
        color: '#C0392B',
        softBg: '#FDECEB'
      };
    case 'Moderate':
      return {
        label: 'Moderate',
        badgeClass: 'badge-moderate',
        color: '#D48806',
        softBg: '#FFF6E0'
      };
    default:
      return {
        label: 'Low',
        badgeClass: 'badge-low',
        color: '#2D8A62',
        softBg: '#E6F6EE'
      };
  }
}

export function generateId(prefix = 'ft') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
