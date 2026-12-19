import { useMemo, useState } from 'react';
import { Clock, Download, Eye, MoreHorizontal, ShoppingBag, TrendingUp, Wallet } from 'lucide-react';
import { downloadCSV } from '../lib/table';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useTable } from '../hooks/useTable';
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
import Menu, { MenuItem } from '../components/common/Menu';
import OrderDetailsModal from './orders/OrderDetailsModal';

export default function Orders() {
  const { t, loc, formatNumber, formatCurrency, formatDate } = useLanguage();
  const { orders, customers, products, isLoading } = useData();
  const { toast } = useToast();
  const [selectedId, setSelectedId] = useState(null);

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
    pageSize: 8,
    searchFields: ['id', 'customer', 'product'],
    filterFields: ['paymentStatus', 'status'],
    initialSort: { key: 'date', dir: 'desc' },
  });

  const selectedOrder = selectedId ? orderRows.find((row) => row.id === selectedId) ?? null : null;

  const paidCount = orders.filter((order) => order.paymentStatus === 'paid').length;
  const paidRevenue = orders
    .filter((order) => order.paymentStatus === 'paid')
    .reduce((sum, order) => sum + order.amount, 0);
  const pendingCount = orders.filter((order) => order.paymentStatus === 'pending').length;
  const totalAmount = orders.reduce((sum, order) => sum + order.amount, 0);
  const averageValue = orders.length ? totalAmount / orders.length : 0;

  const exportOrders = () => {
    downloadCSV(
      'orbit-orders.csv',
      [
        { header: t('orders.orderId'), value: (row) => row.id },
        { header: t('orders.columnCustomer'), value: (row) => (row.customer ? loc(row.customer.name) : '—') },
        { header: t('orders.columnProduct'), value: (row) => (row.product ? loc(row.product.name) : '—') },
        { header: t('common.date'), value: (row) => formatDate(row.date) },
        { header: t('common.amount'), value: (row) => row.amount },
        { header: t('orders.filterPayment'), value: (row) => t(`status.${row.paymentStatus}`) },
        { header: t('orders.filterOrderStatus'), value: (row) => t(`status.${row.status}`) },
      ],
      table.filtered
    );
    toast({ title: t('common.exported'), description: t('orders.exported') });
  };

  const columns = [
    {
      key: 'id',
      header: t('orders.orderId'),
      sortable: true,
      render: (row) => <span className="font-medium text-ink tnum">{row.id}</span>,
    },
    {
      key: 'customer',
      header: t('orders.columnCustomer'),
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
      header: t('orders.columnProduct'),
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
      headerClassName: 'text-end',
      className: 'text-end',
      render: (row) => <span className="whitespace-nowrap font-medium text-ink tnum">{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'paymentStatus',
      header: t('orders.columnPayment'),
      sortable: true,
      render: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: 'status',
      header: t('orders.columnOrderStatus'),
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
              <MenuItem
                icon={Eye}
                onClick={() => {
                  close();
                  setSelectedId(row.id);
                }}
              >
                {t('common.viewDetails')}
              </MenuItem>
            )}
          </Menu>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        title={t('orders.title')}
        description={t('orders.description')}
        actions={
          <Button variant="secondary" icon={Download} onClick={exportOrders}>
            {t('common.exportCsv')}
          </Button>
        }
      />

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('orders.statTotal')}
          value={formatNumber(orders.length)}
          comparison={t('orders.statTotalComparison', { count: formatNumber(paidCount) })}
          icon={ShoppingBag}
          accent="blue"
          loading={isLoading}
        />
        <StatCard
          title={t('orders.statRevenue')}
          value={formatCurrency(paidRevenue)}
          comparison={t('orders.statRevenueComparison')}
          icon={Wallet}
          accent="purple"
          loading={isLoading}
        />
        <StatCard
          title={t('orders.statPending')}
          value={formatNumber(pendingCount)}
          comparison={t('orders.statPendingComparison')}
          icon={Clock}
          accent="pink"
          loading={isLoading}
        />
        <StatCard
          title={t('orders.statAverage')}
          value={formatCurrency(Math.round(averageValue))}
          comparison={t('orders.statAverageComparison', { count: formatNumber(orders.length) })}
          icon={TrendingUp}
          accent="accent"
          loading={isLoading}
        />
      </section>

      <Card className="overflow-hidden">
        <CardHeader
          title={t('orders.tableTitle')}
          subtitle={t('orders.tableDescription')}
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
                aria-label={t('orders.filterPayment')}
                options={[
                  { value: 'all', label: t('common.all') },
                  { value: 'paid', label: t('status.paid') },
                  { value: 'pending', label: t('status.pending') },
                  { value: 'refunded', label: t('status.refunded') },
                  { value: 'failed', label: t('status.failed') },
                ]}
              />
              <Select
                value={table.filters.status}
                onChange={(event) => table.setFilter('status', event.target.value)}
                className="w-full sm:w-36"
                aria-label={t('orders.filterOrderStatus')}
                options={[
                  { value: 'all', label: t('common.all') },
                  { value: 'pending', label: t('status.pending') },
                  { value: 'processing', label: t('status.processing') },
                  { value: 'shipped', label: t('status.shipped') },
                  { value: 'completed', label: t('status.completed') },
                  { value: 'cancelled', label: t('status.cancelled') },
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
          onRowClick={(row) => setSelectedId(row.id)}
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
      </Card>

      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedId(null)} />
    </div>
  );
}
