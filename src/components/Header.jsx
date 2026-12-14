import { useEffect, useMemo, useRef, useState } from 'react';
import { NAV_LINKS } from '../lib/nav';
import useActiveChapter from '../hooks/useActiveChapter';
import './Header.css';

export default function Header({ soundOn, onToggleSound, menuOpen, onOpenMenu, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef(null);
  const navSections = useMemo(() => NAV_LINKS.map((link) => ({ id: link.target, target: link.target })), []);
  const active = useActiveChapter(navSections);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, []);

  return (
    <header className={`header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header__bar">
        <a
          className="brand"
          href="#home"
          aria-label="REDLINE — بازگشت به بالا"
          onClick={(event) => {
            event.preventDefault();
            onNavigate('home');
          }}
        >
          <svg className="brand__mark" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.5 20 10 4h3.4L6.9 20H3.5Z" fill="var(--accent)" />
            <path d="M13.1 20 19.6 4h3.4L16.5 20h-3.4Z" fill="#fff" opacity="0.92" />
          </svg>
          <span className="brand__name">REDLINE</span>
        </a>

        <nav className="header__nav" aria-label="اصلی">
          {NAV_LINKS.map((link) => (
            <a
              key={link.target}
              className={`nav__link${active === link.target ? ' is-active' : ''}`}
              href={`#${link.target}`}
              aria-current={active === link.target ? 'page' : undefined}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(link.target);
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="header__actions">
          <button
            type="button"
            className={`sound${soundOn ? ' is-on' : ''}`}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'قطع صدا' : 'روشن کردن صدا'}
            onClick={onToggleSound}
          >
            <span className="sound__bars" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="sound__label">صدا {soundOn ? 'روشن' : 'خاموش'}</span>
          </button>

          <button
            type="button"
            className={`burger${menuOpen ? ' is-open' : ''}`}
            aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={onOpenMenu}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className="header__progress" aria-hidden="true">
        <span ref={barRef} />
      </div>
    </header>
  );
}
