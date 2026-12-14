import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { faNum, money, shortDate } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { useToast } from '../context/ToastContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import SectionHead from '../components/SectionHead.jsx';
import { Icon } from '../components/icons.jsx';

export default function Home() {
  useDocumentTitle('');
  const toast = useToast();
  const railRef = useRef(null);
  const heroRef = useRef(null);
  const heroVideoRef = useRef(null);
  const heroCopyRef = useRef(null);
  const [cinematic, setCinematic] = useState(true);
  const [categories, setCategories] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    Promise.all([api('/categories'), api('/products?collection=bestsellers&limit=8'), api('/posts')])
      .then(([categoryData, productData, postData]) => {
        setCategories(categoryData.categories);
        setBestsellers(productData.products);
        setPosts(postData.posts.slice(0, 3));
      })
      .catch(() => toast('بارگذاری مجموعه در این لحظه ممکن نشد.'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    const section = heroRef.current;
    const video = heroVideoRef.current;
    const copy = heroCopyRef.current;
    if (!section || !video) return undefined;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCinematic(false);
      video.pause();
      return undefined;
    }

    let duration = 0;
    let ready = false;
    let target = 0;
    let current = 0;
    let raf = 0;

    const seek = () => {
      if (!ready || video.seeking) return;
      if (Math.abs(video.currentTime - current) > 0.02) video.currentTime = current;
    };

    const step = () => {
      raf = 0;
      if (Math.abs(target - current) < 0.004) current = target;
      else current += (target - current) * 0.28;
      seek();
      if (Math.abs(target - current) > 0.002) raf = requestAnimationFrame(step);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    /* A seek still in flight when the easing settles would otherwise be dropped,
       parking the film short of the scroll position. */
    const onSeeked = () => {
      if (Math.abs(video.currentTime - target) > 0.04) {
        current = video.currentTime;
        schedule();
      }
    };

    const measure = () => {
      const travel = section.offsetHeight - window.innerHeight;
      const top = section.getBoundingClientRect().top;
      const progress = travel > 0 ? Math.min(1, Math.max(0, -top / travel)) : 0;
      /* The film runs the full length of the sticky section, so scrolling never
         outruns it and leaves a stretch that does nothing. */
      target = duration ? Math.min(duration, progress * duration) : 0;
      if (copy) {
        const fade = Math.min(1, progress / 0.26);
        copy.style.opacity = String(1 - fade);
        copy.style.transform = `translate3d(0, ${(fade * -16).toFixed(2)}px, 0)`;
        copy.style.pointerEvents = fade > 0.6 ? 'none' : '';
      }
      schedule();
    };

    const onMetadata = () => {
      duration = Number.isFinite(video.duration) ? video.duration : 0;
      if (!duration) return;
      ready = true;
      video.pause();
      video.currentTime = 0;
      current = 0;
      measure();
    };

    if (video.readyState >= 1) onMetadata();
    else video.addEventListener('loadedmetadata', onMetadata);

    video.addEventListener('seeked', onSeeked);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    measure();

    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      video.removeEventListener('loadedmetadata', onMetadata);
      video.removeEventListener('seeked', onSeeked);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const scrollRail = (step) => {
    const node = railRef.current;
    if (!node) return;
    /* The rail runs along the right-to-left inline axis, so moving forward
       means a negative scroll offset. */
    node.scrollBy({ left: step * -node.clientWidth * 0.8, behavior: 'smooth' });
  };

  const subscribe = async (event) => {
    event.preventDefault();
    setSubscribing(true);
    try {
      const data = await api('/newsletter', { method: 'POST', body: { email } });
      toast(data.message || 'نام شما در فهرست ثبت شد.', 'success');
      setEmail('');
    } catch (error) {
      toast(error.message);
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <>
      {/* ---------------- hero ---------------- */}
      <section className={`hero hero--cinema${cinematic ? '' : ' hero--static'}`} ref={heroRef}>
        <div className="hero__sticky">
          <video
            ref={heroVideoRef}
            className="hero__film"
            muted
            playsInline
            preload="auto"
            poster="/images/showroom-poster.jpg"
            aria-label="سفری تصویری از خیابان تا شوروم مبلمان AURA"
          >
            <source src="/images/showroom.mp4" type="video/mp4" />
          </video>
          <div className="hero__scrim" aria-hidden="true" />
          <div className="container--wide hero__inner hero__inner--cinema">
            <div className="hero__copy" ref={heroCopyRef}>
              <span className="eyebrow">مجموعهٔ بهار ۱۴۰۵</span>
              <h1 className="display">
                فضای داخلی مدرن
                <br />
                با فرم‌های نرم
              </h1>
              <p className="lede">
                مبلمان و اشیایی که برای زندگی واقعی شما انتخاب شده‌اند — نشیمن‌های عمیق، متریال اصیل و خطوطی
                آرام که فضا را کامل می‌کنند.
              </p>
              <div className="hero__actions">
                <Link to="/shop" className="btn btn--primary">
                  مشاهدهٔ مجموعه <Icon.ArrowLeft />
                </Link>
                <Link to="/about" className="btn btn--ghost">
                  آشنایی با استودیو
                </Link>
              </div>
              <div className="hero__stats">
                <div className="hero__stat">
                  <strong>{faNum(categories.reduce((sum, item) => sum + item.productCount, 0) || 12)}</strong>
                  <span>قطعهٔ منتخب</span>
                </div>
                <div className="hero__stat">
                  <strong>{faNum(categories.length || 4)}</strong>
                  <span>مجموعه</span>
                </div>
                <div className="hero__stat">
                  <strong>۲ سال</strong>
                  <span>ضمانت بدنه</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- categories ---------------- */}
      <section className="section section--tight">
        <div className="container">
          <SectionHead
            eyebrow="دسته‌بندی‌ها"
            title="دسته‌بندی‌های منتخب"
            description="چهار خانواده با یک زبان مشترک — سایه‌های گرد، پارچه‌های لمس‌پذیر و رنگ‌های گرم و کم‌تضاد."
            action={
              <Link to="/shop" className="link-arrow">
                همهٔ محصولات <Icon.ArrowLeft />
              </Link>
            }
          />
          <div className="categories">
            {loading
              ? [0, 1, 2, 3].map((key) => <div key={key} className="skeleton" style={{ aspectRatio: '3 / 3.9' }} />)
              : categories.map((category) => (
                  <Link key={category.slug} to={`/shop?category=${category.slug}`} className="category-card">
                    <img src={category.image} alt={category.name} loading="lazy" />
                    <span className="category-card__veil" />
                    <span className="category-card__label">
                      <span>
                        <strong>{category.name}</strong>
                        <br />
                        <span>{category.subtitle}</span>
                      </span>
                      <span className="category-card__arrow">
                        <Icon.ArrowUpRight />
                      </span>
                    </span>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* ---------------- bestsellers ---------------- */}
      <section className="section section--tight">
        <div className="container">
          <SectionHead
            eyebrow="محبوب‌ترین‌ها"
            title="پرفروش‌ترین‌ها"
            description="قطعه‌هایی که مشتریان برایشان بازمی‌گردند — در دسته‌های کوچک دوخته و با دست پرداخت می‌شوند."
            action={
              <div className="rail-actions">
                <button
                  type="button"
                  className="rail-btn"
                  aria-label="رفتن به قطعه‌های قبلی"
                  onClick={() => scrollRail(-1)}
                >
                  <Icon.ChevronRight />
                </button>
                <button
                  type="button"
                  className="rail-btn"
                  aria-label="رفتن به قطعه‌های بعدی"
                  onClick={() => scrollRail(1)}
                >
                  <Icon.ChevronLeft />
                </button>
              </div>
            }
          />
          <div className="rail-wrap">
            <div className="rail" ref={railRef}>
              {loading
                ? [0, 1, 2, 3].map((key) => (
                    <div key={key} className="skeleton" style={{ aspectRatio: '4 / 5.6' }} />
                  ))
                : bestsellers.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </div>
          <div className="mt-40" style={{ display: 'flex', justifyContent: 'center' }}>
            <Link to="/shop?collection=bestsellers" className="btn btn--ghost">
              همهٔ پرفروش‌ها <Icon.ArrowLeft />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- editorial ---------------- */}
      <section className="section section--tight">
        <div className="container editorial">
          <div className="editorial__media">
            <img
              src="/images/lifestyle/japandi.jpg"
              alt="فضای داخلی مینیمال با چوب‌های گرم و منسوجات نرم"
              loading="lazy"
            />
            <div className="editorial__caption">
              <p>
                <strong>رویکرد AURA</strong>
                قطعه‌های کمتر، اما بهتر — انتخاب‌شده برای کهنه‌شدنِ آرام.
              </p>
              <Link to="/about" className="rail-btn" aria-label="دربارهٔ رویکرد ما">
                <Icon.ArrowUpRight />
              </Link>
            </div>
          </div>
          <div className="editorial__copy">
            <span className="eyebrow">طراحی در استودیو</span>
            <h2 className="h2">ساخته‌شده برای زندگی</h2>
            <p className="lede">
              هر قطعهٔ AURA با طرحی از یک فضا شروع می‌شود، نه از یک محصول. با گروهی کوچک از کارگاه‌ها در
              پرتغال، دانمارک و لیتوانی کار می‌کنیم و مجموعه‌هایمان را کوتاه نگه می‌داریم تا هر طراحی فرصت
              کامل‌شدن داشته باشد.
            </p>
            <div className="editorial__list">
              <div className="editorial__item">
                <span className="editorial__num">۰۱</span>
                <div>
                  <strong>متریال اصیل</strong>
                  <p>بوکله، کتان شسته، بلوط توپر و سفال — هیچ چیز ادای چیز دیگری را درنمی‌آورد.</p>
                </div>
              </div>
              <div className="editorial__item">
                <span className="editorial__num">۰۲</span>
                <div>
                  <strong>فرم‌های نرم و سخاوتمند</strong>
                  <p>لبه‌های گرد و نشیمن‌های عمیق؛ چون آسایش پیش از هر چیز یک فرم است.</p>
                </div>
              </div>
              <div className="editorial__item">
                <span className="editorial__num">۰۳</span>
                <div>
                  <strong>قابل تعمیر، برای سال‌ها</strong>
                  <p>رویه‌های جداشدنی، پایه‌های قابل تعویض و دو سال ضمانت بدنه برای همهٔ محصولات.</p>
                </div>
              </div>
            </div>
            <Link to="/journal" className="link-arrow" style={{ marginTop: 8 }}>
              خواندن ژورنال <Icon.ArrowLeft />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- promo ---------------- */}
      <section className="section section--tight">
        <div className="container">
          <div className="promo">
            <div className="promo__copy">
              <span className="eyebrow">انتخاب نرم</span>
              <h2 className="display">راهی نرم‌تر برای چیدن خانه</h2>
              <p className="lede">
                محبوب‌ترین نشیمن‌ها، کوسن‌ها و روشنایی‌ها — در یک انتخاب آرام برای این فصل.
              </p>
              <span className="promo__price">
                از <strong>{money(65)}</strong>
                <span className="badge badge--ink">تا ۳۰٪ تخفیف</span>
              </span>
              <Link to="/shop?sort=price-asc" className="btn btn--primary">
                مشاهدهٔ انتخاب <Icon.ArrowLeft />
              </Link>
            </div>
            <div className="promo__media">
              <img
                src="/images/banner-pink.jpg"
                alt="صندلی راحتی صورتی از مجموعهٔ انتخاب نرم"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- journal ---------------- */}
      <section className="section section--tight">
        <div className="container">
          <SectionHead
            eyebrow="ژورنال"
            title="یادداشت‌هایی برای خوب زیستن"
            description="ایده‌ها، راهنماها و مشاهده‌های آرام از استودیو."
            action={
              <Link to="/journal" className="link-arrow">
                همهٔ مقاله‌ها <Icon.ArrowLeft />
              </Link>
            }
          />
          <div className="journal-grid">
            {posts.map((post) => (
              <Link key={post.slug} to={`/journal/${post.slug}`} className="journal-card">
                <div className="journal-card__media">
                  <img src={post.image} alt={post.title} loading="lazy" />
                </div>
                <div className="journal-card__meta">
                  <span>{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{shortDate(post.publishedAt)}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- newsletter ---------------- */}
      <section className="section section--tight">
        <div className="container">
          <div className="newsletter">
            <div>
              <span className="eyebrow" style={{ color: 'rgba(255,255,255,.55)' }}>
                خبرنامه
              </span>
              <h2>ماهی یک نامهٔ سنجیده</h2>
              <p>قطعه‌های تازه، یادداشت‌های استودیو و نگاهی اول به هر مجموعه. بدون هیاهو.</p>
            </div>
            <form onSubmit={subscribe}>
              <input
                className="input"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="نشانی ایمیل شما"
                aria-label="نشانی ایمیل"
              />
              <button type="submit" className="btn" disabled={subscribing}>
                {subscribing ? <span className="spinner spinner--ink" /> : 'عضویت'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
