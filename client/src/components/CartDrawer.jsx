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
        aria-label="Shopping cart"
        aria-hidden={!drawerOpen}
      >
        <div className="cart-drawer__head">
          <span className="cart-drawer__title">
            Your cart {cart.count > 0 && <span className="muted">({cart.count})</span>}
          </span>
          <button type="button" className="icon-btn" aria-label="Close cart" onClick={close}>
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
              <h3>Your cart is quiet</h3>
              <p className="small muted">Add a piece from the collection and it will appear here.</p>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  close();
                  navigate('/shop');
                }}
              >
                Browse the collection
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
                  <div className="cart-line__meta">{item.color || 'Standard finish'}</div>
                  <div className="qty" style={{ marginTop: 10 }}>
                    <button type="button" aria-label={`Decrease quantity of ${item.name}`} onClick={() => setQty(item.id, item.qty - 1)}>
                      <Icon.Minus />
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.name}`}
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
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="cart-drawer__foot">
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{money(cart.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>{remaining > 0 ? `Add ${money(remaining)} for free delivery` : 'Delivery'}</span>
              <strong>{remaining > 0 ? '—' : 'Free'}</strong>
            </div>
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={() => {
                close();
                navigate('/checkout');
              }}
            >
              Checkout <Icon.ArrowRight />
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--block"
              onClick={() => {
                close();
                navigate('/cart');
              }}
            >
              View cart
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
