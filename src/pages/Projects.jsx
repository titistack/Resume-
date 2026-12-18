import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FolderKanban,
  Gauge,
  LayoutGrid,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Timer,
  Trash2,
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
import { AvatarStack } from '../components/common/Avatar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Menu, { MenuItem, MenuSeparator } from '../components/common/Menu';
import ProjectCard from './projects/ProjectCard';
import ProjectFormModal from './projects/ProjectFormModal';

const STATUS_FILTERS = ['planning', 'in_progress', 'on_hold', 'completed'];
const PRIORITY_FILTERS = ['low', 'medium', 'high', 'urgent'];

const isOverdue = (project) =>
  Boolean(project.deadline) && new Date(project.deadline).getTime() < Date.now() && project.status !== 'completed';

export default function Projects() {
  const { t, loc, formatNumber, formatPercent, formatDate } = useLanguage();
  const { projects, team, addProject, updateProject, deleteProject, isLoading } = useData();
  const { toast } = useToast();

  const [view, setView] = useState('cards');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const rows = useMemo(
    () =>
      projects.map((project) => ({
        ...project,
        teamMembers: (project.members || [])
          .map((id) => team.find((member) => member.id === id))
          .filter(Boolean)
          .map((member) => ({ id: member.id, name: loc(member.name), tone: member.tone })),
      })),
    [projects, team, loc]
  );

  const table = useTable(rows, {
    pageSize: 6,
    searchFields: ['name', 'description'],
    filterFields: ['status', 'priority'],
    initialSort: { key: 'deadline', dir: 'asc' },
  });

  const totalProjects = projects.length;
  const inProgressCount = projects.filter((project) => project.status === 'in_progress').length;
  const completedCount = projects.filter((project) => project.status === 'completed').length;
  const averageProgress = totalProjects > 0 ? projects.reduce((sum, project) => sum + (project.progress ?? 0), 0) / totalProjects : 0;

  const openCreate = () => {
    setEditingProject(null);
    setFormOpen(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setFormOpen(true);
  };

  const handleFormSubmit = (data) => {
    if (editingProject) {
      updateProject(editingProject.id, data);
      toast({ title: t('common.updated'), description: t('projects.updatedToast') });
    } else {
      addProject(data);
      toast({ title: t('common.created'), description: t('projects.createdToast') });
    }
    setFormOpen(false);
    setEditingProject(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteProject(deleteTarget.id);
    toast({ title: t('common.deleted'), description: t('projects.deletedToast') });
    setDeleteTarget(null);
  };

  const columns = [
    {
      key: 'name',
      header: t('projects.projectColumn'),
      sortable: true,
      render: (row) => (
        <div className="min-w-0 max-w-[260px]">
          <p className="truncate text-[13px] font-medium text-ink">{loc(row.name)}</p>
          <p className="truncate text-[11px] text-muted">{loc(row.description)}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: t('common.category'),
      render: (row) => (
        <span className="tint-accent inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium">
          {t(`projectCategories.${row.category}`)}
        </span>
      ),
    },
    {
      key: 'progress',
      header: t('projects.progress'),
      sortable: true,
      render: (row) => (
        <div className="flex min-w-[110px] items-center gap-2">
          <div className="h-1.5 w-full max-w-[96px] overflow-hidden rounded-full bg-elevated">
            <div
              className="brand-gradient h-full rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, row.progress ?? 0))}%` }}
            />
          </div>
          <span className="whitespace-nowrap text-[11px] font-semibold text-ink-2 tnum">{formatPercent(row.progress ?? 0)}</span>
        </div>
      ),
    },
    {
      key: 'teamMembers',
      header: t('projects.team'),
      render: (row) =>
        row.teamMembers.length > 0 ? (
          <AvatarStack people={row.teamMembers} />
        ) : (
          <span className="text-[11px] text-muted">{t('projects.noMembers')}</span>
        ),
    },
    {
      key: 'deadline',
      header: t('projects.deadline'),
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <span className={cn('whitespace-nowrap text-xs', isOverdue(row) ? 'font-medium text-pink' : 'text-muted')}>
            {formatDate(row.deadline)}
          </span>
          {isOverdue(row) ? <StatusBadge status="overdue" dot={false} className="px-2 py-0.5" /> : null}
        </div>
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
      render: (row) => (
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
                  openEdit(row);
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
                  setDeleteTarget(row);
                }}
              >
                {t('common.delete')}
              </MenuItem>
            </>
          )}
        </Menu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('projects.title')}
        description={t('projects.subtitle')}
        actions={
          <Button icon={Plus} onClick={openCreate}>
            {t('projects.addProject')}
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('projects.statTotal')}
          value={formatNumber(totalProjects)}
          icon={FolderKanban}
          accent="accent"
          loading={isLoading}
        />
        <StatCard
          title={t('projects.statInProgress')}
          value={formatNumber(inProgressCount)}
          icon={Timer}
          accent="blue"
          loading={isLoading}
        />
        <StatCard
          title={t('projects.statCompleted')}
          value={formatNumber(completedCount)}
          icon={CheckCircle2}
          accent="success"
          loading={isLoading}
        />
        <StatCard
          title={t('projects.statAvgProgress')}
          value={formatPercent(averageProgress)}
          icon={Gauge}
          accent="purple"
          loading={isLoading}
        />
      </section>

      <section className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <SearchInput
          value={table.query}
          onChange={table.setQuery}
          placeholder={t('common.searchProjects')}
          className="w-full lg:w-72"
        />
        <div className="flex flex-wrap items-center gap-2 lg:ms-auto">
          <Select
            value={table.filters.status}
            onChange={(event) => table.setFilter('status', event.target.value)}
            className="w-full sm:w-36"
            aria-label={t('common.status')}
            options={[
              { value: 'all', label: `${t('common.all')} — ${t('common.status')}` },
              ...STATUS_FILTERS.map((item) => ({ value: item, label: t(`status.${item}`) })),
            ]}
          />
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
          <Segmented
            value={view}
            onChange={setView}
            options={[
              { value: 'cards', label: t('projects.cardsView'), icon: LayoutGrid },
              { value: 'table', label: t('projects.tableView'), icon: List },
            ]}
          />
        </div>
      </section>

      {view === 'cards' ? (
        <Card className="overflow-hidden">
          <CardHeader title={t('projects.allProjects')} subtitle={t('projects.allProjectsDesc')} />
          <div className="p-5">
            {isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-56 animate-pulse rounded-2xl bg-elevated" />
                ))}
              </div>
            ) : table.rows.length === 0 ? (
              <EmptyState
                icon={FolderKanban}
                title={t('projects.emptyTitle')}
                description={t('projects.emptyDescription')}
                action={
                  <Button icon={Plus} onClick={openCreate}>
                    {t('projects.addProject')}
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {table.rows.map((project) => (
                  <ProjectCard key={project.id} project={project} onEdit={openEdit} onDelete={setDeleteTarget} />
                ))}
              </div>
            )}
          </div>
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
      ) : (
        <Card className="overflow-hidden">
          <CardHeader title={t('projects.allProjects')} subtitle={t('projects.allProjectsDesc')} />
          <DataTable
            columns={columns}
            rows={table.rows}
            sort={table.sort}
            onSort={table.toggleSort}
            loading={isLoading}
            skeletonRows={6}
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
      )}

      <ProjectFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingProject(null);
        }}
        project={editingProject}
        team={team}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        name={deleteTarget ? loc(deleteTarget.name) : ''}
      />
    </div>
  );
}
