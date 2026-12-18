import { ArrowLeft, ArrowRight, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import Card from '../../components/common/Card';
import Menu, { MenuItem, MenuSeparator } from '../../components/common/Menu';
import StatusBadge, { PriorityBadge } from '../../components/common/StatusBadge';
import { AvatarStack } from '../../components/common/Avatar';
import { useLanguage } from '../../contexts/LanguageContext';

/**
 * Grid card for the projects "cards" view.
 * `project.teamMembers` is a list of resolved team member objects ({ id, name, tone }).
 */
export default function ProjectCard({ project, onEdit, onDelete }) {
  const { t, loc, formatDate, formatPercent, isRtl } = useLanguage();
  const DirectionIcon = isRtl ? ArrowLeft : ArrowRight;
  const overdue =
    Boolean(project.deadline) &&
    new Date(project.deadline).getTime() < Date.now() &&
    project.status !== 'completed';

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start gap-2">
        <span className="tint-accent inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-medium">
          {t(`projectCategories.${project.category}`)}
        </span>
        <PriorityBadge priority={project.priority} className="ms-auto" />
        <Menu
          trigger={
            <button type="button" className="icon-btn h-8 w-8" aria-label={t('common.actions')}>
              <MoreHorizontal size={16} />
            </button>
          }
        >
          {({ close }) => (
            <>
              <MenuItem
                icon={Pencil}
                onClick={() => {
                  close();
                  onEdit(project);
                }}
              >
                {t('common.edit')}
              </MenuItem>
              <MenuSeparator />
              <MenuItem
                icon={Trash2}
                danger
                onClick={() => {
                  close();
                  onDelete(project);
                }}
              >
                {t('common.delete')}
              </MenuItem>
            </>
          )}
        </Menu>
      </div>

      <h3 className="mt-3 text-[15px] font-semibold leading-snug tracking-tight text-ink">{loc(project.name)}</h3>
      <p className="mt-1 line-clamp-2 min-h-[2.4rem] text-xs leading-relaxed text-muted">{loc(project.description)}</p>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] font-medium text-ink-2">
          <span>{t('projects.progress')}</span>
          <span className="tnum">{formatPercent(project.progress ?? 0)}</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
          <div
            className="brand-gradient h-full rounded-full transition-[width] duration-300"
            style={{ width: `${Math.min(100, Math.max(0, project.progress ?? 0))}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex min-h-8 items-center">
        {project.teamMembers.length > 0 ? (
          <AvatarStack people={project.teamMembers} />
        ) : (
          <span className="text-[11px] text-muted">{t('projects.noMembers')}</span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
          <span className="tnum">{formatDate(project.startDate)}</span>
          <DirectionIcon size={12} className="shrink-0 text-line-strong" aria-hidden="true" />
          <span className="tnum">{formatDate(project.deadline)}</span>
        </p>
        <span className="flex items-center gap-1.5">
          {overdue ? <StatusBadge status="overdue" /> : null}
          <StatusBadge status={project.status} />
        </span>
      </div>
    </Card>
  );
}
