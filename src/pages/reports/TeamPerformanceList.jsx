import { Star } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';
import { teamPerformance } from '../../data/mockData';

export default function TeamPerformanceList() {
  const { t, loc, formatNumber, formatPercent } = useLanguage();
  const { team } = useData();

  const rows = teamPerformance
    .map((entry) => ({ ...entry, member: team.find((member) => member.id === entry.memberId) }))
    .filter((entry) => entry.member)
    .sort((first, second) => second.completed - first.completed);

  const gridClass =
    'grid grid-cols-2 gap-x-4 gap-y-3 px-5 sm:grid-cols-[minmax(0,1.5fr)_90px_minmax(140px,1fr)_110px] sm:items-center';

  return (
    <div>
      <div className={`${gridClass} hidden border-b border-line py-3 sm:grid`}>

        <span className="th-label">{t('common.name')}</span>
        <span className="th-label">{t('reports.completedTasks')}</span>
        <span className="th-label">{t('reports.onTime')}</span>
        <span className="th-label text-end">{t('reports.rating')}</span>
      </div>
      <div className="divide-y divide-line">
        {rows.map((row) => (
          <div key={row.memberId} className={`${gridClass} py-3.5`}>
            <div className="col-span-2 flex min-w-0 items-center gap-2.5 sm:col-span-1">
              <Avatar name={loc(row.member.name)} tone={row.member.tone} size="md" />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-ink">{loc(row.member.name)}</p>
                <p className="truncate text-[11px] text-muted">{t('roles.' + row.member.role)}</p>
              </div>
            </div>
            <div className="text-sm font-medium text-ink tnum">
              <p className="mb-0.5 text-[11px] font-normal text-muted sm:hidden">{t('reports.completedTasks')}</p>
              {formatNumber(row.completed)}
            </div>
            <div className="col-span-2 flex items-center gap-2.5 sm:col-span-1">
              <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-success" style={{ width: `${row.onTime}%` }} />
              </div>
              <span className="shrink-0 text-xs font-medium text-ink-2 tnum">
                <span className="sm:hidden">{t('reports.onTime')}: </span>
                {formatPercent(row.onTime)}
              </span>
            </div>
            <div className="flex items-center justify-end gap-1.5">
              <Star size={14} className="shrink-0 text-warning" fill="currentColor" aria-hidden="true" />
              <span className="text-sm font-semibold text-ink tnum">{formatNumber(row.rating)}</span>
              <span className="text-[11px] text-muted">/ {formatNumber(5)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
