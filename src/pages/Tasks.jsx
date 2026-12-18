import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Columns3,
  List,
  ListTodo,
  Plus,
  Timer,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useTable } from '../hooks/useTable';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Card, { CardHeader } from '../components/common/Card';
import SearchInput from '../components/common/SearchInput';
import Select from '../components/common/Select';
import Segmented from '../components/common/Segmented';
import StatCard from '../components/common/StatCard';
import EmptyState from '../components/common/EmptyState';
import StatusBadge, { PriorityBadge } from '../components/common/StatusBadge';
import Avatar from '../components/common/Avatar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import KanbanBoard from './tasks/KanbanBoard';
import TaskFormModal from './tasks/TaskFormModal';
import TaskMenu from './tasks/TaskMenu';

const PRIORITY_FILTERS = ['low', 'medium', 'high', 'urgent'];

const isOverdue = (task) =>
  Boolean(task.dueDate) && new Date(task.dueDate).getTime() < Date.now() && task.status !== 'done';

export default function Tasks() {
  const { t, loc, formatNumber, formatDate } = useLanguage();
  const { tasks, projects, team, addTask, updateTask, deleteTask, setTaskStatus, isLoading } = useData();
  const { toast } = useToast();

  const [view, setView] = useState('list');
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const rows = useMemo(
    () =>
      tasks.map((task) => ({
        ...task,
        assignee: team.find((member) => member.id === task.assigneeId) || null,
        project: projects.find((project) => project.id === task.projectId) || null,
      })),
    [tasks, team, projects]
  );

  const table = useTable(rows, {
    pageSize: 8,
    searchFields: ['title', 'description'],
    filterFields: ['priority', 'assigneeId'],
    initialSort: { key: 'dueDate', dir: 'asc' },
  });

  const totalTasks = tasks.length;
  const todoCount = tasks.filter((task) => task.status === 'todo').length;
  const inProgressCount = tasks.filter((task) => task.status === 'in_progress').length;
  const doneCount = tasks.filter((task) => task.status === 'done').length;

  const openCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleFormSubmit = (data) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      toast({ title: t('common.updated'), description: t('tasks.updatedToast') });
    } else {
      addTask(data);
      toast({ title: t('common.created'), description: t('tasks.createdToast') });
    }
    setFormOpen(false);
    setEditingTask(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteTask(deleteTarget.id);
    toast({ title: t('common.deleted'), description: t('tasks.deletedToast') });
    setDeleteTarget(null);
  };

  const moveTask = (taskOrId, status) => {
    const task = typeof taskOrId === 'string' ? tasks.find((item) => item.id === taskOrId) : taskOrId;
    if (!task || task.status === status) return;
    setTaskStatus(task.id, status);
    toast({ title: t('common.updated'), description: t('tasks.movedToast') });
  };

  const columns = [
    {
      key: 'title',
      header: t('tasks.taskColumn'),
      sortable: true,
      render: (row) => (
        <div className="min-w-0 max-w-[280px]">
          <p className="truncate text-[13px] font-medium text-ink">{loc(row.title)}</p>
          <p className="truncate text-[11px] text-muted">{loc(row.description)}</p>
        </div>
      ),
    },
    {
      key: 'assigneeId',
      header: t('tasks.assignee'),
      render: (row) =>
        row.assignee ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar name={loc(row.assignee.name)} tone={row.assignee.tone} size="xs" />
            <span className="truncate text-xs text-ink-2">{loc(row.assignee.name)}</span>
          </div>
        ) : (
          <span className="text-[11px] text-muted">{t('tasks.unassigned')}</span>
        ),
    },
    {
      key: 'projectId',
      header: t('tasks.project'),
      render: (row) => (row.project ? <span className="text-xs text-ink-2">{loc(row.project.name)}</span> : '—'),
    },
    {
      key: 'dueDate',
      header: t('tasks.dueDate'),
      sortable: true,
      render: (row) => (
        <span className={cn('whitespace-nowrap text-xs tnum', isOverdue(row) ? 'font-semibold text-pink' : 'text-muted')}>
          {formatDate(row.dueDate)}
        </span>
      ),
    },
    {
      key: 'priority',
      header: t('common.priority'),
      sortable: true,
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      key: 'status',
      header: t('common.status'),
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => <TaskMenu task={row} onEdit={openEdit} onDelete={setDeleteTarget} onMove={moveTask} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('tasks.title')}
        description={t('tasks.subtitle')}
        actions={
          <Button icon={Plus} onClick={openCreate}>
            {t('tasks.addTask')}
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('tasks.statTotal')}
          value={formatNumber(totalTasks)}
          icon={ListTodo}
          accent="accent"
          loading={isLoading}
        />
        <StatCard
          title={t('tasks.statTodo')}
          value={formatNumber(todoCount)}
          icon={CircleDashed}
          accent="purple"
          loading={isLoading}
        />
        <StatCard
          title={t('tasks.statInProgress')}
          value={formatNumber(inProgressCount)}
          icon={Timer}
          accent="blue"
          loading={isLoading}
        />
        <StatCard
          title={t('tasks.statDone')}
          value={formatNumber(doneCount)}
          icon={CheckCircle2}
          accent="success"
          loading={isLoading}
        />
      </section>

      <section className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <SearchInput
          value={table.query}
          onChange={table.setQuery}
          placeholder={t('common.searchTasks')}
          className="w-full lg:w-72"
        />
        <div className="flex flex-wrap items-center gap-2 lg:ms-auto">
          <Select
            value={table.filters.priority}
            onChange={(event) => table.setFilter('priority', event.target.value)}
            className="w-full sm:w-36"
            aria-label={t('common.priority')}
            options={[
              { value: 'all', label: `${t('common.all')} — ${t('common.priority')}` },
              ...PRIORITY_FILTERS.map((item) => ({ value: item, label: t(`priority.${item}`) })),
            ]}
          />
          <Select
            value={table.filters.assigneeId}
            onChange={(event) => table.setFilter('assigneeId', event.target.value)}
            className="w-full sm:w-44"
            aria-label={t('tasks.assignee')}
            options={[
              { value: 'all', label: `${t('common.all')} — ${t('tasks.assignee')}` },
              ...team.map((member) => ({ value: member.id, label: loc(member.name) })),
            ]}
          />
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: 'list', label: t('tasks.listView'), icon: List },
              { value: 'kanban', label: t('tasks.kanbanView'), icon: Columns3 },
            ]}
          />
        </div>
      </section>

      {view === 'list' ? (
        <Card className="overflow-hidden">
          <CardHeader title={t('tasks.allTasks')} subtitle={t('tasks.allTasksDesc')} />
          <DataTable
            columns={columns}
            rows={table.rows}
            sort={table.sort}
            onSort={table.toggleSort}
            loading={isLoading}
            skeletonRows={8}
          />
          {!isLoading && table.total > 0 ? (
            <Pagination
              page={table.page}
              pageCount={table.pageCount}
              total={table.total}
              pageSize={table.pageSize}
              onChange={table.setPage}
            />
          ) : null}
        </Card>
      ) : isLoading ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {['todo', 'in_progress', 'done'].map((status) => (
            <div key={status} className="rounded-2xl border border-line bg-surface/50 p-3">
              <div className="h-56 animate-pulse rounded-xl bg-elevated" />
            </div>
          ))}
        </div>
      ) : table.filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={ListTodo}
            title={t('tasks.emptyTitle')}
            description={t('tasks.emptyDescription')}
            action={
              <Button icon={Plus} onClick={openCreate}>
                {t('tasks.addTask')}
              </Button>
            }
          />
        </Card>
      ) : (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">{t('tasks.board')}</h2>
              <p className="mt-0.5 text-xs text-muted">{t('tasks.boardDesc')}</p>
            </div>
            <p className="text-xs text-muted tnum">
              {formatNumber(table.filtered.length)} {t('common.results')}
            </p>
          </div>
          <KanbanBoard
            tasks={table.filtered}
            onEdit={openEdit}
            onDelete={setDeleteTarget}
            onMove={moveTask}
          />
        </section>
      )}

      <TaskFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        team={team}
        projects={projects}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        name={deleteTarget ? loc(deleteTarget.title) : ''}
      />
    </div>
  );
}
