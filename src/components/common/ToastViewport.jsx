import { CheckCircle2, Info, X, XCircle, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/cn';

const ICONS = {
  success: CheckCircle2,
  danger: XCircle,
  warning: AlertTriangle,
  info: Info,
};

const TONES = {
  success: 'tint-success',
  danger: 'tint-danger',
  warning: 'tint-warning',
  info: 'tint-info',
};

export default function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 end-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      role="region"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((item) => {
        const Icon = ICONS[item.variant] || Info;
        return (
          <div
            key={item.id}
            className="pointer-events-auto flex animate-toast-in items-start gap-3 rounded-2xl border border-line bg-elevated p-3.5 shadow-pop"
          >
            <span className={cn('mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl', TONES[item.variant] || TONES.info)}>
              <Icon size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink">{item.title}</p>
              {item.description ? <p className="mt-0.5 text-xs leading-relaxed text-ink-2">{item.description}</p> : null}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              className="rounded-lg p-1 text-muted transition-colors hover:text-ink"
              aria-label="Dismiss"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
