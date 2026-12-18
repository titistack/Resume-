import { CalendarClock } from 'lucide-react';
import { cn } from '../../lib/cn';
import Avatar from '../../components/common/Avatar';
import { PriorityBadge } from '../../components/common/StatusBadge';
import { useLanguage } from '../../contexts/LanguageContext';
import TaskMenu from './TaskMenu';

const isOverdue = (task) =>
  Boolean(task.dueDate) && new Date(task.dueDate).getTime() < Date.now() && task.status !== 'done';

/**
 * Draggable kanban card. `task.assignee` / `task.project` are resolved records.
 */
export default function TaskCard({ task, dragging, onDragStart, onDragEnd, onEdit, onDelete, onMove }) {
  const { t, loc, formatDate } = useLanguage();

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', task.id);
        event.dataTransfer.effectAllowed = 'move';
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
      className={cn('card cursor-grab select-none p-4 transition-opacity active:cursor-grabbing', dragging && 'opacity-40')}
    >
      <div className="flex items-start justify-between gap-1.5">
        <h4 className="text-[13px] font-semibold leading-snug text-ink">{loc(task.title)}</h4>
        <span className="shrink-0">
          <TaskMenu task={task} onEdit={onEdit} onDelete={onDelete} onMove={onMove} />
        </span>
      </div>

      {loc(task.description) ? (
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted">{loc(task.description)}</p>
      ) : null}

      {task.project ? (
        <span className="tint-accent mt-2.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium">
          {loc(task.project.name)}
        </span>
      ) : (
        <span className="mt-2.5 inline-flex items-center rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">
          {t('tasks.noProject')}
        </span>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        {task.assignee ? (
          <>
            <Avatar name={loc(task.assignee.name)} tone={task.assignee.tone} size="xs" />
            <span className="min-w-0 truncate text-[11px] font-medium text-ink-2">{loc(task.assignee.name)}</span>
          </>
        ) : (
          <span className="text-[11px] text-muted">{t('tasks.unassigned')}</span>
        )}
        <span className="ms-auto flex items-center gap-1.5">
          <span
            className={cn(
              'inline-flex items-center gap-1 whitespace-nowrap text-[11px] tnum',
              isOverdue(task) ? 'font-semibold text-pink' : 'text-muted'
            )}
          >
            <CalendarClock size={12} />
            {formatDate(task.dueDate)}
          </span>
          <PriorityBadge priority={task.priority} />
        </span>
      </div>
    </article>
  );
}
