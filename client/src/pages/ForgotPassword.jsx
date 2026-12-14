import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function ForgotPassword() {
  useDocumentTitle('بازیابی رمز عبور');
  const [email, setEmail] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setResult(data);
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
          <img src="/images/lifestyle/minimal-living.jpg" alt="فضای داخلی مینیمال AURA" />
          <div className="auth__media-copy">
            <strong>بازگشت به حساب کاربری</strong>
            <p>یک پیوند امن برایتان می‌فرستیم تا رمز عبور تازه‌ای انتخاب کنید.</p>
          </div>
        </div>
        <div className="auth__panel">
          <form className="auth__form" onSubmit={submit}>
            <span className="eyebrow">حساب کاربری</span>
            <h1>رمز عبور را فراموش کرده‌اید؟</h1>
            <p className="small muted">ایمیلی را وارد کنید که با آن ثبت‌نام کرده‌اید.</p>

            <div className="field">
              <label htmlFor="email">ایمیل</label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            {error && <div className="alert alert--error">{error}</div>}
            {result && (
              <div className="alert alert--success">
                <div className="stack-8">
                  <span>{result.message}</span>
                  {result.resetToken && (
                    <Link to={`/reset-password?token=${result.resetToken}`} style={{ textDecoration: 'underline' }}>
                      باز کردن پیوند بازیابی
                    </Link>
                  )}
                </div>
              </div>
            )}

            <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
              {busy ? <span className="spinner" /> : 'ارسال پیوند بازیابی'}
            </button>

            <p className="auth__alt">
              به یادش آوردید؟ <Link to="/login">بازگشت به صفحه ورود</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
