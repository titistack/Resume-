import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { money, shortDate } from '../lib/format.js';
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
      .catch(() => toast('Could not load the collection right now.'))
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
      else current += (target - current) * 0.24;
      seek();
      if (current !== target) raf = requestAnimationFrame(step);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const measure = () => {
      const travel = section.offsetHeight - window.innerHeight;
      const top = section.getBoundingClientRect().top;
      const progress = travel > 0 ? Math.min(1, Math.max(0, -top / travel)) : 0;
      target = duration ? Math.min(duration, Math.min(1, progress / 0.82) * duration) : 0;
      if (copy) {
        const fade = Math.min(1, progress / 0.22);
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

    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    measure();

    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      video.removeEventListener('loadedmetadata', onMetadata);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const scrollRail = (direction) => {
    const node = railRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * (node.clientWidth * 0.8), behavior: 'smooth' });
  };

  const subscribe = async (event) => {
    event.preventDefault();
    setSubscribing(true);
    try {
      const data = await api('/newsletter', { method: 'POST', body: { email } });
      toast(data.message || 'You are on the list.', 'success');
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
            aria-label="A camera journey from the street into the AURA furniture showroom"
          >
            <source src="/images/showroom.mp4" type="video/mp4" />
          </video>
          <div className="hero__scrim" aria-hidden="true" />
          <div className="container--wide hero__inner hero__inner--cinema">
            <div className="hero__copy" ref={heroCopyRef}>
              <span className="eyebrow">Spring 2026 collection</span>
              <h1 className="display">
                Modern interiors
                <br />
                in soft forms
              </h1>
              <p className="lede">
                Furniture and objects chosen for the way you actually live — deep seats, honest materials and
                quiet lines that make a room feel finished.
              </p>
              <div className="hero__actions">
                <Link to="/shop" className="btn btn--primary">
                  Shop the collection <Icon.ArrowRight />
                </Link>
                <Link to="/about" className="btn btn--ghost">
                  Explore the studio
                </Link>
              </div>
              <div className="hero__stats">
                <div className="hero__stat">
                  <strong>{categories.reduce((sum, item) => sum + item.productCount, 0) || 12}</strong>
                  <span>Curated pieces</span>
                </div>
                <div className="hero__stat">
                  <strong>{categories.length || 4}</strong>
                  <span>Collections</span>
                </div>
                <div className="hero__stat">
                  <strong>2 yrs</strong>
                  <span>Frame warranty</span>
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
            eyebrow="Categories"
            title="Featured categories"
            description="Four families that share one language — rounded silhouettes, tactile fabrics and warm, low-contrast colour."
            action={
              <Link to="/shop" className="link-arrow">
                View all pieces <Icon.ArrowRight />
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
            eyebrow="Most loved"
            title="Our bestsellers"
            description="The pieces our clients come back for — upholstered in small batches and finished by hand."
            action={
              <div className="rail-actions">
                <button type="button" className="rail-btn" aria-label="Scroll bestsellers left" onClick={() => scrollRail(-1)}>
                  <Icon.ChevronLeft />
                </button>
                <button type="button" className="rail-btn" aria-label="Scroll bestsellers right" onClick={() => scrollRail(1)}>
                  <Icon.ChevronRight />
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
              See all bestsellers <Icon.ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- editorial ---------------- */}
      <section className="section section--tight">
        <div className="container editorial">
          <div className="editorial__media">
            <img src="/images/lifestyle/japandi.jpg" alt="A minimal interior with warm woods and soft textiles" loading="lazy" />
            <div className="editorial__caption">
              <p>
                <strong>The AURA approach</strong>
                Fewer, better pieces — chosen to age slowly.
              </p>
              <Link to="/about" className="rail-btn" aria-label="Read about our approach">
                <Icon.ArrowUpRight />
              </Link>
            </div>
          </div>
          <div className="editorial__copy">
            <span className="eyebrow">Designed in-house</span>
            <h2 className="h2">Designed to be lived with</h2>
            <p className="lede">
              Every AURA piece starts as a drawing of a room, not a product. We work with a small group of
              workshops across Portugal, Denmark and Lithuania, and we keep our collections short so each
              design can be refined properly.
            </p>
            <div className="editorial__list">
              <div className="editorial__item">
                <span className="editorial__num">01</span>
                <div>
                  <strong>Honest materials</strong>
                  <p>Bouclé, washed linen, solid oak and stoneware — nothing that pretends to be something else.</p>
                </div>
              </div>
              <div className="editorial__item">
                <span className="editorial__num">02</span>
                <div>
                  <strong>Soft, generous forms</strong>
                  <p>Rounded edges and deeper seats, because comfort is a shape before it is a feeling.</p>
                </div>
              </div>
              <div className="editorial__item">
                <span className="editorial__num">03</span>
                <div>
                  <strong>Made to be repaired</strong>
                  <p>Removable covers, replaceable legs and a two-year frame warranty on everything we make.</p>
                </div>
              </div>
            </div>
            <Link to="/journal" className="link-arrow" style={{ marginTop: 8 }}>
              Read the journal <Icon.ArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- promo ---------------- */}
      <section className="section section--tight">
        <div className="container">
          <div className="promo">
            <div className="promo__copy">
              <span className="eyebrow">The soft edit</span>
              <h2 className="display">A softer way to furnish</h2>
              <p className="lede">
                Our most-loved seating, cushions and lighting — bundled into one calm edit for the season.
              </p>
              <span className="promo__price">
                From <strong>{money(65)}</strong>
                <span className="badge badge--ink">Up to 30% off</span>
              </span>
              <Link to="/shop?sort=price-asc" className="btn btn--primary">
                Shop the edit <Icon.ArrowRight />
              </Link>
            </div>
            <div className="promo__media">
              <img src="/images/banner-pink.jpg" alt="A pink upholstered armchair from the soft edit" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- journal ---------------- */}
      <section className="section section--tight">
        <div className="container">
          <SectionHead
            eyebrow="Journal"
            title="Notes on living well"
            description="Ideas, guides and quiet observations from the studio."
            action={
              <Link to="/journal" className="link-arrow">
                All articles <Icon.ArrowRight />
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
                Newsletter
              </span>
              <h2>One thoughtful letter a month</h2>
              <p>New pieces, studio notes and a first look at every collection. No noise, ever.</p>
            </div>
            <form onSubmit={subscribe}>
              <input
                className="input"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Your email address"
                aria-label="Email address"
              />
              <button type="submit" className="btn" disabled={subscribing}>
                {subscribing ? <span className="spinner spinner--ink" /> : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
