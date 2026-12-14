import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { money, shortDate, stockLabel } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import StarRating from '../components/StarRating.jsx';
import Accordion from '../components/Accordion.jsx';
import SectionHead from '../components/SectionHead.jsx';
import { Icon } from '../components/icons.jsx';

export default function Product() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { add } = useCart();
  const { ids, toggle } = useWishlist();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [color, setColor] = useState('');
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBody, setReviewBody] = useState('');
  const [reviewBusy, setReviewBusy] = useState(false);

  useDocumentTitle(data?.product?.name || 'فروشگاه');

  const load = () =>
    api(`/products/${slug}`)
      .then((payload) => {
        setData(payload);
        setColor(payload.product.colors?.[0]?.name || '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    setQty(1);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading) {
    return (
      <div className="container" style={{ paddingBlock: 48 }}>
        <div className="pdp">
          <div className="skeleton" style={{ aspectRatio: '1 / 1.08', borderRadius: 22 }} />
          <div className="stack-16">
            <div className="skeleton" style={{ height: 34, width: '70%' }} />
            <div className="skeleton" style={{ height: 18, width: '40%' }} />
            <div className="skeleton" style={{ height: 90 }} />
            <div className="skeleton" style={{ height: 48, width: 200 }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container">
        <div className="not-found">
          <span className="eyebrow">یافت نشد</span>
          <h1 className="h2">{error || 'این محصول را پیدا نکردیم'}</h1>
          <Link to="/shop" className="btn btn--primary">
            بازگشت به کلکسیون
          </Link>
        </div>
      </div>
    );
  }

  const { product, reviews, related } = data;
  const availability = stockLabel(product.stock);
  const saved = ids.has(product.id);
  const save = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0;
  const images = product.images?.length ? product.images : [product.image];

  const addToCart = async (goToCheckout = false) => {
    if (product.stock < 1) return;
    setBusy(true);
    try {
      await add(product.id, { qty, color });
      if (goToCheckout) navigate('/checkout');
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    setReviewBusy(true);
    try {
      await api(`/products/${product.slug}/reviews`, {
        method: 'POST',
        body: { rating: reviewRating, body: reviewBody },
      });
      setReviewBody('');
      await load();
      toast('از نظر شما سپاسگزاریم.', 'success');
    } catch (err) {
      toast(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="container">
      <div className="breadcrumbs" style={{ paddingTop: 22 }}>
        <Link to="/">خانه</Link>
        <span>/</span>
        <Link to="/shop">فروشگاه</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category}`}>{product.categoryName}</Link>
        <span>/</span>
        <span>{product.name}</span>
      </div>

      <div className="pdp">
        <div className="pdp__gallery">
          <div className="pdp__thumbs">
            {images.map((image, index) => (
              <button
                key={image + index}
                type="button"
                className={`pdp__thumb ${activeImage === index ? 'is-active' : ''}`}
                onClick={() => setActiveImage(index)}
                aria-label={`مشاهده تصویر ${index + 1} از ${product.name}`}
              >
                <img src={image} alt="" />
              </button>
            ))}
          </div>
          <div className="pdp__main">
            <img key={images[activeImage]} src={images[activeImage]} alt={product.name} />
            {product.badge && <span className="badge badge--ink pdp__badge">{product.badge}</span>}
          </div>
        </div>

        <div className="pdp__info">
          <div className="stack-12">
            <span className="eyebrow">{product.categoryName}</span>
            <h1 className="pdp__title">{product.name}</h1>
            <div className="row-gap">
              <StarRating value={product.rating} count={product.reviewCount} />
              <span className="muted small">·</span>
              <span className={`availability ${availability.className}`}>
                <span className="availability__dot" />
                {availability.text}
              </span>
            </div>
            <div className="pdp__price">
              {money(product.price)}
              {product.comparePrice && <s>{money(product.comparePrice)}</s>}
              {save > 0 && <span className="save">{save}٪ تخفیف</span>}
            </div>
          </div>

          <p className="pdp__desc">{product.description}</p>

          {product.colors?.length > 0 && (
            <div className="pdp__block">
              <div className="pdp__block-label">
                <span>رنگ</span>
                <strong>{color}</strong>
              </div>
              <div className="option-swatches">
                {product.colors.map((option) => (
                  <button
                    key={option.name}
                    type="button"
                    className={`option-swatch ${color === option.name ? 'is-active' : ''}`}
                    onClick={() => setColor(option.name)}
                    aria-pressed={color === option.name}
                  >
                    <i style={{ background: option.hex }} />
                    {option.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pdp__block">
            <div className="pdp__block-label">
              <span>تعداد</span>
            </div>
            <div className="row-gap">
              <div className="qty">
                <button type="button" aria-label="کاهش تعداد" onClick={() => setQty((value) => Math.max(1, value - 1))}>
                  <Icon.Minus />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="افزایش تعداد"
                  onClick={() => setQty((value) => Math.min(product.stock || 1, value + 1))}
                >
                  <Icon.Plus />
                </button>
              </div>
              <span className="small muted">ارسال در 5 تا 7 روز کاری</span>
            </div>
          </div>

          <div className="pdp__buy">
            <button type="button" className="btn btn--primary" onClick={() => addToCart(false)} disabled={busy || product.stock < 1}>
              {product.stock < 1 ? 'ناموجود' : busy ? <span className="spinner" /> : <>افزودن به سبد خرید · {money(product.price * qty)}</>}
            </button>
            <button
              type="button"
              className={`icon-btn ${saved ? 'is-saved' : ''}`}
              aria-label={saved ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              aria-pressed={saved}
              onClick={() => toggle(product.id).catch((err) => toast(err.message))}
            >
              <Icon.Heart filled={saved} />
            </button>
          </div>
          {product.stock > 0 && (
            <button type="button" className="btn btn--ghost btn--block" onClick={() => addToCart(true)} disabled={busy}>
              خرید فوری
            </button>
          )}

          <div className="pdp__meta">
            <div className="pdp__meta-row">
              <Icon.Truck /> ارسال رایگان برای سفارش‌های بالای {money(600)} · 5 تا 7 روز کاری
            </div>
            <div className="pdp__meta-row">
              <Icon.Shield /> دو سال ضمانت اسکلت، ده سال پشتیبانی سازه‌ای
            </div>
            <div className="pdp__meta-row">
              <Icon.Refresh /> بازگشت کالا تا 30 روز از تاریخ تحویل
            </div>
          </div>

          <div>
            <Accordion title="ابعاد و متریال" defaultOpen>
              <div className="stack-12">
                <p>{product.dimensions}</p>
                <p>{product.materials}</p>
              </div>
            </Accordion>
            <Accordion title="مشخصات">
              <dl className="spec-list">
                {(product.specs || []).map((spec) => (
                  <div key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </Accordion>
            <Accordion title="ارسال و بازگشت">
              <p>
                ارسال استاندارد برای سفارش‌های بالای {money(600)} رایگان است و در غیر این صورت {money(24)}. ارسال
                سریع و ارسال ویژه با نصب نیز در مرحله تکمیل سفارش در دسترس است. هر قطعه با دست بسته‌بندی می‌شود و تا
                30 روز قابل بازگشت است.
              </p>
            </Accordion>
            <Accordion title="نگهداری">
              <p>
                رویه‌ها را با برس نرم و به‌آرامی جاروبرقی بکشید. هر ماه کوسن‌ها را جابه‌جا کنید و قطعات را از نور
                مستقیم آفتاب دور نگه دارید. روکش‌ها برای خشک‌شویی تخصصی قابل جدا شدن هستند.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      <section className="section section--tight">
        <SectionHead
          eyebrow="نظرات"
          title={reviews.length ? `${reviews.length} نظر` : 'اولین نظر را شما بنویسید'}
          description={product.rating ? `امتیاز ${Number(product.rating).toFixed(1)} از 5 از نگاه مشتریان ما.` : undefined}
        />
        <div className="reviews">
          {reviews.map((review) => (
            <article className="review" key={review.id}>
              <div className="review__head">
                <span className="review__author">{review.author}</span>
                <span className="review__date">{shortDate(review.createdAt)}</span>
              </div>
              <StarRating value={review.rating} compact />
              <p>{review.body}</p>
            </article>
          ))}
        </div>

        {user ? (
          <form className="card" style={{ padding: 22, marginTop: 24, display: 'grid', gap: 14, maxWidth: 620 }} onSubmit={submitReview}>
            <h3 className="h3">نظر خود را بنویسید</h3>
            <div className="row-gap">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`icon-btn ${star <= reviewRating ? 'is-saved' : ''}`}
                  style={{ width: 34, height: 34, border: '1px solid var(--line)' }}
                  aria-label={`امتیاز ${star} از 5`}
                  onClick={() => setReviewRating(star)}
                >
                  <Icon.Star filled={star <= reviewRating} />
                </button>
              ))}
            </div>
            <textarea
              className="input"
              value={reviewBody}
              onChange={(event) => setReviewBody(event.target.value)}
              placeholder="این قطعه در فضای شما چطور جا افتاد؟"
              required
              minLength={4}
            />
            <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={reviewBusy}>
              {reviewBusy ? <span className="spinner" /> : 'ثبت نظر'}
            </button>
          </form>
        ) : (
          <p className="small muted" style={{ marginTop: 18 }}>
            <Link to="/login" style={{ textDecoration: 'underline' }}>
              وارد شوید
            </Link>{' '}
            تا نظر خود را بنویسید.
          </p>
        )}
      </section>

      {related.length > 0 && (
        <section className="section section--tight">
          <SectionHead
            eyebrow="شاید بپسندید"
            title="قطعاتی که کنار هم زیبا می‌شوند"
            action={
              <Link to="/shop" className="link-arrow">
                مشاهده همه <Icon.ArrowRight />
              </Link>
            }
          />
          <div className="grid-products">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
