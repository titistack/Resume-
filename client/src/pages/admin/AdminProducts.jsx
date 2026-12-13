import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { money } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Icon } from '../../components/icons.jsx';

export default function AdminProducts() {
  useDocumentTitle('Products · Studio');
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const load = () =>
    api('/admin/products')
      .then((data) => setProducts(data.products))
      .catch((error) => toast(error.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () => products.filter((product) => product.name.toLowerCase().includes(query.toLowerCase())),
    [products, query]
  );

  const remove = async (product) => {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    try {
      await api(`/admin/products/${product.id}`, { method: 'DELETE' });
      setProducts((current) => current.filter((item) => item.id !== product.id));
      toast('Product deleted');
    } catch (error) {
      toast(error.message);
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Products</h1>
          <p>{products.length} pieces in the catalogue.</p>
        </div>
        <div className="row-gap">
          <input
            className="input"
            style={{ minHeight: 40, width: 220 }}
            placeholder="Search products"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search products"
          />
          <Link to="/admin/products/new" className="btn btn--primary btn--sm">
            <Icon.Plus /> New product
          </Link>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Flags</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="small muted">
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="small muted">
                    No products match that search.
                  </td>
                </tr>
              )}
              {filtered.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="cell-product">
                      <img src={product.image} alt="" />
                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.categoryName || '—'}</td>
                  <td>
                    {money(product.price)}
                    {product.comparePrice ? <div className="small muted"><s>{money(product.comparePrice)}</s></div> : null}
                  </td>
                  <td>
                    {product.stock > 0 ? (
                      product.stock
                    ) : (
                      <span className="status-pill status-pill--cancelled">Sold out</span>
                    )}
                  </td>
                  <td>
                    <div className="row-gap" style={{ gap: 6 }}>
                      {product.isBestseller && <span className="badge badge--sage">Bestseller</span>}
                      {product.isNew && <span className="badge badge--pink">New</span>}
                    </div>
                  </td>
                  <td>
                    <div className="table-actions">
                      <Link to={`/admin/products/${product.id}`} className="mini-btn">
                        Edit
                      </Link>
                      <button type="button" className="mini-btn mini-btn--danger" onClick={() => remove(product)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
