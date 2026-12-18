import { useMemo, useState } from 'react';
import {
  Building2,
  Eye,
  LayoutGrid,
  List,
  MoreVertical,
  Pencil,
  Trash2,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useTable } from '../hooks/useTable';
import PageHeader from '../components/common/PageHeader';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import SearchInput from '../components/common/SearchInput';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Avatar from '../components/common/Avatar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import Segmented from '../components/common/Segmented';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Menu, { MenuItem } from '../components/common/Menu';
import MemberCard from './team/MemberCard';
import MemberFormModal from './team/MemberFormModal';
import MemberDetailsModal from './team/MemberDetailsModal';

export default function Team() {
  const { t, loc, formatDate, formatNumber } = useLanguage();
  const { team, addMember, updateMember, deleteMember, isLoading } = useData();
  const { toast } = useToast();

  const [view, setView] = useState('cards');
  const [formState, setFormState] = useState({ open: false, member: null });
  const [detailsMember, setDetailsMember] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);

  const table = useTable(team, {
    pageSize: 8,
    searchFields: ['name', 'email', 'role'],
    filterFields: ['role', 'status'],
    initialSort: { key: 'name', dir: 'asc' },
  });

  const roleOptions = useMemo(
    () => [
      { value: 'all', label: t('common.all') },
      ...[...new Set(team.map((member) => member.role))].map((role) => ({
        value: role,
        label: t('roles.' + role),
      })),
    ],
    [team, t]
  );

  const statusOptions = useMemo(
    () => [
      { value: 'all', label: t('common.all') },
      { value: 'active', label: t('status.active') },
      { value: 'on_leave', label: t('status.on_leave') },
      { value: 'inactive', label: t('status.inactive') },
    ],
    [t]
  );

  const stats = useMemo(
    () => ({
      total: team.length,
      active: team.filter((member) => member.status === 'active').length,
      departments: new Set(team.map((member) => member.department)).size,
      onLeave: team.filter((member) => member.status === 'on_leave').length,
    }),
    [team]
  );

  const openForm = (member = null) => setFormState({ open: true, member });

  const handleFormSubmit = (data) => {
    if (formState.member) {
      updateMember(formState.member.id, data);
      toast({ title: t('common.updated'), description: t('team.toastUpdated', { name: loc(data.name) }) });
    } else {
      addMember(data);
      toast({ title: t('common.created'), description: t('team.toastCreated', { name: loc(data.name) }) });
    }
    setFormState({ open: false, member: null });
  };

  const confirmRemove = () => {
    if (!removeTarget) return;
    deleteMember(removeTarget.id);
    toast({ title: t('common.deleted'), description: t('team.toastDeleted', { name: loc(removeTarget.name) }) });
    if (detailsMember?.id === removeTarget.id) setDetailsMember(null);
    setRemoveTarget(null);
  };

  const memberMenu = (member) => (
    <Menu
      trigger={
        <button type="button" className="icon-btn -me-1" aria-label={t('common.actions')}>
          <MoreVertical size={16} />
        </button>
      }
      width="w-52"
    >
      {(close) => (
        <>
          <MenuItem
            icon={Eye}
            onClick={() => {
              close();
              setDetailsMember(member);
            }}
          >
            {t('team.viewMember')}
          </MenuItem>
          <MenuItem
            icon={Pencil}
            onClick={() => {
              close();
              openForm(member);
            }}
          >
            {t('team.editMember')}
          </MenuItem>
          <MenuItem
            icon={Trash2}
            danger
            onClick={() => {
              close();
              setRemoveTarget(member);
            }}
          >
            {t('team.removeMember')}
          </MenuItem>
        </>
      )}
    </Menu>
  );

  const columns = [
    {
      key: 'name',
      header: t('common.name'),
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={loc(row.name)} tone={row.tone} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink">{loc(row.name)}</p>
            <p className="truncate text-[11px] text-muted" dir="ltr">
              {row.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: t('common.role'),
      sortable: true,
      render: (row) => <span className="whitespace-nowrap text-[13px] text-ink-2">{t('roles.' + row.role)}</span>,
    },
    {
      key: 'department',
      header: t('common.department'),
      sortable: true,
      render: (row) => <span className="whitespace-nowrap text-[13px] text-ink-2">{t('departments.' + row.department)}</span>,
    },
    {
      key: 'joined',
      header: t('common.joined'),
      sortable: true,
      render: (row) => <span className="whitespace-nowrap text-xs text-muted">{formatDate(row.joined)}</span>,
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
      render: (row) => <div className="text-end">{memberMenu(row)}</div>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('team.title')}
        description={t('team.description')}
        actions={
          <Button icon={UserPlus} onClick={() => openForm()}>
            {t('team.addMember')}
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('team.statTotal')}
          value={formatNumber(stats.total)}
          icon={Users}
          accent="blue"
          loading={isLoading}
        />
        <StatCard
          title={t('team.statActive')}
          value={formatNumber(stats.active)}
          icon={UserCheck}
          accent="success"
          loading={isLoading}
        />
        <StatCard
          title={t('team.statDepartments')}
          value={formatNumber(stats.departments)}
          icon={Building2}
          accent="purple"
          loading={isLoading}
        />
        <StatCard
          title={t('team.statOnLeave')}
          value={formatNumber(stats.onLeave)}
          icon={UserMinus}
          accent="warning"
          loading={isLoading}
        />
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
          <SearchInput
            value={table.query}
            onChange={table.setQuery}
            placeholder={t('common.searchTeam')}
            className="w-full xl:w-64"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={table.filters.role}
              onChange={(event) => table.setFilter('role', event.target.value)}
              options={roleOptions}
              className="w-full sm:w-44"
              aria-label={t('common.role')}
            />
            <Select
              value={table.filters.status}
              onChange={(event) => table.setFilter('status', event.target.value)}
              options={statusOptions}
              className="w-full sm:w-36"
              aria-label={t('common.status')}
            />
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { value: 'cards', label: t('team.viewCards'), icon: LayoutGrid },
                { value: 'table', label: t('team.viewTable'), icon: List },
              ]}
            />
          </div>
        </div>

        {view === 'cards' ? (
          isLoading ? (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={`skeleton-${index}`} className="card space-y-3 p-5">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 animate-pulse rounded-full bg-elevated" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-elevated" />
                      <div className="h-3 w-1/3 animate-pulse rounded-md bg-elevated" />
                    </div>
                  </div>
                  <div className="h-3 w-full animate-pulse rounded-md bg-elevated" />
                  <div className="h-3 w-3/4 animate-pulse rounded-md bg-elevated" />
                </div>
              ))}
            </div>
          ) : table.filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title={t('team.emptyTeam')}
              description={t('team.emptyTeamDesc')}
              action={
                <Button variant="secondary" size="sm" onClick={table.resetFilters}>
                  {t('common.clearFilters')}
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {table.filtered.map((member) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  onView={setDetailsMember}
                  onEdit={openForm}
                  onRemove={setRemoveTarget}
                />
              ))}
            </div>
          )
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={table.rows}
              sort={table.sort}
              onSort={table.toggleSort}
              loading={isLoading}
              skeletonRows={8}
            />
            <Pagination
              page={table.page}
              pageCount={table.pageCount}
              total={table.total}
              pageSize={table.pageSize}
              onChange={table.setPage}
            />
          </>
        )}
      </section>

      <MemberFormModal
        open={formState.open}
        member={formState.member}
        onClose={() => setFormState({ open: false, member: null })}
        onSubmit={handleFormSubmit}
      />

      <MemberDetailsModal
        open={Boolean(detailsMember)}
        member={detailsMember}
        onClose={() => setDetailsMember(null)}
        onEdit={(member) => {
          setDetailsMember(null);
          openForm(member);
        }}
      />

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={confirmRemove}
        name={removeTarget ? loc(removeTarget.name) : ''}
      />
    </div>
  );
}
