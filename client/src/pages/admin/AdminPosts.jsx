import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { shortDate } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY = { title: '', category: 'Design', excerpt: '', body: '', image: '', author: 'AURA Studio' };

export default function AdminPosts() {
  useDocumentTitle('Journal · Studio');
  const toast = useToast();
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api('/admin/posts')
      .then((data) => setPosts(data.posts))
      .catch((error) => toast(error.message));

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api('/admin/posts', { method: 'POST', body: form });
      setForm(EMPTY);
      await load();
      toast('Article saved', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const edit = (post) =>
    setForm({
      title: post.title,
      category: post.category || 'Design',
      excerpt: post.excerpt || '',
      body: post.body || '',
      image: post.image || '',
      author: post.author || 'AURA Studio',
    });

  const remove = async (post) => {
    if (!window.confirm(`Delete “${post.title}”?`)) return;
    await api(`/admin/posts/${post.id}`, { method: 'DELETE' });
    await load();
    toast('Article deleted');
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Journal</h1>
          <p>Editorial stories shown on the journal page.</p>
        </div>
      </div>

      <div className="admin-split">
        <div className="panel">
          <div className="panel__head">
            <h3>{posts.length} articles</h3>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <div className="cell-product">
                        {post.image && <img src={post.image} alt="" />}
                        <div>
                          <strong>{post.title}</strong>
                          <span>{post.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{post.category}</td>
                    <td className="small muted">{shortDate(post.published_at)}</td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="mini-btn" onClick={() => edit(post)}>
                          Edit
                        </button>
                        <button type="button" className="mini-btn mini-btn--danger" onClick={() => remove(post)}>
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
            <h3>{form.title ? 'Edit article' : 'New article'}</h3>
            {form.title && (
              <button type="button" className="mini-btn" onClick={() => setForm(EMPTY)}>
                Clear
              </button>
            )}
          </div>
          <div className="panel__body stack-16">
            <div className="field">
              <label htmlFor="post-title">Title</label>
              <input
                id="post-title"
                className="input"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="post-cat">Category</label>
                <input
                  id="post-cat"
                  className="input"
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="post-author">Author</label>
                <input
                  id="post-author"
                  className="input"
                  value={form.author}
                  onChange={(event) => setForm({ ...form, author: event.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="post-image">Image URL</label>
              <input
                id="post-image"
                className="input"
                value={form.image}
                onChange={(event) => setForm({ ...form, image: event.target.value })}
                placeholder="/images/lifestyle/…"
              />
            </div>
            <div className="field">
              <label htmlFor="post-excerpt">Excerpt</label>
              <input
                id="post-excerpt"
                className="input"
                value={form.excerpt}
                onChange={(event) => setForm({ ...form, excerpt: event.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="post-body">Body</label>
              <textarea
                id="post-body"
                className="input"
                style={{ minHeight: 220 }}
                value={form.body}
                onChange={(event) => setForm({ ...form, body: event.target.value })}
                placeholder="Separate paragraphs with a blank line."
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? <span className="spinner" /> : 'Save article'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
