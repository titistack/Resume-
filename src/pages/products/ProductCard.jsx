import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import Menu, { MenuItem, MenuSeparator } from '../../components/common/Menu';
import { categoryMeta } from './ProductThumbnail';

/**
 * Catalogue card for the grid view: gradient banner with the category mark,
 * pricing, stock/availability, sales and created date.
 */
export default function ProductCard({ product, onEdit, onDelete }) {
  const { t, loc, formatNumber, formatCurrency, formatDate } = useLanguage();
  const meta = categoryMeta(product.category);
  const CategoryIcon = meta.icon;
  const isService = product.type === 'service';
  const lowStock = !isService && (product.stock ?? 0) <= 10;

  return (
    <Card className="flex flex-col overflow-hidden">
      <div
        className="relative h-32 sm:h-36"
        style={{ backgroundImage: `linear-gradient(135deg, ${meta.from}, ${meta.to})` }}
      >
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <CategoryIcon size={44} className="text-[#07101f]/30" strokeWidth={1.6} />
        </span>
        <span className="absolute start-3 top-3 inline-flex items-center rounded-full bg-[#07101f]/35 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
          {isService ? t('products.typeService') : t('products.typeProduct')}
        </span>
        <span className="absolute end-2 top-2">
          <Menu
            trigger={
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white/90 transition-colors hover:bg-[#07101f]/25 hover:text-white"
                aria-label={t('common.actions')}
              >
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
                    onEdit(product);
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
                    onDelete(product);
                  }}
                >
                  {t('common.delete')}
                </MenuItem>
              </>
            )}
          </Menu>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-ink" title={loc(product.name)}>
              {loc(product.name)}
            </p>
            <p className="mt-0.5 text-[11px] text-muted">{t(`categories.${product.category}`)}</p>
          </div>
          <StatusBadge status={product.status} />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line pt-3">
          <span className="text-[15px] font-semibold tracking-tight text-ink tnum">
            {formatCurrency(product.price)}
          </span>
          <span
            className={`whitespace-nowrap text-[11px] font-medium ${
              lowStock ? 'text-warning' : isService ? 'text-success' : 'text-muted'
            }`}
          >
            {isService ? t('status.available') : `${t('common.stock')}: ${formatNumber(product.stock ?? 0)}`}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted">
          <span className="tnum">
            {formatNumber(product.sold)} {t('products.sold')}
          </span>
          <span className="whitespace-nowrap">{formatDate(product.createdAt)}</span>
        </div>
      </div>
    </Card>
  );
}
