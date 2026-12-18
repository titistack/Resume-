import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { cn } from '../../lib/cn';
import { flatNav } from '../../lib/navigation';
import { useLanguage } from '../../contexts/LanguageContext';
import { useData } from '../../contexts/DataContext';
import Avatar from '../common/Avatar';

const GROUP_LABEL = {
  pages: 'common.pages',
  customers: 'nav.customers',
  orders: 'nav.orders',
  products: 'nav.products',
};

export default function CommandPalette({ open, onClose }) {
  const { t, loc, formatCurrency } = useLanguage();
  const { customers, orders, products } = useData();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const items = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = (...values) => values.some((value) => String(value ?? '').toLowerCase().includes(term));

    const pages = flatNav
      .filter((item) => !term || matches(t(item.key)))
      .slice(0, term ? 4 : 6)
      .map((item) => ({ group: 'pages', id: item.to, label: t(item.key), icon: item.icon, to: item.to }));

    if (!term) return pages;

    const customerItems = customers
      .filter((customer) => matches(customer.name.fa, customer.name.en, customer.email, customer.phone))
      .slice(0, 4)
      .map((customer) => ({
        group: 'customers',
        id: customer.id,
        label: loc(customer.name),
        sub: customer.email,
        to: '/customers',
        tone: customer.tone,
      }));

    const orderItems = orders
      .filter((order) => matches(order.id))
      .slice(0, 4)
      .map((order) => ({ group: 'orders', id: order.id, label: order.id, sub: formatCurrency(order.amount), to: '/orders' }));

    const productItems = products
      .filter((product) => matches(product.name.fa, product.name.en, product.category))
      .slice(0, 4)
      .map((product) => ({
        group: 'products',
        id: product.id,
        label: loc(product.name),
        sub: formatCurrency(product.price),
        to: '/products',
      }));

    return [...pages, ...customerItems, ...orderItems, ...productItems];
  }, [query, t, loc, customers, orders, products, formatCurrency]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!open) return null;

  const select = (item) => {
    if (!item) return;
    navigate(item.to);
    onClose();
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current) => (current + 1) % Math.max(1, items.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => (current - 1 + items.length) % Math.max(1, items.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      select(items[active]);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[10vh] sm:pt-[14vh]">
      <div className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-xl animate-scale-in overflow-hidden rounded-2xl border border-line bg-elevated shadow-pop">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={17} className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={t('common.searchEverywhere')}
            className="h-14 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
            aria-label={t('common.search')}
          />
          <kbd className="rounded-md border border-line bg-card px-1.5 py-0.5 text-[10px] text-muted">Esc</kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink">{t('common.noMatches')}</p>
              <p className="mt-1 text-xs text-muted">{t('common.noMatchesDesc')}</p>
            </div>
          ) : (
            items.map((item, index) => {
              const Icon = item.icon;
              const showHeader = index === 0 || items[index - 1].group !== item.group;
              return (
                <div key={`${item.group}-${item.id}`}>
                  {showHeader ? (
                    <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                      {t(GROUP_LABEL[item.group])}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onMouseEnter={() => setActive(index)}
                    onClick={() => select(item)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors',
                      index === active ? 'bg-card' : 'hover:bg-card'
                    )}
                  >
                    {Icon ? (
                      <span className="tint-accent inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg">
                        <Icon size={14} />
                      </span>
                    ) : (
                      <Avatar name={item.label} size="xs" tone={item.tone || 0} />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium text-ink">{item.label}</span>
                      {item.sub ? <span className="block truncate text-[11px] text-muted">{item.sub}</span> : null}
                    </span>
                    {index === active ? <CornerDownLeft size={14} className="shrink-0 text-muted" /> : null}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[10px] text-muted">
          <span>↑ ↓</span>
          <span>{t('common.searchHint')}</span>
        </div>
      </div>
    </div>
  );
}
