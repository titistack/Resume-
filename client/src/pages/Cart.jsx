import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function Cart() {
  useDocumentTitle('سبد خرید');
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
              <Link to="/">خانه</Link>
              <span>/</span>
              <span>سبد خرید</span>
            </div>
            <h1>سبد خرید شما</h1>
          </div>
          <span className="lede" style={{ maxWidth: '32ch' }}>
            {cart.count > 0
              ? `${cart.count} قلم کالا برای ۳۰ دقیقه آینده رزرو ${cart.count === 1 ? 'شده است' : 'شده‌اند'}.`
              : 'هنوز چیزی اینجا نیست؛ مجموعه نقطه شروع خوبی است.'}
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
          <h3>سبد خرید شما خالی است</h3>
          <p className="lede" style={{ maxWidth: '42ch' }}>
            با یک صندلی، یک مبل یا حتی یک کوسن شروع کنید؛ همه چیز طوری طراحی شده که با هم هماهنگ باشد.
          </p>
          <Link to="/shop" className="btn btn--primary">
            مشاهده مجموعه <Icon.ArrowRight />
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
                    <span className="small muted">{item.color || 'رنگ‌بندی استاندارد'}</span>
                    <span className={`availability ${item.stock > 0 ? '' : 'availability--out'}`} style={{ marginTop: 4 }}>
                      <span className="availability__dot" />
                      {item.stock > 0 ? 'موجود' : 'ناموجود'}
                    </span>
                    <div className="cart-row__tools">
                      <div className="qty">
                        <button
                          type="button"
                          aria-label={`کاهش تعداد ${item.name}`}
                          onClick={() => setQty(item.id, item.qty - 1)}
                        >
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
                      <button type="button" className="text-btn" onClick={() => remove(item.id)}>
                        حذف
                      </button>
                    </div>
                  </div>
                  <div className="cart-row__price" style={{ textAlign: 'right' }}>
                    <div className="product-card__price" style={{ justifyContent: 'flex-end' }}>
                      {money(item.price * item.qty)}
                    </div>
                    {item.qty > 1 && (
                      <span className="small muted">هر عدد {money(item.price)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="row-between" style={{ marginTop: 20 }}>
              <Link to="/shop" className="link-arrow">
                <Icon.ChevronLeft /> ادامه خرید
              </Link>
              <button type="button" className="text-btn" onClick={() => clear().catch((error) => toast(error.message))}>
                خالی کردن سبد
              </button>
            </div>
          </div>

          <aside className="summary-card">
            <h3>خلاصه سفارش</h3>
            <div className="summary-lines">
              <div className="summary-row">
                <span>جمع کالاها</span>
                <strong>{money(cart.subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>هزینه ارسال</span>
                <strong>{cart.shipping === 0 ? 'رایگان' : money(cart.shipping)}</strong>
              </div>
              {remaining > 0 && (
                <p className="small muted">
                  {money(remaining)} دیگر اضافه کنید تا ارسال رایگان شود.
                </p>
              )}
            </div>
            <div className="summary-row summary-row--total">
              <span>مبلغ نهایی</span>
              <strong>{money(cart.total)}</strong>
            </div>
            <button type="button" className="btn btn--primary btn--block" onClick={() => navigate('/checkout')}>
              تکمیل سفارش <Icon.ArrowRight />
            </button>
            <div className="secure-note">
              <Icon.Shield /> پرداخت امن · امکان بازگشت تا ۳۰ روز
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
