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
      toast(data.message || 'نام شما در فهرست ثبت شد.', 'success');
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
              یک استودیوی کوچک برای فضای داخلی مدرن. مبلمانی با فرم‌های نرم و متریال اصیل طراحی و انتخاب می‌کنیم؛
              ساخته‌شده برای سال‌ها زندگی روزمره.
            </p>
            <div className="footer-news">
              <form onSubmit={subscribe}>
                <input
                  className="input"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="نشانی ایمیل شما"
                  aria-label="نشانی ایمیل برای خبرنامه"
                />
                <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
                  {busy ? <span className="spinner" /> : 'عضویت'}
                </button>
              </form>
              <p className="small muted" style={{ marginTop: 8 }}>
                ماهی یک نامهٔ سنجیده. بدون هیاهو.
              </p>
            </div>
          </div>

          <div className="footer-col">
            <h4>فروشگاه</h4>
            <ul>
              <li><Link to="/shop">همهٔ محصولات</Link></li>
              <li><Link to="/shop?category=sofas">مبل‌ها</Link></li>
              <li><Link to="/shop?category=chairs">صندلی‌ها</Link></li>
              <li><Link to="/shop?category=poufs">پاف‌ها</Link></li>
              <li><Link to="/shop?category=decor">دکوراسیون</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>استودیو</h4>
            <ul>
              <li><Link to="/about">دربارهٔ AURA</Link></li>
              <li><Link to="/journal">ژورنال</Link></li>
              <li><Link to="/contact">تماس</Link></li>
              <li><Link to="/account">حساب کاربری</Link></li>
              <li><Link to="/wishlist">علاقه‌مندی‌ها</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>خدمات</h4>
            <ul>
              <li><Link to="/contact">ارسال و بازگشت کالا</Link></li>
              <li><Link to="/contact">راهنمای نگهداری</Link></li>
              <li><Link to="/contact">همکاری با معماران</Link></li>
              <li><Link to="/contact">بازدید از شوروم</Link></li>
            </ul>
            <div className="footer-socials" style={{ marginTop: 18 }}>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="اینستاگرام">
                <Icon.Instagram />
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="پینترست">
                <Icon.Pinterest />
              </a>
              <Link to="/contact" aria-label="ارسال ایمیل به استودیو">
                <Icon.Mail />
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-wordmark" aria-hidden="true">
          Aura
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().toLocaleDateString('fa-IR', { year: 'numeric' })} استودیو AURA. تمامی حقوق محفوظ است.
          </span>
          <span className="row-gap">
            <Link to="/contact">حریم خصوصی</Link>
            <span aria-hidden="true">·</span>
            <Link to="/contact">شرایط</Link>
            <span aria-hidden="true">·</span>
            <span>کپنهاگ · لیسبون</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
