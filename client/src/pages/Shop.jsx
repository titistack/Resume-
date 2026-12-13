import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, qs } from '../lib/api.js';
import { money } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import ProductCard from '../components/ProductCard.jsx';
import { Icon } from '../components/icons.jsx';

const SORTS = [
  { value: 'popular', label: 'Most loved' },
  { value: 'newest', label: 'New arrivals' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'all';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'popular';
  const color = params.get('color') || '';
  const availability = params.get('availability') || '';
  const min = params.get('min') || '';
  const max = params.get('max') || '';
  const collection = params.get('collection') || '';

  const [categories, setCategories] = useState([]);
  const [facets, setFacets] = useState({ colors: [], price: { min: 0, max: 1000 } });
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [priceMin, setPriceMin] = useState(min);
  const [priceMax, setPriceMax] = useState(max);
  const [search, setSearch] = useState(q);

  useDocumentTitle(
    collection === 'bestsellers'
      ? 'Bestsellers'
      : collection === 'new'
        ? 'New arrivals'
        : category !== 'all'
          ? categories.find((item) => item.slug === category)?.name || 'Shop'
          : 'Shop'
  );

  useEffect(() => {
    Promise.all([api('/categories'), api('/products/facets')])
      .then(([categoryData, facetData]) => {
        setCategories(categoryData.categories);
        setFacets(facetData);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPriceMin(min);
    setPriceMax(max);
  }, [min, max]);

  useEffect(() => {
    setSearch(q);
  }, [q]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/products${qs({ category, q, sort, color, availability, min, max, collection, page, limit: 9 })}`)
      .then((data) => {
        if (!active) return;
        setProducts((current) => (page === 1 ? data.products : [...current, ...data.products]));
        setMeta({ total: data.total, pages: data.pages });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, q, sort, color, availability, min, max, collection, page]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 'all') next.delete(key);
      else next.set(key, value);
    });
    setPage(1);
    setParams(next, { replace: true });
  };

  const activeCategory = categories.find((item) => item.slug === category);
  const activeColor = facets.colors.find((item) => item.name === color);
  const heading = activeCategory
    ? activeCategory.name
    : collection === 'bestsellers'
      ? 'Bestsellers'
      : collection === 'new'
        ? 'New arrivals'
        : 'The collection';

  const activeChips = useMemo(() => {
    const chips = [];
    if (activeCategory) chips.push({ key: 'category', label: activeCategory.name });
    if (activeColor) chips.push({ key: 'color', label: activeColor.name });
    if (availability) chips.push({ key: 'availability', label: availability === 'in-stock' ? 'In stock' : 'Sold out' });
    if (min) chips.push({ key: 'min', label: `From ${money(Number(min))}` });
    if (max) chips.push({ key: 'max', label: `Up to ${money(Number(max))}` });
    if (q) chips.push({ key: 'q', label: `“${q}”` });
    if (collection) chips.push({ key: 'collection', label: collection === 'bestsellers' ? 'Bestsellers' : 'New arrivals' });
    return chips;
  }, [activeCategory, activeColor, availability, min, max, q, collection]);

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div>
            <div className="breadcrumbs">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>Shop</span>
              {activeCategory && (
                <>
                  <span>/</span>
                  <span>{activeCategory.name}</span>
                </>
              )}
            </div>
            <h1>{heading}</h1>
          </div>
          <p className="lede" style={{ maxWidth: '38ch' }}>
            {activeCategory?.subtitle
              ? `${activeCategory.subtitle} — designed in our studio and made in small batches.`
              : 'Every piece in the collection, from deep-seated sofas to hand-thrown ceramics.'}
          </p>
        </div>
      </div>

      <div className="shop" style={{ paddingBottom: 24 }}>
        <aside className={`filters ${filtersOpen ? 'is-open' : ''}`} aria-label="Filters">
          <div className="filter-group">
            <div className="filter-group__head">
              <h4>Category</h4>
              {category !== 'all' && (
                <button type="button" className="text-btn" onClick={() => update({ category: '' })}>
                  Reset
                </button>
              )}
            </div>
            <div className="filter-list">
              <button type="button" className={category === 'all' ? 'is-active' : ''} onClick={() => update({ category: '' })}>
                All pieces <span>{meta.total && category === 'all' ? meta.total : ''}</span>
              </button>
              {categories.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  className={category === item.slug ? 'is-active' : ''}
                  onClick={() => update({ category: item.slug })}
                >
                  {item.name} <span>{item.productCount}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group__head">
              <h4>Colour</h4>
              {color && (
                <button type="button" className="text-btn" onClick={() => update({ color: '' })}>
                  Clear
                </button>
              )}
            </div>
            <div className="color-list">
              {facets.colors.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  className={`color-dot ${color === item.name ? 'is-active' : ''}`}
                  style={{ background: item.hex }}
                  aria-label={item.name}
                  aria-pressed={color === item.name}
                  title={item.name}
                  onClick={() => update({ color: color === item.name ? '' : item.name })}
                />
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Price</h4>
            <div className="price-range">
              <input
                className="input"
                type="number"
                min="0"
                placeholder={String(facets.price.min)}
                value={priceMin}
                onChange={(event) => setPriceMin(event.target.value)}
                aria-label="Minimum price"
              />
              <span className="muted small">to</span>
              <input
                className="input"
                type="number"
                min="0"
                placeholder={String(facets.price.max)}
                value={priceMax}
                onChange={(event) => setPriceMax(event.target.value)}
                aria-label="Maximum price"
              />
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => update({ min: priceMin, max: priceMax })}>
              Apply price
            </button>
          </div>

          <div className="filter-group">
            <h4>Availability</h4>
            <div className="filter-list">
              {[
                { value: '', label: 'All pieces' },
                { value: 'in-stock', label: 'In stock' },
                { value: 'out-of-stock', label: 'Sold out' },
              ].map((option) => (
                <button
                  key={option.label}
                  type="button"
                  className={availability === option.value ? 'is-active' : ''}
                  onClick={() => update({ availability: option.value })}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Collections</h4>
            <div className="filter-list">
              <button
                type="button"
                className={collection === 'bestsellers' ? 'is-active' : ''}
                onClick={() => update({ collection: collection === 'bestsellers' ? '' : 'bestsellers' })}
              >
                Bestsellers
              </button>
              <button
                type="button"
                className={collection === 'new' ? 'is-active' : ''}
                onClick={() => update({ collection: collection === 'new' ? '' : 'new' })}
              >
                New arrivals
              </button>
            </div>
          </div>
        </aside>

        <div>
          <div className="shop-toolbar">
            <div className="shop-toolbar__left">
              <button
                type="button"
                className="btn btn--ghost btn--sm filter-toggle"
                onClick={() => setFiltersOpen((open) => !open)}
              >
                <Icon.Filter /> Filters
              </button>
              <span>
                {loading && page === 1 ? 'Loading pieces…' : `${meta.total} piece${meta.total === 1 ? '' : 's'}`}
              </span>
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="chip"
                  onClick={() => update({ [chip.key]: '' })}
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label} <Icon.Close style={{ width: 12, height: 12 }} />
                </button>
              ))}
            </div>
            <div className="shop-toolbar__right">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  update({ q: search });
                }}
                style={{ display: 'flex', gap: 8 }}
              >
                <input
                  className="input"
                  style={{ minHeight: 40, width: 190 }}
                  type="search"
                  placeholder="Search pieces"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search pieces"
                />
              </form>
              <select className="select" value={sort} onChange={(event) => update({ sort: event.target.value })} aria-label="Sort by">
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && page === 1 ? (
            <div className="grid-products">
              {[0, 1, 2, 3, 4, 5].map((key) => (
                <div key={key} className="skeleton" style={{ aspectRatio: '4 / 5.8' }} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <Icon.Search style={{ width: 26, height: 26 }} />
              <h3>Nothing matches that yet</h3>
              <p className="lede" style={{ maxWidth: '40ch' }}>
                Try a different colour or clear the filters — the full collection is only twelve pieces deep.
              </p>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setParams(new URLSearchParams())}>
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid-products">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {page < meta.pages && (
                <div className="load-more">
                  <button type="button" className="btn btn--ghost" onClick={() => setPage((value) => value + 1)} disabled={loading}>
                    {loading ? <span className="spinner spinner--ink" /> : `Load more (${meta.total - products.length} left)`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
