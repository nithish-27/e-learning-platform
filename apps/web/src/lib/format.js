// Dates in the browser locale; percentages as whole numbers (UX-07).
export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '';

export const formatDateTime = (iso) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';

export const formatPercent = (score, total) => `${total ? Math.round((score / total) * 100) : 0}%`;

export const formatClock = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const mm = String(Math.floor(seconds / 60) % 60).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
