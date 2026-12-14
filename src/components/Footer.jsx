import { useEffect, useState } from 'react';
import { NAV_LINKS } from '../lib/nav';
import { ArrowUp } from './icons';
import './Footer.css';

const SOCIALS = ['Instagram', 'X', 'YouTube'];

export default function Footer({ onNavigate }) {
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <footer className="footer">
      <div className="shell footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <a
              href="#home"
              className="footer__logo"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('home');
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3.5 20 10 4h3.4L6.9 20H3.5Z" fill="var(--accent)" />
                <path d="M13.1 20 19.6 4h3.4L16.5 20h-3.4Z" fill="#fff" opacity="0.92" />
              </svg>
              REDLINE
            </a>
            <p>Beyond the limit.</p>
          </div>

          <nav className="footer__nav" aria-label="Footer">
            <p className="footer__label">Explore</p>
            {NAV_LINKS.map((link) => (
              <a
                key={link.target}
                href={`#${link.target}`}
                onClick={(event) => {
                  event.preventDefault();
                  onNavigate(link.target);
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="footer__social">
            <p className="footer__label">Follow</p>
            {SOCIALS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setNotice(`${name} — REDLINE channels launch soon.`)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <p>© 2026 REDLINE. All rights reserved.</p>
          <p className="footer__note">Concept experience — footage from a single studio session.</p>
          <button type="button" className="footer__top-btn" onClick={() => onNavigate('home')}>
            Back to top
            <ArrowUp />
          </button>
        </div>
      </div>

      <p className="footer__wordmark" aria-hidden="true">
        REDLINE
      </p>

      <div className={`footer__toast${notice ? ' is-on' : ''}`} role="status" aria-live="polite">
        {notice}
      </div>
    </footer>
  );
}
