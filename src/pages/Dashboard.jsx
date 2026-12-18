import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Download,
  Eye,
  FolderKanban,
  ShoppingBag,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { downloadCSV } from '../lib/table';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useTable } from '../hooks/useTable';
import { activitySeries, revenueDaily, revenueMonthly, revenueWeekly, sparklines } from '../data/mockData';
import Card, { CardHeader } from '../components/common/Card';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import SearchInput from '../components/common/SearchInput';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import Avatar from '../components/common/Avatar';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import Modal from '../components/common/Modal';
import Segmented from '../components/common/Segmented';
import RevenueChart from '../components/charts/RevenueChart';
import ActivityChart from '../components/charts/ActivityChart';

const ACTIVITY_META = {
  order: { icon: ShoppingBag, tone: 'tint-blue' },
  customer: { icon: Users, tone: 'tint-pink' },
  project: { icon: FolderKanban, tone: 'tint-purple' },
  payment: { icon: CreditCard, tone: 'tint-success' },
  team: { icon: UserPlus, tone: 'tint-warning' },
};

const bucket = (data) => {
  if (data.length <= 12) return data.map((point) => point.current);
  const size = Math.ceil(data.length / 12);
  return Array.from({ length: 12 }, (_, index) =>
    data.slice(index * size, (index + 1) * size).reduce((sum, point) => sum + point.current, 0)
  );
};

const trendOf = (values) => {
  if (!values.length) return 0;
  const first = values[0] || 1;
  return ((values[values.length - 1] - first) / first) * 100;
};

const sumOf = (data) =>
  data.reduce((acc, point) => ({ current: acc.current + point.current, previous: acc.previous + point.previous }), {
    current: 0,
    previous: 0,
  });

const deltaOf = (totals) => ((totals.current - totals.previous) / Math.max(1, totals.previous)) * 100;

