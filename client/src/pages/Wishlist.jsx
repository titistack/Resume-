import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { money } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function Wishlist() {
  useDocumentTitle('علاقه‌مندی‌ها');
  const { items, toggle, moveToCart } = useWishlist();
  const toast = useToast();

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div>
            <div className="breadcrumbs">
              <Link to="/">خانه</Link>
              <span>/</span>
              <span>علاقه‌مندی‌ها</span>
            </div>
            <h1>علاقه‌مندی‌های شما</h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            قطعاتی که در نظر دارید. تا زمانی که تصمیم بگیرید، همین‌جا می‌مانند.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <Icon.Heart style={{ width: 28, height: 28 }} />
          <h3>هنوز چیزی ذخیره نشده</h3>
          <p className="lede" style={{ maxWidth: '42ch' }}>
            روی قلب هر قطعه بزنید تا زمانی که تصمیم بگیرید همین‌جا بماند.
          </p>
          <Link to="/shop" className="btn btn--primary">
            مشاهده کلکسیون <Icon.ArrowRight />
          </Link>
        </div>
      ) : (
        <div className="grid-products" style={{ paddingBottom: 24 }}>
          {items.map((item) => (
            <article className="product-card" key={item.id}>
              <div className="product-card__media">
                <Link to={`/product/${item.slug}`} aria-label={item.name}>
                  <img src={item.image} alt={item.name} loading="lazy" />
                </Link>
                <button
                  type="button"
                  className="product-card__heart is-saved"
                  aria-label={`حذف ${item.name} از علاقه‌مندی‌ها`}
                  onClick={() => toggle(item.id).catch((error) => toast(error.message))}
                >
                  <Icon.Heart filled />
                </button>
                <div className="product-card__quick" style={{ opacity: 1, transform: 'none' }}>
                  <button
                    type="button"
                    className="btn"
                    disabled={item.stock < 1}
                    onClick={() => moveToCart(item.id).catch((error) => toast(error.message))}
                  >
                    {item.stock < 1 ? 'ناموجود' : 'انتقال به سبد خرید'}
                  </button>
                </div>
              </div>
              <div className="product-card__body">
                <div className="product-card__row">
                  <Link to={`/product/${item.slug}`} className="product-card__name">
                    {item.name}
                  </Link>
                  <span className="product-card__price">
                    {money(item.price)}
                    {item.comparePrice && <s>{money(item.comparePrice)}</s>}
                  </span>
                </div>
                <p className="product-card__desc">{item.shortDescription}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
