import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function Signup() {
  useDocumentTitle('ساخت حساب کاربری');
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signup(form);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <div className="auth">
        <div className="auth__media">
          <img src="/images/lifestyle/beige-sofa.jpg" alt="نشیمنی آرام با مبل کتانی" />
          <div className="auth__media-copy">
            <strong>آنچه را دوست دارید نگه دارید</strong>
            <p>با ساخت حساب کاربری، فهرست علاقه‌مندی‌ها را نگه می‌دارید، سفارش‌ها را پیگیری می‌کنید و دفعه بعد سریع‌تر خرید می‌کنید.</p>
          </div>
        </div>
        <div className="auth__panel">
          <form className="auth__form" onSubmit={submit}>
            <span className="eyebrow">تازه آمده‌اید؟</span>
            <h1>ساخت حساب کاربری</h1>
            <p className="small muted">چند لحظه بیشتر طول نمی‌کشد و آثار مورد علاقه‌تان را یک‌جا نگه می‌دارد.</p>

            <div className="field">
              <label htmlFor="name">نام و نام خانوادگی</label>
              <input
                id="name"
                className="input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                autoComplete="name"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="email">ایمیل</label>
              <input
                id="email"
                type="email"
                className="input"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                autoComplete="email"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password">رمز عبور</label>
              <input
                id="password"
                type="password"
                className="input"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <span className="field__hint">حداقل ۸ کاراکتر.</span>
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
              {busy ? <span className="spinner" /> : 'ساخت حساب کاربری'}
            </button>

            <p className="auth__alt">
              حساب کاربری دارید؟ <Link to="/login">وارد شوید</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
