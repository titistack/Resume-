const faNumber = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 2 });

/* Prices are quoted in USD (the catalogue currency) but rendered with Persian
   digits. LRI/PDI isolates the Latin "$" so it keeps its place inside an RTL
   sentence. */
export const faNum = (value) => faNumber.format(Number(value || 0));

export const money = (value) => `\u2066${faNumber.format(Number(value || 0))} $\u2069`;

export const shortDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' });
};

export const stockLabel = (stock) => {
  if (stock <= 0) return { text: 'ناموجود', className: 'availability--out' };
  if (stock < 6) return { text: `فقط ${faNumber.format(stock)} عدد`, className: 'availability--low' };
  return { text: 'موجود', className: '' };
};

const STATUS_LABELS = {
  pending: 'در انتظار پرداخت',
  paid: 'پرداخت‌شده',
  processing: 'در حال آماده‌سازی',
  shipped: 'ارسال‌شده',
  delivered: 'تحویل‌شده',
  cancelled: 'لغوشده',
  refunded: 'بازپرداخت‌شده',
};

export const statusLabel = (status) => STATUS_LABELS[status] || status || 'در انتظار پرداخت';

export const statusClass = (status) => `status-pill status-pill--${status || 'pending'}`;

export const slugTitle = (value) =>
  String(value || '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
