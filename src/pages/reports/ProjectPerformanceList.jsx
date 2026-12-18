import { useLanguage } from '../../contexts/LanguageContext';
import StatusBadge, { PriorityBadge } from '../../components/common/StatusBadge';

export default function ProjectPerformanceList({ projects }) {
  const { t, loc, formatPercent } = useLanguage();

  const rows = [...projects].sort((first, second) => second.progress - first.progress);

  return (
    <div className="divide-y divide-line">
      {rows.map((project) => (
        <div
          key={project.id}
          className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:gap-5"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-ink">{loc(project.name)}</p>
            <p className="mt-1 flex flex-wrap items-center gap-1.5">
              <StatusBadge status={project.status} />
              <PriorityBadge priority={project.priority} />
              <span className="text-[11px] text-muted">{t('projectCategories.' + project.category)}</span>
            </p>
          </div>
          <div className="flex w-full shrink-0 items-center gap-3 sm:w-72">
            <span className="hidden w-14 shrink-0 text-[11px] text-muted sm:block">{t('reports.progress')}</span>
            <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-accent" style={{ width: `${project.progress}%` }} />
            </div>
            <span className="w-12 shrink-0 text-end text-xs font-semibold text-ink tnum">
              {formatPercent(project.progress)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
