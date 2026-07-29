export function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return value.toLocaleString('en-IN');
}

export function formatDate(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function parseAmount(value) {
  if (typeof value === 'number') return value;
  return Number(String(value).replace(/,/g, '')) || 0;
}
