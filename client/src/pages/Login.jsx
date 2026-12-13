import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';

export default function Login() {
  useDocumentTitle('Sign in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      const target = location.state?.from || (user.role === 'admin' ? '/admin' : '/account');
      navigate(target, { replace: true });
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
          <img src="/images/lifestyle/bright-living.jpg" alt="A bright AURA interior" />
          <div className="auth__media-copy">
            <strong>Welcome back</strong>
            <p>Your saved pieces, orders and addresses are waiting where you left them.</p>
          </div>
        </div>
        <div className="auth__panel">
          <form className="auth__form" onSubmit={submit}>
            <span className="eyebrow">Account</span>
            <h1>Sign in</h1>
            <p className="small muted">Use the email you ordered with.</p>

            <div className="field">
              <label htmlFor="email">Email</label>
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
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                autoComplete="current-password"
                required
              />
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
              {busy ? <span className="spinner" /> : 'Sign in'}
            </button>

            <div className="row-between">
              <Link to="/forgot-password" className="small" style={{ textDecoration: 'underline' }}>
                Forgot your password?
              </Link>
              <Link to="/signup" className="small" style={{ textDecoration: 'underline' }}>
                Create an account
              </Link>
            </div>

            <div className="alert alert--info small">
              Demo account — email <strong>demo@aura.studio</strong>, password <strong>demo1234</strong>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
