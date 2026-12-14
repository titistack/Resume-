import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function ResetPassword() {
  useDocumentTitle('انتخاب رمز عبور جدید');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const token = params.get('token') || '';

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('دو رمز عبور وارد شده یکسان نیستند.');
      return;
    }
    setBusy(true);
    try {
      await api('/auth/reset-password', { method: 'POST', body: { token, password } });
      setDone(true);
      window.setTimeout(() => navigate('/login', { replace: true }), 2200);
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
          <img src="/images/lifestyle/scandi-sunlit.jpg" alt="فضای داخلی آفتاب‌گرفته AURA" />
          <div className="auth__media-copy">
            <strong>آغازی تازه</strong>
            <p>چیزی به‌یادماندنی انتخاب کنید؛ هر بار که برمی‌گردید از آن استفاده خواهید کرد.</p>
          </div>
        </div>
        <div className="auth__panel">
          <form className="auth__form" onSubmit={submit}>
            <span className="eyebrow">حساب کاربری</span>
            <h1>انتخاب رمز عبور جدید</h1>

            {!token && <div className="alert alert--error">این پیوند توکن ندارد. پیوند تازه‌ای درخواست کنید.</div>}
            {done && <div className="alert alert--success">رمز عبور به‌روزرسانی شد. در حال انتقال به صفحه ورود…</div>}

            <div className="field">
              <label htmlFor="password">رمز عبور جدید</label>
              <input
                id="password"
                type="password"
                className="input"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="confirm">تکرار رمز عبور</label>
              <input
                id="confirm"
                type="password"
                className="input"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                minLength={8}
                required
              />
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <button type="submit" className="btn btn--primary btn--block" disabled={busy || !token || done}>
              {busy ? <span className="spinner" /> : 'به‌روزرسانی رمز عبور'}
            </button>

            <p className="auth__alt">
              <Link to="/login">بازگشت به صفحه ورود</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
