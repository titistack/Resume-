import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { money } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from '../components/icons.jsx';

const DELIVERY = [
  { id: 'standard', label: 'Standard delivery', note: '5–7 working days', price: 24 },
  { id: 'express', label: 'Express delivery', note: '2–3 working days', price: 39 },
  { id: 'studio', label: 'Studio white-glove', note: 'Placed in your room, packaging removed', price: 79 },
];

const PAYMENT = [
  { id: 'invoice', label: 'Invoice', note: 'Pay within 14 days of delivery' },
  { id: 'transfer', label: 'Bank transfer', note: 'Details sent with your confirmation' },
];

export default function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { cart, loading, refresh } = useCart();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postal: '',
    note: '',
  });
  const [delivery, setDelivery] = useState('standard');
  const [payment, setPayment] = useState('invoice');
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    if (user) {
      setForm((current) => ({
        ...current,
        name: current.name || user.name || '',
        email: current.email || user.email || '',
        phone: current.phone || user.phone || '',
      }));
    }
  }, [user]);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const deliveryOption = DELIVERY.find((option) => option.id === delivery) || DELIVERY[0];
  const shipping = cart.subtotal >= 600 ? 0 : deliveryOption.price;
  const discountValue = discount ? Number(((cart.subtotal * discount.percent) / 100).toFixed(2)) : 0;
  const total = Math.max(0, Number((cart.subtotal + shipping - discountValue).toFixed(2)));

  const applyCode = async () => {
    if (!code.trim()) return;
    try {
      const data = await api('/discounts/validate', { method: 'POST', body: { code } });
      setDiscount(data);
      toast(`${data.code} applied — ${data.percent}% off`, 'success');
    } catch (error) {
      setDiscount(null);
      toast(error.message);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const data = await api('/checkout', {
        method: 'POST',
        body: { ...form, deliveryMethod: delivery, paymentMethod: payment, discountCode: discount?.code || '' },
      });
      setPlaced(data.order);
      await refresh();
      window.scrollTo({ top: 0 });
    } catch (error) {
      setErrors(error.errors || {});
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  if (placed) {
    return (
      <div className="container">
        <div className="order-success">
          <span className="order-success__icon">
            <Icon.Check style={{ width: 26, height: 26 }} />
          </span>
          <span className="eyebrow">Order confirmed</span>
          <h1 className="h2">Thank you, {form.name.split(' ')[0] || 'friend'}</h1>
          <p className="lede" style={{ maxWidth: '46ch' }}>
            We have your order and our studio will confirm it by email within one working day. Your pieces are
            prepared by hand before they leave us.
          </p>
          <span className="order-success__ref">
            Order reference <strong>{placed.reference}</strong>
          </span>
          <div className="card" style={{ padding: 20, width: '100%', maxWidth: 420, display: 'grid', gap: 10 }}>
            <div className="summary-row">
              <span>Delivery</span>
              <strong>{placed.delivery}</strong>
            </div>
            <div className="summary-row">
              <span>Estimated arrival</span>
              <strong>{placed.deliveryDays}</strong>
            </div>
            <div className="summary-row">
              <span>Payment</span>
              <strong>{placed.paymentMethod === 'invoice' ? 'Invoice' : 'Bank transfer'}</strong>
            </div>
            <div className="summary-row summary-row--total">
              <span>Total</span>
              <strong>{money(placed.total)}</strong>
            </div>
          </div>
          <div className="row-gap" style={{ justifyContent: 'center' }}>
            <Link to="/shop" className="btn btn--primary">
              Continue shopping
            </Link>
            {user && (
              <Link to="/account?tab=orders" className="btn btn--ghost">
                View your orders
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!loading && cart.items.length === 0) {
    return (
      <div className="container">
        <div className="not-found">
          <span className="eyebrow">Checkout</span>
          <h1 className="h2">Your cart is empty</h1>
          <p className="lede">Add a piece to the cart and checkout will be ready for you.</p>
          <button type="button" className="btn btn--primary" onClick={() => navigate('/shop')}>
            Shop the collection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div>
            <div className="breadcrumbs">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to="/cart">Cart</Link>
              <span>/</span>
              <span>Checkout</span>
            </div>
            <h1>Checkout</h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            Two minutes and you are done. Delivery is complimentary on orders over {money(600)}.
          </p>
        </div>
      </div>

      <form className="checkout" onSubmit={submit} style={{ paddingBottom: 24 }}>
        <div className="checkout__form">
          <section className="checkout-block">
            <div className="checkout-block__head">
              <span className="step-num">1</span>
              <h2 className="h3">Contact</h2>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" className="input" value={form.name} onChange={set('name')} aria-invalid={Boolean(errors.name)} required />
                {errors.name && <span className="field__error">{errors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" type="email" className="input" value={form.email} onChange={set('email')} aria-invalid={Boolean(errors.email)} required />
                {errors.email && <span className="field__error">{errors.email}</span>}
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input id="phone" className="input" value={form.phone} onChange={set('phone')} aria-invalid={Boolean(errors.phone)} required />
                {errors.phone && <span className="field__error">{errors.phone}</span>}
              </div>
            </div>
          </section>

          <section className="checkout-block">
            <div className="checkout-block__head">
              <span className="step-num">2</span>
              <h2 className="h3">Delivery address</h2>
            </div>
            <div className="form-grid">
              <div className="field field--full">
                <label htmlFor="address">Street address</label>
                <input id="address" className="input" value={form.address} onChange={set('address')} aria-invalid={Boolean(errors.address)} required />
                {errors.address && <span className="field__error">{errors.address}</span>}
              </div>
              <div className="field">
                <label htmlFor="city">City</label>
                <input id="city" className="input" value={form.city} onChange={set('city')} aria-invalid={Boolean(errors.city)} required />
                {errors.city && <span className="field__error">{errors.city}</span>}
              </div>
              <div className="field">
                <label htmlFor="postal">Postal code</label>
                <input id="postal" className="input" value={form.postal} onChange={set('postal')} aria-invalid={Boolean(errors.postal)} required />
                {errors.postal && <span className="field__error">{errors.postal}</span>}
              </div>
              <div className="field field--full">
                <label htmlFor="note">Delivery notes (optional)</label>
                <textarea id="note" className="input" style={{ minHeight: 90 }} value={form.note} onChange={set('note')} placeholder="Door code, floor, a good time to arrive…" />
              </div>
            </div>
          </section>

          <section className="checkout-block">
            <div className="checkout-block__head">
              <span className="step-num">3</span>
              <h2 className="h3">Delivery method</h2>
            </div>
            <div className="option-cards">
              {DELIVERY.map((option) => {
                const price = cart.subtotal >= 600 ? 0 : option.price;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`option-card ${delivery === option.id ? 'is-active' : ''}`}
                    onClick={() => setDelivery(option.id)}
                    aria-pressed={delivery === option.id}
                  >
                    <span className="option-card__radio" />
                    <span className="option-card__body">
                      <strong>{option.label}</strong>
                      <span>{option.note}</span>
                    </span>
                    <span className="option-card__price">{price === 0 ? 'Free' : money(price)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="checkout-block">
            <div className="checkout-block__head">
              <span className="step-num">4</span>
              <h2 className="h3">Payment</h2>
            </div>
            <div className="option-cards">
              {PAYMENT.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`option-card ${payment === option.id ? 'is-active' : ''}`}
                  onClick={() => setPayment(option.id)}
                  aria-pressed={payment === option.id}
                >
                  <span className="option-card__radio" />
                  <span className="option-card__body">
                    <strong>{option.label}</strong>
                    <span>{option.note}</span>
                  </span>
                </button>
              ))}
            </div>
            <p className="small muted">
              Online card payment is being added to the studio checkout. For now every order is confirmed by our
              team and invoiced after delivery.
            </p>
          </section>
        </div>

        <aside className="summary-card">
          <h3>Your order</h3>
          <div className="order-mini">
            {cart.items.map((item) => (
              <div className="order-mini__line" key={item.id}>
                <img src={item.image} alt={item.name} />
                <span>
                  {item.name}
                  <br />
                  <span className="small muted">
                    {item.color || 'Standard'} · ×{item.qty}
                  </span>
                </span>
                <strong style={{ fontFamily: 'var(--font-display)' }}>{money(item.price * item.qty)}</strong>
              </div>
            ))}
          </div>

          <div className="promo-input">
            <input
              className="input"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Discount code"
              aria-label="Discount code"
            />
            <button type="button" className="btn btn--ghost btn--sm" onClick={applyCode}>
              Apply
            </button>
          </div>
          {discount && (
            <p className="small" style={{ color: '#43603a' }}>
              {discount.code} applied — {discount.percent}% off
            </p>
          )}

          <div className="summary-lines">
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{money(cart.subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery</span>
              <strong>{shipping === 0 ? 'Free' : money(shipping)}</strong>
            </div>
            {discountValue > 0 && (
              <div className="summary-row">
                <span>Discount</span>
                <strong>−{money(discountValue)}</strong>
              </div>
            )}
          </div>
          <div className="summary-row summary-row--total">
            <span>Total</span>
            <strong>{money(total)}</strong>
          </div>
          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? <span className="spinner" /> : 'Place order'}
          </button>
          <div className="secure-note">
            <Icon.Shield /> Secure checkout · 30-day returns
          </div>
        </aside>
      </form>
    </div>
  );
}
