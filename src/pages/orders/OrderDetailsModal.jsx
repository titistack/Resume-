import { CalendarDays, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import Avatar from '../../components/common/Avatar';
import { Field } from '../../components/common/Field';

const PAYMENT_STATUSES = ['paid', 'pending', 'refunded', 'failed'];
const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'completed', 'cancelled'];

export default function OrderDetailsModal({ order, onClose }) {
  const { t, loc, formatNumber, formatCurrency, formatDate, formatDigits } = useLanguage();
  const { updateOrder } = useData();
  const { toast } = useToast();

  const paymentOptions = [
    { value: 'paid', label: t('status.paid') },
    { value: 'pending', label: t('status.pending') },
    { value: 'refunded', label: t('status.refunded') },
    { value: 'failed', label: t('status.failed') },
  ];

  const statusOptions = [
    { value: 'pending', label: t('status.pending') },
    { value: 'processing', label: t('status.processing') },
    { value: 'shipped', label: t('status.shipped') },
    { value: 'completed', label: t('status.completed') },
    { value: 'cancelled', label: t('status.cancelled') },
  ];

  const changePayment = (event) => {
    updateOrder(order.id, { paymentStatus: event.target.value });
    toast({ title: t('common.updated'), description: t('orders.paymentUpdated', { id: order.id }) });
  };

  const changeStatus = (event) => {
    updateOrder(order.id, { status: event.target.value });
    toast({ title: t('common.updated'), description: t('orders.orderStatusUpdated', { id: order.id }) });
  };

  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      size="lg"
      title={t('orders.detailsTitle')}
      description={t('orders.detailsDescription')}
      icon={ShoppingBag}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {t('common.close')}
        </Button>
      }
    >
      {order ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink tnum">{order.id}</span>
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <CalendarDays size={13} />
              {formatDate(order.date)}
            </p>
          </div>

          <div className="rounded-xl border border-line bg-card p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('orders.contactDetails')}</p>
            {order.customer ? (
              <div className="flex items-center gap-3">
                <Avatar name={loc(order.customer.name)} tone={order.customer.tone} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink">{loc(order.customer.name)}</p>
                  <p className="truncate text-[11px] text-muted">{order.customer.email}</p>
                  <p className="mt-0.5 truncate text-[11px] text-muted tnum">{formatDigits(order.customer.phone)}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted">—</p>
            )}
          </div>

          <div className="rounded-xl border border-line bg-card p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('orders.orderItems')}</p>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-ink">
                  {order.product ? loc(order.product.name) : '—'}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted">
                  <span className="tnum">
                    {t('orders.quantity')}: {formatNumber(order.qty)}
                  </span>
                  <span className="tnum">
                    {t('orders.unitPrice')}: {formatCurrency(order.product?.price ?? 0)}
                  </span>
                </p>
              </div>
              <p className="whitespace-nowrap text-[13px] font-medium text-ink tnum">
                {formatCurrency(order.amount)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
            <span className="text-muted">{t('orders.orderTotal')}</span>
            <span className="font-semibold text-ink tnum">{formatCurrency(order.amount)}</span>
          </div>

          <div className="grid gap-4 rounded-xl border border-line bg-card p-4 sm:grid-cols-2">
            <Field label={t('orders.filterPayment')} htmlFor="order-payment-select">
              <Select
                id="order-payment-select"
                value={order.paymentStatus}
                onChange={changePayment}
                options={paymentOptions}
                aria-label={t('orders.filterPayment')}
              />
            </Field>
            <Field label={t('orders.filterOrderStatus')} htmlFor="order-status-select">
              <Select
                id="order-status-select"
                value={order.status}
                onChange={changeStatus}
                options={statusOptions}
                aria-label={t('orders.filterOrderStatus')}
              />
            </Field>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
