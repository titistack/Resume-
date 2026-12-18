import { useMemo, useState } from 'react';
import { Eye, MoreHorizontal, Pencil, Trash2, UserCheck, UserPlus, Users, Wallet } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useTable } from '../hooks/useTable';
import { sparklines } from '../data/mockData';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/common/Card';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import SearchInput from '../components/common/SearchInput';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Avatar from '../components/common/Avatar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Menu, { MenuItem, MenuSeparator } from '../components/common/Menu';
import CustomerFormModal from './customers/CustomerFormModal';
import CustomerDetailsModal from './customers/CustomerDetailsModal';

const DAY = 86400000;

const trendOf = (values) => {
  if (!values || values.length === 0) return 0;
  const first = values[0] || 1;
  return ((values[values.length - 1] - first) / first) * 100;
};

export default function Customers() {
  const { t, loc, formatNumber, formatCurrency, formatPercent, formatDate, formatDigits } = useLanguage();
  const { customers, deleteCustomer, isLoading } = useData();
  const { toast } = useToast();

  const [formState, setFormState] = useState({ open: false, customer: null });
  const [details, setDetails] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const table = useTable(customers, {
    pageSize: 6,
    searchFields: ['name', 'email', 'phone', 'city'],
    filterFields: ['status'],
    initialSort: { key: 'joined', dir: 'desc' },
  });

  const totalCount = customers.length;
  const activeCount = customers.filter((customer) => customer.status === 'active').length;
  const newCount = customers.filter(
    (customer) => customer.joined && new Date(customer.joined).getTime() >= Date.now() - 30 * DAY
  ).length;
  const lifetimeValue = customers.reduce((sum, customer) => sum + (customer.spent || 0), 0);

  const activeShare = totalCount > 0 ? (activeCount / totalCount) * 100 : 0;
  const averageSpent = totalCount > 0 ? lifetimeValue / totalCount : 0;

  const openAdd = () => setFormState({ open: true, customer: null });
  const openEdit = (customer) => setFormState({ open: true, customer });
  const closeForm = () => setFormState({ open: false, customer: null });

  const openEditFromDetails = (customer) => {
    setDetails(null);
    openEdit(customer);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    const name = loc(deleting.name);
    deleteCustomer(deleting.id);
    toast({ title: t('common.deleted'), description: t('customers.toastDeletedDesc', { name }) });
    setDeleting(null);
  };

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: t('dashboard.customer'),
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
        key: 'phone',
        header: t('common.phone'),
        sortable: true,
        render: (row) => (
          <span className="whitespace-nowrap text-xs text-ink-2 tnum" dir="ltr">
            {formatDigits(row.phone)}
          </span>
        ),
      },
      {
        key: 'city',
        header: t('customers.city'),
        sortable: true,
        render: (row) => <span className="text-[13px] text-ink-2">{loc(row.city)}</span>,
      },
      {
        key: 'joined',
        header: t('common.joined'),
        sortable: true,
        render: (row) => <span className="whitespace-nowrap text-xs text-muted">{formatDate(row.joined)}</span>,
      },
      {
        key: 'orders',
        header: t('customers.orders'),
        sortable: true,
        headerClassName: 'text-end',
        className: 'text-end',
        render: (row) => <span className="font-medium text-ink-2 tnum">{formatNumber(row.orders)}</span>,
      },
      {
        key: 'spent',
        header: t('customers.spent'),
        sortable: true,
        headerClassName: 'text-end',
        className: 'text-end',
        render: (row) => <span className="whitespace-nowrap font-medium text-ink tnum">{formatCurrency(row.spent)}</span>,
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
          <div onClick={(event) => event.stopPropagation()}>
            <Menu
              trigger={
                <button type="button" className="icon-btn h-9 w-9" aria-label={t('common.actions')}>
                  <MoreHorizontal size={16} />
                </button>
              }
              width="w-44"
            >
              {(close) => (
                <>
                  <MenuItem
                    icon={Eye}
                    onClick={() => {
                      close();
                      setDetails(row);
                    }}
                  >
                    {t('common.viewDetails')}
                  </MenuItem>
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
                      setDeleting(row);
                    }}
                  >
                    {t('common.delete')}
                  </MenuItem>
                </>
              )}
            </Menu>
          </div>
        ),
      },
    ],
    [t, loc, formatDate, formatDigits, formatNumber, formatCurrency]
  );

  return (
    <div className="space-y-7">
      <PageHeader
        title={t('customers.title')}
        description={t('customers.description')}
        actions={
          <Button icon={UserPlus} onClick={openAdd}>
            {t('customers.addCustomer')}
          </Button>
        }
      />

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('customers.kpiTotal')}
          value={formatNumber(totalCount)}
          delta={trendOf(sparklines.customers)}
          icon={Users}
          accent="blue"
          spark={sparklines.customers}
          loading={isLoading}
        />
        <StatCard
          title={t('customers.kpiActive')}
          value={formatNumber(activeCount)}
          icon={UserCheck}
          accent="purple"
          comparison={`${formatPercent(activeShare)} ${t('customers.shareOfTotal')}`}
          loading={isLoading}
        />
        <StatCard
          title={t('customers.kpiNew')}
          value={formatNumber(newCount)}
          icon={UserPlus}
          accent="pink"
          comparison={t('customers.last30Days')}
          loading={isLoading}
        />
        <StatCard
          title={t('customers.kpiLifetime')}
          value={formatCurrency(lifetimeValue)}
          icon={Wallet}
          accent="accent"
          comparison={`${formatCurrency(averageSpent)} ${t('customers.avgPerCustomer')}`}
          loading={isLoading}
        />
      </section>

      <Card className="overflow-hidden">
        <CardHeader
          title={t('customers.cardTitle')}
          subtitle={t('customers.cardDesc')}
          action={
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <SearchInput
                value={table.query}
                onChange={table.setQuery}
                placeholder={t('common.searchCustomers')}
                className="w-full sm:w-64"
              />
              <Select
                value={table.filters.status}
                onChange={(event) => table.setFilter('status', event.target.value)}
                options={[
                  { value: 'all', label: t('common.all') },
                  { value: 'active', label: t('status.active') },
                  { value: 'inactive', label: t('status.inactive') },
                  { value: 'pending', label: t('status.pending') },
                ]}
                className="w-full sm:w-36"
                aria-label={t('common.status')}
              />
            </div>
          }
        />
        <DataTable
          columns={columns}
          rows={table.rows}
          sort={table.sort}
          onSort={table.toggleSort}
          onRowClick={setDetails}
          loading={isLoading}
          skeletonRows={6}
        />
        <Pagination
          page={table.page}
          pageCount={table.pageCount}
          total={table.total}
          pageSize={table.pageSize}
          onChange={table.setPage}
        />
      </Card>

      <CustomerFormModal open={formState.open} customer={formState.customer} onClose={closeForm} />

      <CustomerDetailsModal
        open={Boolean(details)}
        customer={details}
        onClose={() => setDetails(null)}
        onEdit={openEditFromDetails}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        name={deleting ? loc(deleting.name) : ''}
      />
    </div>
  );
}
