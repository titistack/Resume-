export const money = (value) => {
  const amount = Number(value || 0);
  if (Number.isInteger(amount)) return `$${amount.toLocaleString('en-US')}`;
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const shortDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const stockLabel = (stock) => {
  if (stock <= 0) return { text: 'Sold out', className: 'availability--out' };
  if (stock < 6) return { text: `Only ${stock} left`, className: 'availability--low' };
  return { text: 'In stock', className: '' };
};

export const statusClass = (status) => `status-pill status-pill--${status || 'pending'}`;

export const slugTitle = (value) =>
  String(value || '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
