import { useState } from 'react';
import { cn } from '../../lib/cn';
import { useLanguage } from '../../contexts/LanguageContext';
import TaskCard from './TaskCard';

const COLUMNS = [
  { status: 'todo', dot: 'bg-muted' },
  { status: 'in_progress', dot: 'bg-blue' },
  { status: 'done', dot: 'bg-success' },
];

/**
 * Three-column kanban board with native HTML5 drag & drop.
 * `tasks` must already be filtered/sorted — no pagination is applied here.
 */
export default function KanbanBoard({ tasks, onEdit, onDelete, onMove }) {
  const { t, formatNumber } = useLanguage();
  const [dragging, setDragging] = useState(null);
  const [overId, setOverId] = useState(null);

  const clearDrag = () => {
    setDragging(null);
    setOverId(null);
  };

  const handleDrop = (event, status) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    clearDrag();
    if (id) onMove(id, status);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.status);
        const highlighted = overId === column.status;
        return (
          <section
            key={column.status}
            aria-label={t(`status.${column.status}`)}
            className={cn(
              'flex flex-col rounded-2xl border border-line bg-surface/50 p-3 transition-colors',
              highlighted && 'border-accent'
            )}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
              setOverId(column.status);
            }}
            onDragLeave={(event) => {
              if (event.currentTarget === event.target && overId === column.status) setOverId(null);
            }}
            onDrop={(event) => handleDrop(event, column.status)}
          >
            <header className="flex items-center gap-2 px-1 pb-3">
              <span className={cn('h-2 w-2 shrink-0 rounded-full', column.dot)} />
              <h3 className="text-[13px] font-semibold tracking-tight text-ink">{t(`status.${column.status}`)}</h3>
              <span className="ms-auto rounded-full bg-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-2 tnum">
                {formatNumber(columnTasks.length)}
              </span>
            </header>

            <div className="min-h-[120px] space-y-3">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  dragging={dragging === task.id}
                  onDragStart={setDragging}
                  onDragEnd={clearDrag}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onMove={onMove}
                />
              ))}
              {columnTasks.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line px-3 py-8 text-center text-[11px] leading-relaxed text-muted">
                  {t('tasks.emptyBoard')}
                </p>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
