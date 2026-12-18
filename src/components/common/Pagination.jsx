import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/cn';
import { pageList } from '../../lib/table';
import { useLanguage } from '../../contexts/LanguageContext';

export default function Pagination({ page, pageCount, total, pageSize, onChange }) {
  const { t, formatNumber, isRtl } = useLanguage();
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const pages = pageList(page, pageCount);
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted">
        {t('common.showing', {
          from: formatNumber(from),
          to: formatNumber(to),
          total: formatNumber(total),
        })}
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-elevated disabled:pointer-events-none disabled:opacity-40"
          aria-label={t('common.previous')}
        >
          <PrevIcon size={15} />
        </button>
        {pages.map((item, index) =>
          item === '…' ? (
            <span key={`gap-${index}`} className="px-1 text-xs text-muted">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onChange(item)}
              aria-current={item === page ? 'page' : undefined}
              className={cn(
                'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium transition-colors',
                item === page
                  ? 'border-transparent bg-elevated text-ink shadow-sm'
                  : 'border-transparent text-ink-2 hover:bg-elevated hover:text-ink'
              )}
            >
              {formatNumber(item)}
            </button>
          )
        )}
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= pageCount}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-2 transition-colors hover:bg-elevated disabled:pointer-events-none disabled:opacity-40"
          aria-label={t('common.next')}
        >
          <NextIcon size={15} />
        </button>
      </div>
    </div>
  );
}
