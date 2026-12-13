import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function ForgotPassword() {
  useDocumentTitle('Reset your password');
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
          <img src="/images/lifestyle/minimal-living.jpg" alt="A minimal AURA interior" />
          <div className="auth__media-copy">
            <strong>Back to your account</strong>
            <p>We will send a secure link so you can choose a new password.</p>
          </div>
        </div>
        <div className="auth__panel">
          <form className="auth__form" onSubmit={submit}>
            <span className="eyebrow">Account</span>
            <h1>Forgot your password?</h1>
            <p className="small muted">Enter the email you signed up with.</p>

            <div className="field">
              <label htmlFor="email">Email</label>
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
                      Open your reset link
                    </Link>
                  )}
                </div>
              </div>
            )}

            <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
              {busy ? <span className="spinner" /> : 'Send reset link'}
            </button>

            <p className="auth__alt">
              Remembered it? <Link to="/login">Back to sign in</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
