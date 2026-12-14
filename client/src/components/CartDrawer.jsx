import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { money } from '../lib/format.js';
import { Icon } from './icons.jsx';

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, setQty, remove, loading } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!drawerOpen) return undefined;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen, setDrawerOpen]);

  const close = () => setDrawerOpen(false);
  const remaining = Math.max(0, (cart.freeShippingFrom || 600) - cart.subtotal);

  return (
    <>
      <div className={`drawer-scrim ${drawerOpen ? 'is-open' : ''}`} onClick={close} aria-hidden="true" />
      <aside
        className={`cart-drawer ${drawerOpen ? 'is-open' : ''}`}
        aria-label="سبد خرید"
        aria-hidden={!drawerOpen}
      >
        <div className="cart-drawer__head">
          <span className="cart-drawer__title">
            سبد خرید شما {cart.count > 0 && <span className="muted">({cart.count})</span>}
          </span>
          <button type="button" className="icon-btn" aria-label="بستن سبد خرید" onClick={close}>
            <Icon.Close />
          </button>
        </div>

        <div className="cart-drawer__body">
          {loading ? (
            <div className="stack-12" style={{ paddingTop: 16 }}>
              <div className="skeleton" style={{ height: 92 }} />
              <div className="skeleton" style={{ height: 92 }} />
            </div>
          ) : cart.items.length === 0 ? (
            <div className="empty-state" style={{ border: 0, padding: '48px 8px' }}>
              <Icon.Bag style={{ width: 28, height: 28 }} />
              <h3>سبد خرید شما خالی است</h3>
              <p className="small muted">قطعه‌ای از مجموعه را اضافه کنید تا اینجا نمایش داده شود.</p>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  close();
                  navigate('/shop');
                }}
              >
                مشاهدهٔ مجموعه
              </button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div className="cart-line" key={item.id}>
                <Link to={`/product/${item.slug}`} className="cart-line__img" onClick={close}>
                  <img src={item.image} alt={item.name} loading="lazy" />
                </Link>
                <div>
                  <Link to={`/product/${item.slug}`} className="cart-line__name" onClick={close}>
                    {item.name}
                  </Link>
                  <div className="cart-line__meta">{item.color || 'رنگ استاندارد'}</div>
                  <div className="qty" style={{ marginTop: 10 }}>
                    <button type="button" aria-label={`کاهش تعداد ${item.name}`} onClick={() => setQty(item.id, item.qty - 1)}>
                      <Icon.Minus />
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`افزایش تعداد ${item.name}`}
                      onClick={() => setQty(item.id, Math.min(item.stock, item.qty + 1))}
                    >
                      <Icon.Plus />
                    </button>
                  </div>
                </div>
                <div>
                  <div className="cart-line__price">{money(item.price * item.qty)}</div>
                  <button
                    type="button"
                    className="text-btn"
                    style={{ marginTop: 10 }}
                    onClick={() => remove(item.id)}
                  >
                    حذف
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="cart-drawer__foot">
            <div className="summary-row">
              <span>جمع سبد</span>
              <strong>{money(cart.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>{remaining > 0 ? `${money(remaining)} تا ارسال رایگان` : 'ارسال'}</span>
              <strong>{remaining > 0 ? '—' : 'رایگان'}</strong>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={() => {
                close();
                navigate('/checkout');
              }}
            >
              تسویه حساب <Icon.ArrowLeft />
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--block"
              onClick={() => {
                close();
                navigate('/cart');
              }}
            >
              مشاهدهٔ سبد
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
