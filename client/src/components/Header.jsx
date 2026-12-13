import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { Icon } from './icons.jsx';
import SearchOverlay from './SearchOverlay.jsx';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/journal', label: 'Journal' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const [categories, setCategories] = useState([]);
  const [stuck, setStuck] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const { ids } = useWishlist();

  useEffect(() => {
    api('/categories')
      .then((data) => setCategories(data.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setDropOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      setSearchOpen(false);
      setDropOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const locked = menuOpen || searchOpen;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen, searchOpen]);

  return (
    <>
      <header className={`site-header ${stuck ? 'is-stuck' : ''}`}>
        <div className="announce">
          <div className="announce__inner">
            <span>Complimentary delivery over $600</span>
            <span>·</span>
            <span>Spring 2026 collection is here</span>
          </div>
        </div>

        <div className="header-bar">
          <nav className="header-nav" aria-label="Main">
            {NAV.slice(0, 2).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `header-nav__link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}

            <div
              className="nav-drop"
              onMouseEnter={() => setDropOpen(true)}
              onMouseLeave={() => setDropOpen(false)}
            >
              <button
                type="button"
                className={`header-nav__link ${location.pathname.startsWith('/shop') ? 'is-active' : ''}`}
                style={{ background: 'none', border: 0, cursor: 'pointer' }}
                aria-expanded={dropOpen}
                onClick={() => setDropOpen((open) => !open)}
              >
                Categories <Icon.ChevronDown style={{ display: 'inline', verticalAlign: 'middle', marginLeft: 4 }} />
              </button>
              <div className={`nav-drop__panel ${dropOpen ? 'is-open' : ''}`}>
                <Link to="/shop" className="nav-drop__item">
                  <span>All pieces</span>
                  <span>{categories.reduce((sum, item) => sum + item.productCount, 0) || ''}</span>
                </Link>
                {categories.map((category) => (
                  <Link key={category.slug} to={`/shop?category=${category.slug}`} className="nav-drop__item">
                    <span>{category.name}</span>
                    <span>{category.productCount}</span>
                  </Link>
                ))}
              </div>
            </div>

            {NAV.slice(2).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `header-nav__link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="icon-btn header-burger"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Icon.Menu />
          </button>

          <Link to="/" className="wordmark" aria-label="AURA home">
            Aura
          </Link>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn"
              aria-label="Search"
              data-hide-mobile="true"
              onClick={() => setSearchOpen(true)}
            >
              <Icon.Search />
            </button>
            <Link
              to={user ? '/account' : '/login'}
              className="icon-btn"
              aria-label={user ? 'Your account' : 'Sign in'}
              data-hide-mobile="true"
            >
              <Icon.User />
            </Link>
            <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
              <Icon.Heart />
              {ids.size > 0 && <span className="icon-btn__badge">{ids.size}</span>}
            </Link>
            <button type="button" className="icon-btn" aria-label="Open cart" onClick={() => setDrawerOpen(true)}>
              <Icon.Bag />
              {cart.count > 0 && <span className="icon-btn__badge">{cart.count}</span>}
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        <div className="mobile-menu__top">
          <span className="wordmark" style={{ justifySelf: 'start' }}>
            Aura
          </span>
          <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
            <Icon.Close />
          </button>
        </div>
        <nav className="mobile-menu__links" aria-label="Mobile">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>
              {item.label}
              <Icon.ArrowUpRight />
            </Link>
          ))}
          {categories.map((category) => (
            <Link key={category.slug} to={`/shop?category=${category.slug}`} onClick={() => setMenuOpen(false)}>
              {category.name}
              <Icon.ArrowUpRight />
            </Link>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <button type="button" className="btn btn--ghost btn--block" onClick={() => setSearchOpen(true)}>
            <Icon.Search /> Search the collection
          </button>
          <Link to={user ? '/account' : '/login'} className="btn btn--primary btn--block">
            {user ? 'Your account' : 'Sign in'}
          </Link>
        </div>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} categories={categories} />
    </>
  );
}
