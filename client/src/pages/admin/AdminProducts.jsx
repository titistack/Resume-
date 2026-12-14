import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { money } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Icon } from '../../components/icons.jsx';

export default function AdminProducts() {
  useDocumentTitle('محصولات · مدیریت');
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
    if (!window.confirm(`حذف «${product.name}»؟ این عمل قابل بازگشت نیست.`)) return;
    try {
      await api(`/admin/products/${product.id}`, { method: 'DELETE' });
      setProducts((current) => current.filter((item) => item.id !== product.id));
      toast('محصول حذف شد');
    } catch (error) {
      toast(error.message);
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>محصولات</h1>
          <p>{products.length} محصول در کاتالوگ.</p>
        </div>
        <div className="row-gap">
          <input
            className="input"
            style={{ minHeight: 40, width: 220 }}
            placeholder="جستجوی محصولات"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="جستجوی محصولات"
          />
          <Link to="/admin/products/new" className="btn btn--primary btn--sm">
            <Icon.Plus /> محصول جدید
          </Link>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>محصول</th>
                <th>دسته‌بندی</th>
                <th>قیمت</th>
                <th>موجودی</th>
                <th>نشانه‌ها</th>
                <th style={{ textAlign: 'right' }}>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="small muted">
                    در حال بارگذاری…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="small muted">
                    محصولی با این جستجو پیدا نشد.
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
                      <span className="status-pill status-pill--cancelled">ناموجود</span>
                    )}
                  </td>
                  <td>
                    <div className="row-gap" style={{ gap: 6 }}>
                      {product.isBestseller && <span className="badge badge--sage">پرفروش</span>}
                      {product.isNew && <span className="badge badge--pink">جدید</span>}
                    </div>
                  </td>
                  <td>
                    <div className="table-actions">
                      <Link to={`/admin/products/${product.id}`} className="mini-btn">
                        ویرایش
                      </Link>
                      <button type="button" className="mini-btn mini-btn--danger" onClick={() => remove(product)}>
                        حذف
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
