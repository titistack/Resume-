import { useMemo, useState } from 'react';
import {
  LayoutGrid,
  List,
  MoreHorizontal,
  Package,
  PackageCheck,
  PackagePlus,
  PackageX,
  Pencil,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { useTable } from '../hooks/useTable';
import PageHeader from '../components/common/PageHeader';
import Card, { CardHeader } from '../components/common/Card';
import Button from '../components/common/Button';
import Select from '../components/common/Select';
import SearchInput from '../components/common/SearchInput';
import Segmented from '../components/common/Segmented';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import DataTable from '../components/common/DataTable';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Menu, { MenuItem, MenuSeparator } from '../components/common/Menu';
import ProductCard from './products/ProductCard';
import ProductFormModal from './products/ProductFormModal';
import ProductThumbnail from './products/ProductThumbnail';

export default function Products() {
  const { t, loc, formatNumber, formatCurrency, formatPercent, formatDate } = useLanguage();
  const { products, deleteProduct, isLoading } = useData();
  const { toast } = useToast();

  const [view, setView] = useState('grid');
  const [formState, setFormState] = useState({ open: false, product: null });
  const [deleting, setDeleting] = useState(null);

  /* Localised category label lets search + sorting match the visible text. */
  const rows = useMemo(
    () =>
      products.map((product) => ({
        ...product,
        categoryLabel: t(`categories.${product.category}`),
      })),
    [products, t]
  );

  const table = useTable(rows, {
    pageSize: 8,
    searchFields: ['name', 'categoryLabel'],
    filterFields: ['category', 'status'],
    initialSort: { key: 'createdAt', dir: 'desc' },
  });

  const totalCount = products.length;
  const activeCount = products.filter((product) => product.status === 'active').length;
  const lowStockCount = products.filter(
    (product) => product.type === 'product' && (product.stock ?? 0) <= 10
  ).length;
  const totalSold = products.reduce((sum, product) => sum + (product.sold || 0), 0);
  const activeShare = totalCount > 0 ? (activeCount / totalCount) * 100 : 0;

  const categoryOptions = useMemo(() => {
    const keys = [...new Set(products.map((product) => product.category))].sort();
    return [{ value: 'all', label: t('common.all') }, ...keys.map((key) => ({ value: key, label: t(`categories.${key}`) }))];
  }, [products, t]);

  const openAdd = () => setFormState({ open: true, product: null });
  const openEdit = (product) => setFormState({ open: true, product });
  const closeForm = () => setFormState({ open: false, product: null });

  const confirmDelete = () => {
    if (!deleting) return;
    const name = loc(deleting.name);
    deleteProduct(deleting.id);
    toast({ title: t('common.deleted'), description: t('products.toastDeletedDesc', { name }) });
    setDeleting(null);
  };

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: t('products.item'),
        sortable: true,
        render: (row) => (
          <div className="flex items-center gap-2.5">
            <ProductThumbnail category={row.category} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-ink" title={loc(row.name)}>
                {loc(row.name)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                {row.type === 'service' ? t('products.typeService') : t('products.typeProduct')}
              </p>
            </div>
          </div>
        ),
      },
      {
        key: 'categoryLabel',
        header: t('common.category'),
        sortable: true,
        render: (row) => <span className="whitespace-nowrap text-[13px] text-ink-2">{row.categoryLabel}</span>,
      },
      {
        key: 'price',
        header: t('common.price'),
        sortable: true,
        headerClassName: 'text-end',
        className: 'text-end',
        render: (row) => <span className="whitespace-nowrap font-medium text-ink tnum">{formatCurrency(row.price)}</span>,
      },
      {
        key: 'stock',
        header: t('common.stock'),
        sortable: true,
        headerClassName: 'text-end',
        className: 'text-end',
        render: (row) =>
          row.type === 'service' ? (
            <span className="whitespace-nowrap text-[11px] text-success">{t('status.available')}</span>
          ) : (
            <span className={`whitespace-nowrap font-medium tnum ${(row.stock ?? 0) <= 10 ? 'text-warning' : 'text-ink-2'}`}>
              {formatNumber(row.stock)}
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
        key: 'createdAt',
        header: t('common.created'),
        sortable: true,
        render: (row) => <span className="whitespace-nowrap text-xs text-muted">{formatDate(row.createdAt)}</span>,
      },
      {
        key: 'actions',
        header: '',
        render: (row) => (
          <Menu
            trigger={
              <button type="button" className="icon-btn h-9 w-9" aria-label={t('common.actions')}>
                <MoreHorizontal size={16} />
              </button>
            }
            width="w-40"
          >
            {(close) => (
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
                    setDeleting(row);
                  }}
                >
                  {t('common.delete')}
                </MenuItem>
              </>
            )}
          </Menu>
        ),
      },
    ],
    [t, loc, formatCurrency, formatNumber, formatDate]
  );

  const viewOptions = [
    { value: 'grid', label: t('products.viewGrid'), icon: LayoutGrid },
    { value: 'table', label: t('products.viewTable'), icon: List },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('products.title')}
        description={t('products.description')}
        actions={
          <Button icon={PackagePlus} onClick={openAdd}>
            {t('products.addProduct')}
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t('products.kpiTotal')}
          value={formatNumber(totalCount)}
          icon={Package}
          accent="blue"
          comparison={t('products.inCatalog')}
          loading={isLoading}
        />
        <StatCard
          title={t('products.kpiActive')}
          value={formatNumber(activeCount)}
          icon={PackageCheck}
          accent="success"
          comparison={`${formatPercent(activeShare)} ${t('products.shareOfTotal')}`}
          loading={isLoading}
        />
        <StatCard
          title={t('products.kpiLowStock')}
          value={formatNumber(lowStockCount)}
          icon={PackageX}
          accent="warning"
          comparison={t('products.lowStockHint')}
          loading={isLoading}
        />
        <StatCard
          title={t('products.kpiSold')}
          value={formatNumber(totalSold)}
          icon={ShoppingCart}
          accent="accent"
          comparison={t('products.soldHint')}
          loading={isLoading}
        />
      </section>

      <Card className="overflow-hidden">
        <CardHeader
          title={t('products.cardTitle')}
          subtitle={t('products.cardDesc')}
          action={
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <SearchInput
                value={table.query}
                onChange={table.setQuery}
                placeholder={t('common.searchProducts')}
                className="w-full sm:w-52"
              />
              <Select
                value={table.filters.category}
                onChange={(event) => table.setFilter('category', event.target.value)}
                options={categoryOptions}
                className="w-full sm:w-40"
                aria-label={t('common.category')}
              />
              <Select
                value={table.filters.status}
                onChange={(event) => table.setFilter('status', event.target.value)}
                options={[
                  { value: 'all', label: t('common.all') },
                  { value: 'active', label: t('status.active') },
                  { value: 'draft', label: t('status.draft') },
                  { value: 'out_of_stock', label: t('status.out_of_stock') },
                ]}
                className="w-full sm:w-36"
                aria-label={t('common.status')}
              />
              <Segmented value={view} onChange={setView} options={viewOptions} />
            </div>
          }
        />

        {view === 'grid' ? (
          isLoading ? (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="card overflow-hidden">
                  <div className="h-32 animate-pulse bg-elevated sm:h-36" />
                  <div className="space-y-3 p-4">
                    <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-elevated" />
                    <div className="h-3 w-1/3 animate-pulse rounded-md bg-elevated" />
                    <div className="h-3 w-full animate-pulse rounded-md bg-elevated" />
                  </div>
                </div>
              ))}
            </div>
          ) : table.rows.length === 0 ? (
            <EmptyState icon={Package} title={t('common.noResults')} description={t('common.noResultsDesc')} />
          ) : (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {table.rows.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onEdit={openEdit}
                  onDelete={setDeleting}
                />
              ))}
            </div>
          )
        ) : (
          <DataTable
            columns={columns}
            rows={table.rows}
            sort={table.sort}
            onSort={table.toggleSort}
            loading={isLoading}
            skeletonRows={8}
          />
        )}

        <Pagination
          page={table.page}
          pageCount={table.pageCount}
          total={table.total}
          pageSize={table.pageSize}
          onChange={table.setPage}
        />
      </Card>

      <ProductFormModal open={formState.open} product={formState.product} onClose={closeForm} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        name={deleting ? loc(deleting.name) : ''}
      />
    </div>
  );
}
