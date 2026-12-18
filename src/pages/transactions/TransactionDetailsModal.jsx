import { ArrowDownLeft, ArrowDownRight, ArrowUpLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useLanguage } from '../../contexts/LanguageContext';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';

export default function TransactionDetailsModal({ transaction, onClose }) {
  const { t, loc, isRtl, formatCurrency, formatDate } = useLanguage();

  const IncomeIcon = isRtl ? ArrowDownRight : ArrowDownLeft;
  const ExpenseIcon = isRtl ? ArrowUpLeft : ArrowUpRight;
  const isIncome = transaction?.type === 'income';
  const TypeIcon = isIncome ? IncomeIcon : ExpenseIcon;

  return (
    <Modal
      open={Boolean(transaction)}
      onClose={onClose}
      size="md"
      title={t('transactions.detailsTitle')}
      description={t('transactions.detailsDescription')}
      icon={Wallet}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {t('common.close')}
        </Button>
      }
    >
      {transaction ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink tnum">{transaction.id}</span>
            <StatusBadge status={transaction.status} />
          </div>

          <div className="rounded-xl border border-line bg-card p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('common.description')}</p>
            <p className="text-[13px] font-medium leading-relaxed text-ink">{loc(transaction.description)}</p>
          </div>

          <div className="rounded-xl border border-line bg-card p-4">
            <dl className="space-y-2.5 text-[13px]">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('transactions.columnMethod')}</dt>
                <dd className="text-end font-medium text-ink">{t(`methods.${transaction.method}`)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('transactions.referenceLabel')}</dt>
                <dd className="text-end font-medium text-ink tnum">{transaction.reference}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('common.date')}</dt>
                <dd className="whitespace-nowrap text-end font-medium text-ink">{formatDate(transaction.date)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">{t('common.type')}</dt>
                <dd>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium',
                      isIncome ? 'tint-success' : 'tint-danger'
                    )}
                  >
                    <TypeIcon size={12} />
                    {isIncome ? t('transactions.income') : t('transactions.expense')}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card p-4">
            <p className="text-[13px] text-muted">{t('common.amount')}</p>
            <p
              className={cn(
                'whitespace-nowrap text-2xl font-semibold tracking-tight tnum',
                isIncome ? 'tint-success' : 'tint-danger'
              )}
            >
              {isIncome ? '+' : '-'}
              {formatCurrency(transaction.amount)}
            </p>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
