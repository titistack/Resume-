import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function Cart() {
  useDocumentTitle('Your cart');
  const { cart, loading, setQty, remove, clear } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const remaining = Math.max(0, (cart.freeShippingFrom || 600) - cart.subtotal);

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div>
            <div className="breadcrumbs">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>Cart</span>
            </div>
            <h1>Your cart</h1>
          </div>
          <span className="lede" style={{ maxWidth: '32ch' }}>
            {cart.count > 0
              ? `${cart.count} piece${cart.count === 1 ? '' : 's'} reserved for the next 30 minutes.`
              : 'Nothing here yet — the collection is a good place to start.'}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="stack-16" style={{ paddingBlock: 24 }}>
          <div className="skeleton" style={{ height: 128 }} />
          <div className="skeleton" style={{ height: 128 }} />
        </div>
      ) : cart.items.length === 0 ? (
        <div className="empty-state">
          <Icon.Bag style={{ width: 28, height: 28 }} />
          <h3>Your cart is empty</h3>
          <p className="lede" style={{ maxWidth: '42ch' }}>
            Start with a chair, a sofa or a single cushion — everything is designed to work together.
          </p>
          <Link to="/shop" className="btn btn--primary">
            Shop the collection <Icon.ArrowRight />
          </Link>
        </div>
      ) : (
        <div className="cart-page" style={{ paddingBottom: 24 }}>
          <div>
            <div className="cart-table">
              {cart.items.map((item) => (
                <div className="cart-row" key={item.id}>
                  <Link to={`/product/${item.slug}`} className="cart-row__img">
                    <img src={item.image} alt={item.name} />
                  </Link>
                  <div className="cart-row__info">
                    <Link to={`/product/${item.slug}`} className="cart-row__name">
                      {item.name}
                    </Link>
                    <span className="small muted">{item.color || 'Standard finish'}</span>
                    <span className={`availability ${item.stock > 0 ? '' : 'availability--out'}`} style={{ marginTop: 4 }}>
                      <span className="availability__dot" />
                      {item.stock > 0 ? 'In stock' : 'Sold out'}
                    </span>
                    <div className="cart-row__tools">
                      <div className="qty">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => setQty(item.id, item.qty - 1)}
                        >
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
                      <button type="button" className="text-btn" onClick={() => remove(item.id)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="cart-row__price" style={{ textAlign: 'right' }}>
                    <div className="product-card__price" style={{ justifyContent: 'flex-end' }}>
                      {money(item.price * item.qty)}
                    </div>
                    {item.qty > 1 && (
                      <span className="small muted">{money(item.price)} each</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="row-between" style={{ marginTop: 20 }}>
              <Link to="/shop" className="link-arrow">
                <Icon.ChevronLeft /> Continue shopping
              </Link>
              <button type="button" className="text-btn" onClick={() => clear().catch((error) => toast(error.message))}>
                Clear cart
              </button>
            </div>
          </div>

          <aside className="summary-card">
            <h3>Order summary</h3>
            <div className="summary-lines">
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{money(cart.subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <strong>{cart.shipping === 0 ? 'Free' : money(cart.shipping)}</strong>
              </div>
              {remaining > 0 && (
                <p className="small muted">
                  Add {money(remaining)} more for complimentary delivery.
                </p>
              )}
            </div>
            <div className="summary-row summary-row--total">
              <span>Total</span>
              <strong>{money(cart.total)}</strong>
            </div>
            <button type="button" className="btn btn--primary btn--block" onClick={() => navigate('/checkout')}>
              Checkout <Icon.ArrowRight />
            </button>
            <div className="secure-note">
              <Icon.Shield /> Secure checkout · 30-day returns
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
