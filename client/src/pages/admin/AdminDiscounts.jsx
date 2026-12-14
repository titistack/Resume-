import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminDiscounts() {
  useDocumentTitle('کدهای تخفیف · استودیو');
  const toast = useToast();
  const [discounts, setDiscounts] = useState([]);
  const [form, setForm] = useState({ code: '', percent: 10, description: '' });
  const [busy, setBusy] = useState(false);

  const load = () =>
    api('/admin/discounts')
      .then((data) => setDiscounts(data.discounts))
      .catch((error) => toast(error.message));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api('/admin/discounts', { method: 'POST', body: { ...form, active: true } });
      setForm({ code: '', percent: 10, description: '' });
      await load();
      toast('کد تخفیف ذخیره شد', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (discount) => {
    await api(`/admin/discounts/${discount.id}`, { method: 'PATCH', body: { active: !discount.active } });
    setDiscounts((current) =>
      current.map((item) => (item.id === discount.id ? { ...item, active: !item.active } : item))
    );
  };

  const remove = async (discount) => {
    if (!window.confirm(`کد «${discount.code}» حذف شود؟`)) return;
    await api(`/admin/discounts/${discount.id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>کدهای تخفیف</h1>
          <p>کدهایی که هنگام پرداخت اعمال می‌شوند؛ هر کد درصدی از مبلغ خرید را تخفیف می‌دهد.</p>
        </div>
      </div>

      <div className="admin-split">
        <div className="panel">
          <div className="panel__head">
            <h3>{discounts.length} کد</h3>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>کد</th>
                  <th>تخفیف</th>
                  <th>توضیح</th>
                  <th>وضعیت</th>
                  <th style={{ textAlign: 'right' }}>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {discounts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="small muted">
                      هنوز کدی ایجاد نشده است.
                    </td>
                  </tr>
                )}
                {discounts.map((discount) => (
                  <tr key={discount.id}>
                    <td>
                      <strong>{discount.code}</strong>
                    </td>
                    <td>{discount.percent}٪</td>
                    <td className="small">{discount.description}</td>
                    <td>
                      <span className={`status-pill ${discount.active ? 'status-pill--delivered' : 'status-pill--cancelled'}`}>
                        {discount.active ? 'فعال' : 'غیرفعال'}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="mini-btn" onClick={() => toggle(discount)}>
                          {discount.active ? 'توقف' : 'فعال‌سازی'}
                        </button>
                        <button type="button" className="mini-btn mini-btn--danger" onClick={() => remove(discount)}>
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form className="panel" onSubmit={submit}>
          <div className="panel__head">
            <h3>کد جدید</h3>
          </div>
          <div className="panel__body stack-16">
            <div className="field">
              <label htmlFor="code">کد</label>
              <input
                id="code"
                className="input"
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })}
                placeholder="AURA20"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="percent">درصد تخفیف</label>
              <input
                id="percent"
                type="number"
                min="1"
                max="90"
                className="input"
                value={form.percent}
                onChange={(event) => setForm({ ...form, percent: event.target.value })}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="desc">توضیح</label>
              <input
                id="desc"
                className="input"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="کمپین بهار"
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? <span className="spinner" /> : 'ایجاد کد'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
