import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function Contact() {
  useDocumentTitle('تماس با ما');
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
              <Link to="/">خانه</Link>
              <span>/</span>
              <span>تماس با ما</span>
            </div>
            <h1>با استودیو گفت‌وگو کنید</h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            پرسشی درباره یک قطعه، یک ارسال یا یک اتاق کامل — هر پیام را خودمان پاسخ می‌دهیم، معمولاً
            تا یک روز کاری.
          </p>
        </div>
      </div>

      <div className="contact-grid" style={{ paddingBottom: 24 }}>
        <form className="stack-24" onSubmit={submit}>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="c-name">نام</label>
              <input id="c-name" className="input" value={form.name} onChange={set('name')} required />
            </div>
            <div className="field">
              <label htmlFor="c-email">ایمیل</label>
              <input id="c-email" type="email" className="input" value={form.email} onChange={set('email')} required />
            </div>
            <div className="field field--full">
              <label htmlFor="c-subject">موضوع</label>
              <select id="c-subject" className="input" value={form.subject} onChange={set('subject')}>
                <option value="General enquiry">پرسش عمومی</option>
                <option value="Order &amp; delivery">سفارش و ارسال</option>
                <option value="Trade &amp; interiors">همکاری تجاری و دکوراسیون</option>
                <option value="Showroom appointment">وقت بازدید شوروم</option>
                <option value="Returns">مرجوعی کالا</option>
              </select>
            </div>
            <div className="field field--full">
              <label htmlFor="c-message">پیام</label>
              <textarea
                id="c-message"
                className="input"
                value={form.message}
                onChange={set('message')}
                placeholder="کمی از آنچه لازم دارید بگویید…"
                required
                minLength={10}
              />
            </div>
          </div>
          {status.message && <div className={`alert alert--${status.type}`}>{status.message}</div>}
          <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
            {busy ? <span className="spinner" /> : 'ارسال پیام'}
          </button>
        </form>

        <aside className="contact-card">
          <div className="contact-line">
            <span>شوروم</span>
            <strong>برِدگید 24، کپنهاگ</strong>
            <span className="small muted">سه‌شنبه تا شنبه، با وقت قبلی</span>
          </div>
          <div className="contact-line">
            <span>ایمیل</span>
            <strong>studio@aura.design</strong>
            <span className="small muted">پاسخ حداکثر تا یک روز کاری</span>
          </div>
          <div className="contact-line">
            <span>تلفن</span>
            <strong>+45 32 14 08 90</strong>
            <span className="small muted">دوشنبه تا جمعه، 9:00 تا 17:00 به وقت اروپای مرکزی</span>
          </div>
          <div className="contact-line">
            <span>همکاری تجاری</span>
            <strong>دکوراسیون و فضاهای مهمان‌پذیر</strong>
            <span className="small muted">لیست قیمت همکاری را از ما بخواهید</span>
          </div>
          <div className="row-gap" style={{ paddingTop: 4 }}>
            <span className="badge"><Icon.Truck /> ارسال رایگان برای سفارش‌های بالای $600</span>
            <span className="badge"><Icon.Refresh /> بازگشت کالا تا 30 روز</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
