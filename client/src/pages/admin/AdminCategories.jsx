import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Icon } from '../../components/icons.jsx';

const EMPTY = { name: '', subtitle: '', image: '', accent: 'lavender', sort: 0 };

export default function AdminCategories() {
  useDocumentTitle('دسته‌بندی‌ها · استودیو');
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api('/admin/categories')
      .then((data) => setCategories(data.categories))
      .catch((error) => toast(error.message));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startEdit = (category) => {
    setEditing(category.id);
    setForm({
      name: category.name,
      subtitle: category.subtitle || '',
      image: category.image || '',
      accent: category.accent || 'lavender',
      sort: category.sort || 0,
    });
  };

  const reset = () => {
    setEditing(null);
    setForm(EMPTY);
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (editing) await api(`/admin/categories/${editing}`, { method: 'PATCH', body: form });
      else await api('/admin/categories', { method: 'POST', body: form });
      await load();
      reset();
      toast('دسته‌بندی ذخیره شد', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`دسته‌بندی «${category.name}» حذف شود؟ محصولات باقی می‌مانند اما بدون دسته‌بندی خواهند شد.`)) return;
    await api(`/admin/categories/${category.id}`, { method: 'DELETE' });
    await load();
    toast('دسته‌بندی حذف شد');
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>دسته‌بندی‌ها</h1>
          <p>نحوه گروه‌بندی کلکسیون در فروشگاه و سرصفحه سایت.</p>
        </div>
      </div>

      <div className="admin-split">
        <div className="panel">
          <div className="panel__head">
            <h3>{categories.length} دسته‌بندی</h3>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>دسته‌بندی</th>
                  <th>محصولات</th>
                  <th>رنگ تأکیدی</th>
                  <th style={{ textAlign: 'right' }}>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      <div className="cell-product">
                        {category.image && <img src={category.image} alt="" />}
                        <div>
                          <strong>{category.name}</strong>
                          <span>{category.subtitle}</span>
                        </div>
                      </div>
                    </td>
                    <td>{category.productCount}</td>
                    <td>{category.accent}</td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="mini-btn" onClick={() => startEdit(category)}>
                          ویرایش
                        </button>
                        <button type="button" className="mini-btn mini-btn--danger" onClick={() => remove(category)}>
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
            <h3>{editing ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید'}</h3>
            {editing && (
              <button type="button" className="mini-btn" onClick={reset}>
                انصراف
              </button>
            )}
          </div>
          <div className="panel__body stack-16">
            <div className="field">
              <label htmlFor="cat-name">نام</label>
              <input id="cat-name" className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="cat-sub">زیرعنوان</label>
              <input id="cat-sub" className="input" value={form.subtitle} onChange={(event) => setForm({ ...form, subtitle: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="cat-image">نشانی تصویر</label>
              <input id="cat-image" className="input" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="/images/products/…" />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="cat-accent">رنگ تأکیدی</label>
                <select id="cat-accent" className="input" value={form.accent} onChange={(event) => setForm({ ...form, accent: event.target.value })}>
                  {['lavender', 'sand', 'blue', 'sage', 'pink'].map((accent) => (
                    <option key={accent} value={accent}>
                      {{ lavender: 'اسطوخودوس', sand: 'شنی', blue: 'آبی', sage: 'مریم‌گلی', pink: 'صورتی' }[accent]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cat-sort">ترتیب نمایش</label>
                <input id="cat-sort" type="number" className="input" value={form.sort} onChange={(event) => setForm({ ...form, sort: event.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? <span className="spinner" /> : editing ? 'ذخیره تغییرات' : 'ایجاد دسته‌بندی'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
