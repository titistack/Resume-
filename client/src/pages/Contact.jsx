import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function Contact() {
  useDocumentTitle('Contact');
  const [form, setForm] = useState({ name: '', email: '', subject: 'General enquiry', message: '' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus({ type: '', message: '' });
    try {
      const data = await api('/contact', { method: 'POST', body: form });
      setStatus({ type: 'success', message: data.message });
      setForm({ name: '', email: '', subject: 'General enquiry', message: '' });
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div>
            <div className="breadcrumbs">
              <Link to="/">Home</Link>
              <span>/</span>
              <span>Contact</span>
            </div>
            <h1>Talk to the studio</h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            Questions about a piece, a delivery or a whole room — we answer every message ourselves, usually
            within one working day.
          </p>
        </div>
      </div>

      <div className="contact-grid" style={{ paddingBottom: 24 }}>
        <form className="stack-24" onSubmit={submit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="c-name">Your name</label>
              <input id="c-name" className="input" value={form.name} onChange={set('name')} required />
            </div>
            <div className="field">
              <label htmlFor="c-email">Email</label>
              <input id="c-email" type="email" className="input" value={form.email} onChange={set('email')} required />
            </div>
            <div className="field field--full">
              <label htmlFor="c-subject">Subject</label>
              <select id="c-subject" className="input" value={form.subject} onChange={set('subject')}>
                <option>General enquiry</option>
                <option>Order &amp; delivery</option>
                <option>Trade &amp; interiors</option>
                <option>Showroom appointment</option>
                <option>Returns</option>
              </select>
            </div>
            <div className="field field--full">
              <label htmlFor="c-message">Message</label>
              <textarea
                id="c-message"
                className="input"
                value={form.message}
                onChange={set('message')}
                placeholder="Tell us a little about what you need…"
                required
                minLength={10}
              />
            </div>
          </div>
          {status.message && <div className={`alert alert--${status.type}`}>{status.message}</div>}
          <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
            {busy ? <span className="spinner" /> : 'Send message'}
          </button>
        </form>

        <aside className="contact-card">
          <div className="contact-line">
            <span>Showroom</span>
            <strong>Bredgade 24, Copenhagen</strong>
            <span className="small muted">Tuesday–Saturday, by appointment</span>
          </div>
          <div className="contact-line">
            <span>Email</span>
            <strong>studio@aura.design</strong>
            <span className="small muted">Replies within one working day</span>
          </div>
          <div className="contact-line">
            <span>Telephone</span>
            <strong>+45 32 14 08 90</strong>
            <span className="small muted">Mon–Fri, 9:00–17:00 CET</span>
          </div>
          <div className="contact-line">
            <span>Trade</span>
            <strong>Interiors &amp; hospitality</strong>
            <span className="small muted">Ask for our trade price list</span>
          </div>
          <div className="row-gap" style={{ paddingTop: 4 }}>
            <span className="badge"><Icon.Truck /> Free delivery over $600</span>
            <span className="badge"><Icon.Refresh /> 30-day returns</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