export default function Dashboard() {
  const {
    t,
    loc,
    formatCurrency,
    formatNumber,
    formatPercent,
    formatDate,
    formatWeekday,
    formatRelative,
  } = useLanguage();
  const { orders, customers, products, projects, activities, profile, isLoading } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [range, setRange] = useState('30');
  const [granularity, setGranularity] = useState('daily');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const rangeOptions = [
    { value: '7', label: t('common.range7') },
    { value: '30', label: t('common.range30') },
    { value: '90', label: t('common.range90') },
    { value: '365', label: t('common.range365') },
  ];

  const kpiSeries = useMemo(
    () => (range === '365' ? revenueMonthly : revenueDaily.slice(-Number(range))),
    [range]
  );
  const kpiTotals = useMemo(() => sumOf(kpiSeries), [kpiSeries]);
  const revenueDelta = deltaOf(kpiTotals);

  const activeProjects = projects.filter((project) => project.status === 'in_progress' || project.status === 'planning').length;
  const ordersValue = Math.round(kpiTotals.current / 138);
  const customersValue = Math.round(kpiTotals.current / 610);

  const chartData = granularity === 'daily' ? revenueDaily.slice(-30) : granularity === 'weekly' ? revenueWeekly : revenueMonthly;
  const chartTotals = useMemo(() => sumOf(chartData), [chartData]);
  const chartDelta = deltaOf(chartTotals);

  const orderRows = useMemo(
    () =>
      orders.map((order) => ({
        ...order,
        customer: customers.find((customer) => customer.id === order.customerId),
        product: products.find((product) => product.id === order.productId),
      })),
    [orders, customers, products]
  );

  const table = useTable(orderRows, {
    pageSize: 5,
    searchFields: ['id', 'customer', 'product'],
    filterFields: ['paymentStatus'],
    initialSort: { key: 'date', dir: 'desc' },
  });

  const hour = new Date().getHours();
  const greetingKey = hour < 12 ? 'dashboard.greetingMorning' : hour < 18 ? 'dashboard.greetingAfternoon' : 'dashboard.greetingEvening';

  const exportReport = () => {
    downloadCSV(
      `orbit-revenue-${range}d.csv`,
      [
        { header: t('common.date'), value: (row) => formatDate(row.date) },
        { header: t('dashboard.currentPeriod'), value: (row) => row.current },
        { header: t('dashboard.previousPeriod'), value: (row) => row.previous },
      ],
      kpiSeries
    );
    toast({ title: t('common.exported'), description: t('dashboard.exportReport') });
  };

  const columns = [
    {
      key: 'id',
      header: t('dashboard.orderId'),
      sortable: true,
      render: (row) => <span className="font-medium text-ink tnum">{row.id}</span>,
    },
    {
      key: 'customer',
      header: t('dashboard.customer'),
      sortable: true,
      render: (row) =>
        row.customer ? (
          <div className="flex items-center gap-2.5">
            <Avatar name={loc(row.customer.name)} tone={row.customer.tone} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink">{loc(row.customer.name)}</p>
              <p className="truncate text-[11px] text-muted">{row.customer.email}</p>
            </div>
          </div>
        ) : (
          '—'
        ),
    },
    {
      key: 'product',
      header: t('dashboard.product'),
      render: (row) => (
        <div className="min-w-0">
          <p className="truncate text-[13px] text-ink-2">{row.product ? loc(row.product.name) : '—'}</p>
          <p className="text-[11px] text-muted tnum">× {formatNumber(row.qty)}</p>
        </div>
      ),
    },
    {
      key: 'date',
      header: t('common.date'),
      sortable: true,
      render: (row) => <span className="whitespace-nowrap text-xs text-muted">{formatDate(row.date)}</span>,
    },
    {
      key: 'amount',
      header: t('common.amount'),
      sortable: true,
      render: (row) => <span className="whitespace-nowrap font-medium text-ink tnum">{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'paymentStatus',
      header: t('dashboard.payment'),
      sortable: true,
      render: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: 'actions',
      header: '',
      render: (row) => (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setSelectedOrder(row);
          }}
          className="icon-btn h-8 w-8"
          aria-label={t('common.viewDetails')}
        >
          <Eye size={16} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <CalendarDays size={13} />
            {formatWeekday(new Date())}
          </p>
          <h1 className="mt-1.5 text-[22px] font-bold leading-tight tracking-tight text-ink sm:text-2xl">
            {t(greetingKey, { name: loc(profile.name) })}
          </h1>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted">{t('dashboard.welcomeMessage')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={range}
            onChange={(event) => setRange(event.target.value)}
            options={rangeOptions}
            className="w-40"
            aria-label={t('common.date')}
          />
          <Button variant="secondary" icon={Download} onClick={exportReport}>
            {t('dashboard.exportReport')}
          </Button>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('dashboard.kpiRevenue')}
          value={formatCurrency(kpiTotals.current)}
          delta={revenueDelta}
          icon={Wallet}
          accent="blue"
          spark={bucket(kpiSeries)}
          loading={isLoading}
        />
        <StatCard
          title={t('dashboard.kpiOrders')}
          value={formatNumber(ordersValue)}
          delta={trendOf(sparklines.orders)}
          icon={ShoppingBag}
          accent="purple"
          spark={sparklines.orders}
          loading={isLoading}
        />
        <StatCard
          title={t('dashboard.kpiCustomers')}
          value={formatNumber(customersValue)}
          delta={trendOf(sparklines.customers)}
          icon={Users}
          accent="pink"
          spark={sparklines.customers}
          loading={isLoading}
        />
        <StatCard
          title={t('dashboard.kpiProjects')}
          value={formatNumber(activeProjects)}
          delta={trendOf(sparklines.projects)}
          icon={FolderKanban}
          accent="accent"
          spark={sparklines.projects}
          loading={isLoading}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title={t('dashboard.revenueAnalytics')}
            subtitle={t('dashboard.revenueAnalyticsDesc')}
            action={
              <Segmented
                value={granularity}
                onChange={setGranularity}
                options={[
                  { value: 'daily', label: t('common.daily') },
                  { value: 'weekly', label: t('common.weekly') },
                  { value: 'monthly', label: t('common.monthly') },
                ]}
              />
            }
          />
          <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-5">
            <div>
              <p className="text-[11px] text-muted">{t('dashboard.totalForPeriod')}</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-2xl font-semibold tracking-tight text-ink tnum">{formatCurrency(chartTotals.current)}</p>
                <span
                  className={cn(
                    'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tnum',
                    chartDelta >= 0 ? 'tint-success' : 'tint-danger'
                  )}
                >
                  {chartDelta >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {formatPercent(Math.abs(chartDelta))}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" />
                {t('dashboard.currentPeriod')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-muted" />
                {t('dashboard.previousPeriod')}
              </span>
            </div>
          </div>
          <div className="px-2 pb-4 pt-2 sm:px-4">
            <RevenueChart data={chartData} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t('dashboard.activityAnalytics')} subtitle={t('dashboard.activityAnalyticsDesc')} />
          <div className="flex flex-wrap items-center gap-3 px-5 pt-4 text-[11px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue" />
              {t('dashboard.seriesOrders')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-purple" />
              {t('dashboard.seriesCustomers')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-pink" />
              {t('dashboard.seriesProjects')}
            </span>
          </div>
          <div className="px-2 pb-4 pt-3 sm:px-3">
            <ActivityChart data={activitySeries} />
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader
            title={t('dashboard.recentOrders')}
            subtitle={t('dashboard.recentOrdersDesc')}
            action={
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <SearchInput
                  value={table.query}
                  onChange={table.setQuery}
                  placeholder={t('common.searchOrders')}
                  className="w-full sm:w-52"
                />
                <Select
                  value={table.filters.paymentStatus}
                  onChange={(event) => table.setFilter('paymentStatus', event.target.value)}
                  className="w-full sm:w-36"
                  options={[
                    { value: 'all', label: t('common.all') },
                    { value: 'paid', label: t('status.paid') },
                    { value: 'pending', label: t('status.pending') },
                    { value: 'refunded', label: t('status.refunded') },
                    { value: 'failed', label: t('status.failed') },
                  ]}
                />
              </div>
            }
          />
          <DataTable
            columns={columns}
            rows={table.rows}
            sort={table.sort}
            onSort={table.toggleSort}
            loading={isLoading}
            skeletonRows={5}
          />
          <Pagination
            page={table.page}
            pageCount={table.pageCount}
            total={table.total}
            pageSize={table.pageSize}
            onChange={table.setPage}
          />
        </Card>

        <Card>
          <CardHeader title={t('dashboard.recentActivity')} subtitle={t('dashboard.recentActivityDesc')} />
          <div className="p-5">
            {activities.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">{t('dashboard.emptyActivity')}</p>
            ) : (
              <ol className="relative space-y-4">
                {activities.slice(0, 6).map((item, index) => {
                  const meta = ACTIVITY_META[item.type] || ACTIVITY_META.project;
                  const Icon = meta.icon;
                  return (
                    <li key={item.id} className="relative flex gap-3">
                      {index < Math.min(activities.length, 6) - 1 ? (
                        <span className="absolute start-[15px] top-8 h-[calc(100%-4px)] w-px bg-line" aria-hidden="true" />
                      ) : null}
                      <span className={cn('relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl', meta.tone)}>
                        <Icon size={15} />
                      </span>
                      <div className="min-w-0 flex-1 pb-0.5">
                        <p className="text-[13px] font-medium leading-snug text-ink">{loc(item.title)}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                          <span className="truncate">{loc(item.meta)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatRelative(item.time)}</span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </Card>
      </section>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={t('dashboard.orderDetails')}
        description={t('dashboard.orderDetailsDesc')}
        icon={ShoppingBag}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedOrder(null)}>
              {t('common.close')}
            </Button>
            <Button
              onClick={() => {
                setSelectedOrder(null);
                navigate('/orders');
              }}
            >
              {t('dashboard.viewAllOrders')}
            </Button>
          </>
        }
      >
        {selectedOrder ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink tnum">{selectedOrder.id}</span>
              <div className="flex items-center gap-2">
                <StatusBadge status={selectedOrder.paymentStatus} />
                <StatusBadge status={selectedOrder.status} />
              </div>
            </div>

            <div className="rounded-xl border border-line bg-card p-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">{t('dashboard.customer')}</p>
              {selectedOrder.customer ? (
                <div className="flex items-center gap-3">
                  <Avatar name={loc(selectedOrder.customer.name)} tone={selectedOrder.customer.tone} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-ink">{loc(selectedOrder.customer.name)}</p>
                    <p className="truncate text-[11px] text-muted">{selectedOrder.customer.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted">—</p>
              )}
            </div>

            <div className="rounded-xl border border-line bg-card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink">
                    {selectedOrder.product ? loc(selectedOrder.product.name) : '—'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {t('dashboard.quantity')}: {formatNumber(selectedOrder.qty)} · {t('dashboard.unitPrice')}:{' '}
                    {formatCurrency(selectedOrder.product?.price ?? 0)}
                  </p>
                </div>
                <span className="whitespace-nowrap font-semibold text-ink tnum">{formatCurrency(selectedOrder.amount)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
              <span className="text-muted">{t('common.total')}</span>
              <span className="font-semibold text-ink tnum">{formatCurrency(selectedOrder.amount)}</span>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
