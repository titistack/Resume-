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

  useDocumentTitle(data?.product?.name || 'Shop');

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
          <span className="eyebrow">Not found</span>
          <h1 className="h2">{error || 'We could not find that piece'}</h1>
          <Link to="/shop" className="btn btn--primary">
            Back to the collection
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
      toast('Thank you for your review.', 'success');
    } catch (err) {
      toast(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  return (
    <div className="container">
      <div className="breadcrumbs" style={{ paddingTop: 22 }}>
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop">Shop</Link>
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
                aria-label={`View image ${index + 1} of ${product.name}`}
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
              {save > 0 && <span className="save">Save {save}%</span>}
            </div>
          </div>

          <p className="pdp__desc">{product.description}</p>

          {product.colors?.length > 0 && (
            <div className="pdp__block">
              <div className="pdp__block-label">
                <span>Colour</span>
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
              <span>Quantity</span>
            </div>
            <div className="row-gap">
              <div className="qty">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQty((value) => Math.max(1, value - 1))}>
                  <Icon.Minus />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((value) => Math.min(product.stock || 1, value + 1))}
                >
                  <Icon.Plus />
                </button>
              </div>
              <span className="small muted">Ships in 5–7 working days</span>
            </div>
          </div>

          <div className="pdp__buy">
            <button type="button" className="btn btn--primary" onClick={() => addToCart(false)} disabled={busy || product.stock < 1}>
              {product.stock < 1 ? 'Sold out' : busy ? <span className="spinner" /> : <>Add to cart · {money(product.price * qty)}</>}
            </button>
            <button
              type="button"
              className={`icon-btn ${saved ? 'is-saved' : ''}`}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={saved}
              onClick={() => toggle(product.id).catch((err) => toast(err.message))}
            >
              <Icon.Heart filled={saved} />
            </button>
          </div>
          {product.stock > 0 && (
            <button type="button" className="btn btn--ghost btn--block" onClick={() => addToCart(true)} disabled={busy}>
              Buy it now
            </button>
          )}

          <div className="pdp__meta">
            <div className="pdp__meta-row">
              <Icon.Truck /> Free delivery on orders over {money(600)} · 5–7 working days
            </div>
            <div className="pdp__meta-row">
              <Icon.Shield /> Two-year frame warranty, ten-year structural support
            </div>
            <div className="pdp__meta-row">
              <Icon.Refresh /> 30-day returns from the day of delivery
            </div>
          </div>

          <div>
            <Accordion title="Dimensions & materials" defaultOpen>
              <div className="stack-12">
                <p>{product.dimensions}</p>
                <p>{product.materials}</p>
              </div>
            </Accordion>
            <Accordion title="Specifications">
              <dl className="spec-list">
                {(product.specs || []).map((spec) => (
                  <div key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </Accordion>
            <Accordion title="Delivery & returns">
              <p>
                Standard delivery is complimentary on orders over {money(600)}, otherwise {money(24)}. Express and
                white-glove delivery are available at checkout. Every piece is packed by hand and can be returned
                within 30 days.
              </p>
            </Accordion>
            <Accordion title="Care">
              <p>
                Vacuum upholstery gently with a soft brush. Rotate cushions monthly and keep pieces out of direct
                sunlight. Covers can be removed for professional dry cleaning.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      <section className="section section--tight">
        <SectionHead
          eyebrow="Reviews"
          title={reviews.length ? `${reviews.length} review${reviews.length === 1 ? '' : 's'}` : 'Be the first to review'}
          description={product.rating ? `Rated ${Number(product.rating).toFixed(1)} out of 5 by our clients.` : undefined}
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
            <h3 className="h3">Write a review</h3>
            <div className="row-gap">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`icon-btn ${star <= reviewRating ? 'is-saved' : ''}`}
                  style={{ width: 34, height: 34, border: '1px solid var(--line)' }}
                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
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
              placeholder="How does it live in your space?"
              required
              minLength={4}
            />
            <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={reviewBusy}>
              {reviewBusy ? <span className="spinner" /> : 'Submit review'}
            </button>
          </form>
        ) : (
          <p className="small muted" style={{ marginTop: 18 }}>
            <Link to="/login" style={{ textDecoration: 'underline' }}>
              Sign in
            </Link>{' '}
            to write a review.
          </p>
        )}
      </section>

      {related.length > 0 && (
        <section className="section section--tight">
          <SectionHead
            eyebrow="You may also like"
            title="Pieces that sit well together"
            action={
              <Link to="/shop" className="link-arrow">
                Shop all <Icon.ArrowRight />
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
