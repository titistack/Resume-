import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from './icons.jsx';

/* Labels are Persian; the query keeps the catalogue's own vocabulary so search
   actually matches the stored product names. */
const SUGGESTIONS = [
  { label: 'صندلی بوکله', query: 'bouclé' },
  { label: 'مبل کتان', query: 'linen' },
  { label: 'پاف', query: 'pouf' },
  { label: 'میز بلوط', query: 'oak' },
  { label: 'چراغ ایستاده', query: 'lamp' },
];

export default function SearchOverlay({ open, onClose, categories }) {
  const [term, setTerm] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
    setTerm('');
  }, [open]);

  const submit = (event) => {
    event.preventDefault();
    const value = term.trim();
    onClose();
    navigate(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop');
  };

  return (
    <div
      className={`search-overlay ${open ? 'is-open' : ''}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="جستجو"
    >
      <div className="search-panel" onClick={(event) => event.stopPropagation()}>
        <form className="search-panel__bar" onSubmit={submit}>
          <Icon.Search />
          <input
            ref={inputRef}
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="جستجوی صندلی، مبل، دکوراسیون…"
            aria-label="جستجوی محصولات"
          />
          <button type="button" className="icon-btn" aria-label="بستن جستجو" onClick={onClose}>
            <Icon.Close />
          </button>
        </form>
        <div className="search-panel__hint">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion.query}
              type="button"
              className="chip"
              onClick={() => {
                onClose();
                navigate(`/shop?q=${encodeURIComponent(suggestion.query)}`);
              }}
            >
              {suggestion.label}
            </button>
          ))}
          {categories.slice(0, 4).map((category) => (
            <Link key={category.slug} to={`/shop?category=${category.slug}`} className="chip" onClick={onClose}>
              {category.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
