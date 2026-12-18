import { cn } from '../../lib/cn';
import { useLanguage } from '../../contexts/LanguageContext';

const TONES = {
  active: 'success',
  completed: 'success',
  done: 'success',
  paid: 'success',
  in_stock: 'success',
  approved: 'success',
  pending: 'warning',
  processing: 'info',
  shipped: 'info',
  in_progress: 'info',
  planning: 'neutral',
  draft: 'neutral',
  on_hold: 'warning',
  on_leave: 'warning',
  low_stock: 'warning',
  medium: 'warning',
  inactive: 'neutral',
  low: 'neutral',
  todo: 'neutral',
  available: 'success',
  cancelled: 'danger',
  failed: 'danger',
  out_of_stock: 'danger',
  overdue: 'danger',
  urgent: 'danger',
  high: 'danger',
  refunded: 'warning',
};

const CLASSES = {
  success: 'badge-success',
  warning: 'badge-warning',
  danger: 'badge-danger',
  info: 'badge-info',
  neutral: 'badge-neutral',
};

const DOTS = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-blue',
  neutral: 'bg-muted',
};

export default function StatusBadge({ status, label, tone, dot = true, className }) {
  const { t } = useLanguage();
  const resolved = tone || TONES[status] || 'neutral';
  let text = label;
  if (!text) {
    const key = `status.${status}`;
    const translated = t(key);
    text = translated === key ? String(status ?? '').replace(/_/g, ' ') : translated;
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
        CLASSES[resolved],
        className
      )}
    >
      {dot ? <span className={cn('h-1.5 w-1.5 rounded-full', DOTS[resolved])} /> : null}
      {text}
    </span>
  );
}

export function PriorityBadge({ priority, className }) {
  const { t } = useLanguage();
  const tones = { low: 'neutral', medium: 'warning', high: 'danger', urgent: 'danger' };
  return (
    <StatusBadge
      status={priority}
      tone={tones[priority] || 'neutral'}
      label={t(`priority.${priority}`)}
      dot
      className={className}
    />
  );
}
