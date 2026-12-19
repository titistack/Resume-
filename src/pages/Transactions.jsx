import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowUpLeft,
  ArrowUpRight,
  Download,
  Eye,
  MoreHorizontal,
  Wallet,
} from 'lucide-react';
import { cn } from '../lib/cn';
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
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import Menu, { MenuItem } from '../components/common/Menu';
import TransactionDetailsModal from './transactions/TransactionDetailsModal';

const DAY = 86400000;

export default function Transactions() {
  const { t, loc, isRtl, formatNumber, formatCurrency, formatDate } = useLanguage();
  const { transactions, isLoading } = useData();
  const { toast } = useToast();
  const [range, setRange] = useState('all');
  const [selectedId, setSelectedId] = useState(null);

  const dateFiltered = useMemo(() => {
    const cutoff = range === 'all' ? null : Date.now() - Number(range) * DAY;
    return transactions.filter((tx) => !cutoff || new Date(tx.date).getTime() >= cutoff);
  }, [transactions, range]);

  const table = useTable(dateFiltered, {
    pageSize: 8,
    searchFields: ['id', 'description', 'reference'],
    filterFields: ['type', 'status'],
    initialSort: { key: 'date', dir: 'desc' },
  });

  const selectedTransaction = selectedId
    ? dateFiltered.find((tx) => tx.id === selectedId) ?? transactions.find((tx) => tx.id === selectedId) ?? null
    : null;

  const incomeRows = dateFiltered.filter((tx) => tx.type === 'income');
  const expenseRows = dateFiltered.filter((tx) => tx.type === 'expense');
  const incomeTotal = incomeRows.reduce((sum, tx) => sum + tx.amount, 0);
  const expenseTotal = expenseRows.reduce((sum, tx) => sum + tx.amount, 0);
  const netBalance = incomeTotal - expenseTotal;

  const IncomeIcon = isRtl ? ArrowDownRight : ArrowDownLeft;
  const ExpenseIcon = isRtl ? ArrowUpLeft : ArrowUpRight;

  const exportTransactions = () => {
    downloadCSV(
      'orbit-transactions.csv',
      [
        { header: t('transactions.transactionId'), value: (row) => row.id },
        { header: t('common.description'), value: (row) => loc(row.description) },
        { header: t('transactions.columnMethod'), value: (row) => t(`methods.${row.method}`) },
        { header: t('common.type'), value: (row) => (row.type === 'income' ? t('transactions.income') : t('transactions.expense')) },
        { header: t('common.date'), value: (row) => formatDate(row.date) },
        { header: t('common.amount'), value: (row) => row.amount },
        { header: t('common.status'), value: (row) => t(`status.${row.status}`) },
      ],
      table.filtered
    );
    toast({ title: t('common.exported'), description: t('transactions.exported') });
  };

  const columns = [
    {
      key: 'id',
      header: t('transactions.transactionId'),
      sortable: true,
      render: (row) => <span className="font-medium text-ink tnum">{row.id}</span>,
    },
    {
      key: 'description',
      header: t('common.description'),
      sortable: true,
      render: (row) => <p className="max-w-[220px] truncate text-[13px] text-ink-2">{loc(row.description)}</p>,
    },
    {
      key: 'method',
      header: t('transactions.columnMethod'),
      render: (row) => <span className="whitespace-nowrap text-[13px] text-ink-2">{t(`methods.${row.method}`)}</span>,
    },
    {
      key: 'date',
      header: t('common.date'),
      sortable: true,
      render: (row) => <span className="whitespace-nowrap text-xs text-muted">{formatDate(row.date)}</span>,
    },
    {
      key: 'type',
      header: t('common.type'),
      sortable: true,
      render: (row) =>
        row.type === 'income' ? (
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium badge-success">
            <IncomeIcon size={12} />
            {t('transactions.income')}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium badge-danger">
            <ExpenseIcon size={12} />
            {t('transactions.expense')}
          </span>
        ),
    },
    {
      key: 'amount',
      header: t('common.amount'),
      sortable: true,
      headerClassName: 'text-end',
      className: 'text-end',
      render: (row) => (
        <span
          className={cn(
            'whitespace-nowrap font-semibold tnum',
            row.type === 'income' ? 'text-success' : 'text-danger'
          )}
        >
          {row.type === 'income' ? '+' : '-'}
          {formatCurrency(row.amount)}
        </span>
      ),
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
        title={t('transactions.title')}
        description={t('transactions.description')}
        actions={
          <Button variant="secondary" icon={Download} onClick={exportTransactions}>
            {t('common.exportCsv')}
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title={t('transactions.statIncome')}
          value={formatCurrency(incomeTotal)}
          comparison={t('transactions.statIncomeComparison', { count: formatNumber(incomeRows.length) })}
          icon={IncomeIcon}
          accent="blue"
          loading={isLoading}
        />
        <StatCard
          title={t('transactions.statExpenses')}
          value={formatCurrency(expenseTotal)}
          comparison={t('transactions.statExpensesComparison', { count: formatNumber(expenseRows.length) })}
          icon={ExpenseIcon}
          accent="pink"
          loading={isLoading}
        />
        <StatCard
          title={t('transactions.statNet')}
          value={formatCurrency(netBalance)}
          comparison={t('transactions.statNetComparison')}
          icon={Wallet}
          accent="success"
          loading={isLoading}
        />
      </section>

      <Card className="overflow-hidden">
        <CardHeader
          title={t('transactions.tableTitle')}
          subtitle={t('transactions.tableDescription')}
          action={
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <SearchInput
                value={table.query}
                onChange={table.setQuery}
                placeholder={t('common.searchTransactions')}
                className="w-full sm:w-52"
              />
              <Select
                value={table.filters.type}
                onChange={(event) => table.setFilter('type', event.target.value)}
                className="w-full sm:w-32"
                aria-label={t('transactions.filterType')}
                options={[
                  { value: 'all', label: t('common.all') },
                  { value: 'income', label: t('transactions.income') },
                  { value: 'expense', label: t('transactions.expense') },
                ]}
              />
              <Select
                value={table.filters.status}
                onChange={(event) => table.setFilter('status', event.target.value)}
                className="w-full sm:w-32"
                aria-label={t('common.status')}
                options={[
                  { value: 'all', label: t('common.all') },
                  { value: 'completed', label: t('status.completed') },
                  { value: 'pending', label: t('status.pending') },
                  { value: 'failed', label: t('status.failed') },
                ]}
              />
              <Select
                value={range}
                onChange={(event) => setRange(event.target.value)}
                className="w-full sm:w-36"
                aria-label={t('transactions.filterRange')}
                options={[
                  { value: 'all', label: t('common.allTime') },
                  { value: '7', label: t('common.range7') },
                  { value: '30', label: t('common.range30') },
                  { value: '90', label: t('common.range90') },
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

      <TransactionDetailsModal transaction={selectedTransaction} onClose={() => setSelectedId(null)} />
    </div>
  );
}
