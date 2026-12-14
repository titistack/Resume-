import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money, stockLabel } from '../lib/format.js';
import { Icon } from './icons.jsx';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const { ids, toggle } = useWishlist();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const saved = ids.has(product.id);
  const availability = stockLabel(product.stock);
  const colors = product.colors || [];

  const quickAdd = async (event) => {
    event.preventDefault();
    if (product.stock < 1) return;
    setBusy(true);
    try {
      await add(product.id, { qty: 1, color: colors[0]?.name || '' });
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={`/product/${product.slug}`} aria-label={product.name}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {product.badge && <span className="badge product-card__badge">{product.badge}</span>}
        <button
          type="button"
          className={`product-card__heart ${saved ? 'is-saved' : ''}`}
          aria-label={
            saved
              ? `حذف ${product.name} از علاقه‌مندی‌ها`
              : `افزودن ${product.name} به علاقه‌مندی‌ها`
          }
          aria-pressed={saved}
          onClick={() => toggle(product.id).catch((error) => toast(error.message))}
        >
          <Icon.Heart filled={saved} />
        </button>
        <div className="product-card__quick">
          <button type="button" className="btn" onClick={quickAdd} disabled={busy || product.stock < 1}>
            {product.stock < 1 ? 'ناموجود' : busy ? <span className="spinner spinner--ink" /> : 'افزودن سریع'}
          </button>
          <Link to={`/product/${product.slug}`} className="btn" aria-label={`مشاهدهٔ ${product.name}`}>
            <Icon.ArrowUpRight />
          </Link>
        </div>
      </div>

      <div className="product-card__body">
        <div className="product-card__row">
          <Link to={`/product/${product.slug}`} className="product-card__name">
            {product.name}
          </Link>
          <span className="product-card__price">
            {money(product.price)}
            {product.comparePrice && <s>{money(product.comparePrice)}</s>}
          </span>
        </div>
        <p className="product-card__desc">{product.shortDescription}</p>
        <div className="product-card__meta">
          <span className="swatches">
            {colors.slice(0, 4).map((color) => (
              <span
                key={color.name}
                className="swatch"
                style={{ background: color.hex }}
                title={color.name}
                aria-label={color.name}
              />
            ))}
            {colors.length > 4 && <span className="small muted">+{colors.length - 4}</span>}
          </span>
          <span className={`availability ${availability.className}`}>
            <span className="availability__dot" />
            {availability.text}
          </span>
        </div>
      </div>
    </article>
  );
}
