import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { shortDate } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function Journal() {
  useDocumentTitle('مجله');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/posts')
      .then((data) => setPosts(data.posts))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div>
            <div className="breadcrumbs">
              <Link to="/">خانه</Link>
              <span>/</span>
              <span>مجله</span>
            </div>
            <h1>مجله</h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            یادداشت‌هایی درباره فضاهای داخلی، متریال و تصمیم‌های کوچکی که یک اتاق را تمام‌شده نشان می‌دهند.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="journal-grid">
          {[0, 1, 2].map((key) => (
            <div key={key} className="skeleton" style={{ aspectRatio: '4 / 3.4' }} />
          ))}
        </div>
      ) : (
        <>
          {posts[0] && (
            <Link to={`/journal/${posts[0].slug}`} className="about-split" style={{ marginBottom: 'clamp(32px, 5vw, 64px)' }}>
              <div className="about-split__media" style={{ aspectRatio: '16 / 11' }}>
                <img src={posts[0].image} alt={posts[0].title} />
              </div>
              <div className="stack-16">
                <div className="journal-card__meta">
                  <span>{posts[0].category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{shortDate(posts[0].publishedAt)}</span>
                </div>
                <h2 className="h2">{posts[0].title}</h2>
                <p className="lede">{posts[0].excerpt}</p>
                <span className="link-arrow">
                  خواندن مقاله <Icon.ArrowRight />
                </span>
              </div>
            </Link>
          )}

          <div className="journal-grid">
            {posts.slice(1).map((post) => (
              <Link key={post.slug} to={`/journal/${post.slug}`} className="journal-card">
                <div className="journal-card__media">
                  <img src={post.image} alt={post.title} loading="lazy" />
                </div>
                <div className="journal-card__meta">
                  <span>{post.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{shortDate(post.publishedAt)}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
