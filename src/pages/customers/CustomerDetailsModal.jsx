import { useMemo } from 'react';
import { CalendarDays, Mail, MapPin, Phone, ShoppingBag, UserRound, Wallet } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';

export default function CustomerDetailsModal({ open, customer, onClose, onEdit }) {
  const { t, loc, formatNumber, formatCurrency, formatDate, formatDigits } = useLanguage();
  const { orders, products } = useData();

  const recentOrders = useMemo(() => {
    if (!customer) return [];
    return orders
      .filter((order) => order.customerId === customer.id)
      .sort((first, second) => new Date(second.date) - new Date(first.date))
      .slice(0, 4);
  }, [orders, customer]);

  if (!customer) return null;

  const infoRows = [
    { icon: Phone, label: t('common.phone'), value: formatDigits(customer.phone) || '—', ltr: true },
    { icon: MapPin, label: t('customers.city'), value: loc(customer.city) || '—' },
    { icon: CalendarDays, label: t('common.joined'), value: formatDate(customer.joined) },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('customers.detailsTitle')}
      description={t('customers.detailsDesc')}
      icon={UserRound}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.close')}
          </Button>
          <Button onClick={() => onEdit(customer)}>{t('customers.formEditTitle')}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Avatar name={loc(customer.name)} tone={customer.tone} size="xl" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-ink">{loc(customer.name)}</p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted" dir="ltr">
              <Mail size={12} className="shrink-0" />
              {customer.email}
            </p>
          </div>
          <StatusBadge status={customer.status} />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {infoRows.map(({ icon: Icon, label, value, ltr }) => (
            <div key={label} className="rounded-xl border border-line bg-card p-3">
              <p className="flex items-center gap-1.5 text-[11px] text-muted">
                <Icon size={12} />
                {label}
              </p>
              <p className={`mt-1 truncate text-[13px] font-medium text-ink-2 ${ltr ? 'tnum' : ''}`} dir={ltr ? 'ltr' : undefined}>
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-line bg-card p-4">
            <span className="tint-blue inline-flex h-9 w-9 items-center justify-center rounded-xl">
              <ShoppingBag size={16} />
            </span>
            <p className="mt-2.5 text-[11px] text-muted">{t('customers.orders')}</p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight text-ink tnum">
              {formatNumber(customer.orders)}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-card p-4">
            <span className="tint-success inline-flex h-9 w-9 items-center justify-center rounded-xl">
              <Wallet size={16} />
            </span>
            <p className="mt-2.5 text-[11px] text-muted">{t('customers.spent')}</p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight text-ink tnum">
              {formatCurrency(customer.spent)}
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
            {t('customers.recentOrders')}
          </p>
          {recentOrders.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-xs text-muted">
              {t('customers.noOrders')}
            </p>
          ) : (
            <ul className="space-y-2">
              {recentOrders.map((order) => {
                const product = products.find((item) => item.id === order.productId);
                return (
                  <li key={order.id} className="rounded-xl border border-line bg-card p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-ink tnum">{order.id}</span>
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-muted">
                      <span className="min-w-0 truncate">{product ? loc(product.name) : '—'}</span>
                      <span className="whitespace-nowrap">{formatDate(order.date)}</span>
                      <span className="whitespace-nowrap font-medium text-ink tnum">
                        {formatCurrency(order.amount)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
}
