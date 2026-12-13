import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from './icons.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const subscribe = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await api('/newsletter', { method: 'POST', body: { email } });
      toast(data.message || 'You are on the list.', 'success');
      setEmail('');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <span className="wordmark" style={{ display: 'inline-block' }}>
              Aura
            </span>
            <p>
              A small studio for modern interiors. We design and curate furniture in soft forms and honest
              materials, made to be lived with for years.
            </p>
            <div className="footer-news">
              <form onSubmit={subscribe}>
                <input
                  className="input"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address for the newsletter"
                />
                <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
                  {busy ? <span className="spinner" /> : 'Join'}
                </button>
              </form>
              <p className="small muted" style={{ marginTop: 8 }}>
                One thoughtful letter a month. No noise.
              </p>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/shop">All pieces</Link></li>
              <li><Link to="/shop?category=sofas">Sofas</Link></li>
              <li><Link to="/shop?category=chairs">Chairs</Link></li>
              <li><Link to="/shop?category=poufs">Poufs</Link></li>
              <li><Link to="/shop?category=decor">Decor</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Studio</h4>
            <ul>
              <li><Link to="/about">About AURA</Link></li>
              <li><Link to="/journal">Journal</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/account">Your account</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Service</h4>
            <ul>
              <li><Link to="/contact">Delivery &amp; returns</Link></li>
              <li><Link to="/contact">Care guide</Link></li>
              <li><Link to="/contact">Trade programme</Link></li>
              <li><Link to="/contact">Showroom visit</Link></li>
            </ul>
            <div className="footer-socials" style={{ marginTop: 18 }}>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Icon.Instagram />
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="Pinterest">
                <Icon.Pinterest />
              </a>
              <Link to="/contact" aria-label="Email the studio">
                <Icon.Mail />
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          Aura
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} AURA Studio. All rights reserved.</span>
          <span className="row-gap">
            <Link to="/contact">Privacy</Link>
            <span aria-hidden="true">·</span>
            <Link to="/contact">Terms</Link>
            <span aria-hidden="true">·</span>
            <span>Copenhagen · Lisbon</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
