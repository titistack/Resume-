import { useEffect } from 'react';
import { NAV_LINKS } from '../lib/nav';
import { Close } from './icons';
import './MenuOverlay.css';

export default function MenuOverlay({ open, onClose, onNavigate, soundOn, onToggleSound }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      id="site-menu"
      className={`menu${open ? ' is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="منوی سایت"
      aria-hidden={!open}
    >
      <div className="menu__glow" aria-hidden="true" />

      <button type="button" className="menu__close" onClick={onClose} aria-label="بستن منو">
        <Close className="menu__close-icon" />
      </button>

      <div className="menu__inner shell">
        <p className="menu__eyebrow">Redline — فراتر از محدودیت</p>

        <nav className="menu__nav" aria-label="منو">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.target}
              href={`#${link.target}`}
              className="menu__link"
              style={{ transitionDelay: open ? `${140 + index * 55}ms` : '0ms' }}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(link.target);
              }}
            >
              <span className="menu__index">0{index + 1}</span>
              <span className="menu__label">{link.label}</span>
              <span className="menu__arrow" aria-hidden="true">
                →
              </span>
            </a>
          ))}
        </nav>

        <div className="menu__foot">
          <p>تجربهٔ قدرت.</p>
          <button type="button" className="menu__sound" onClick={onToggleSound} aria-pressed={soundOn}>
            صدا {soundOn ? 'روشن' : 'خاموش'}
          </button>
        </div>
      </div>
    </div>
  );
}
