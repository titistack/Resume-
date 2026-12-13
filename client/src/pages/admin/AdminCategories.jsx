import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Icon } from '../../components/icons.jsx';

const EMPTY = { name: '', subtitle: '', image: '', accent: 'lavender', sort: 0 };

export default function AdminCategories() {
  useDocumentTitle('Categories · Studio');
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
      toast('Category saved', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete “${category.name}”? Products stay but become unassigned.`)) return;
    await api(`/admin/categories/${category.id}`, { method: 'DELETE' });
    await load();
    toast('Category deleted');
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Categories</h1>
          <p>How the collection is grouped in the shop and header.</p>
        </div>
      </div>

      <div className="admin-split">
        <div className="panel">
          <div className="panel__head">
            <h3>{categories.length} categories</h3>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Products</th>
                  <th>Accent</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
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
                          Edit
                        </button>
                        <button type="button" className="mini-btn mini-btn--danger" onClick={() => remove(category)}>
                          Delete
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
            <h3>{editing ? 'Edit category' : 'New category'}</h3>
            {editing && (
              <button type="button" className="mini-btn" onClick={reset}>
                Cancel
              </button>
            )}
          </div>
          <div className="panel__body stack-16">
            <div className="field">
              <label htmlFor="cat-name">Name</label>
              <input id="cat-name" className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="cat-sub">Subtitle</label>
              <input id="cat-sub" className="input" value={form.subtitle} onChange={(event) => setForm({ ...form, subtitle: event.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="cat-image">Image URL</label>
              <input id="cat-image" className="input" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} placeholder="/images/products/…" />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="cat-accent">Accent</label>
                <select id="cat-accent" className="input" value={form.accent} onChange={(event) => setForm({ ...form, accent: event.target.value })}>
                  {['lavender', 'sand', 'blue', 'sage', 'pink'].map((accent) => (
                    <option key={accent} value={accent}>
                      {accent}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="cat-sort">Order</label>
                <input id="cat-sort" type="number" className="input" value={form.sort} onChange={(event) => setForm({ ...form, sort: event.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? <span className="spinner" /> : editing ? 'Save changes' : 'Create category'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
