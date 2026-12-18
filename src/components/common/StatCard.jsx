import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/cn';
import { useLanguage } from '../../contexts/LanguageContext';
import Sparkline from '../charts/Sparkline';

const SPARK_COLORS = {
  accent: 'var(--accent)',
  blue: 'var(--blue)',
  purple: 'var(--purple)',
  pink: 'var(--pink)',
  success: 'var(--success)',
};

export default function StatCard({ title, value, delta, comparison, icon: Icon, accent = 'accent', spark, loading = false }) {
  const { t, formatPercent } = useLanguage();
  const positive = Number(delta) >= 0;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13px] text-ink-2">{title}</p>
          <p className="mt-2 text-[26px] font-semibold leading-none tracking-tight text-ink tnum">
            {loading ? <span className="inline-block h-6 w-24 animate-pulse rounded-md bg-elevated" /> : value}
          </p>
        </div>
        {Icon ? (
          <span className={cn('inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', `tint-${accent}`)}>
            <Icon size={18} strokeWidth={1.9} />
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px]">
          {delta !== undefined && delta !== null ? (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold tnum',
                positive ? 'tint-success' : 'tint-danger'
              )}
            >
              {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {formatPercent(Math.abs(Number(delta) || 0))}
            </span>
          ) : null}
          <span className="truncate text-muted">{comparison || t('common.vsLastPeriod')}</span>
        </div>
        {spark?.length ? (
          <div className="h-9 w-24 shrink-0 opacity-90">
            <Sparkline data={spark} color={SPARK_COLORS[accent] || SPARK_COLORS.accent} height={36} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
