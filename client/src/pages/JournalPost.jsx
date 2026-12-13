import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { shortDate } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

function Paragraph({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <p>
      {parts.map((part, index) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={index} style={{ color: 'var(--ink)' }}>
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </p>
  );
}

export default function JournalPost() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useDocumentTitle(data?.post?.title || 'Journal');

  useEffect(() => {
    setData(null);
    setError('');
    api(`/posts/${slug}`)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [slug]);

  if (error) {
    return (
      <div className="container">
        <div className="not-found">
          <h1 className="h2">{error}</h1>
          <Link to="/journal" className="btn btn--primary">
            Back to the journal
          </Link>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container" style={{ paddingBlock: 48 }}>
        <div className="skeleton" style={{ height: 320, borderRadius: 24 }} />
      </div>
    );
  }

  const { post, more } = data;
  const paragraphs = String(post.body || '').split(/\n{2,}/).filter(Boolean);

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div style={{ maxWidth: '48rem' }}>
            <div className="breadcrumbs">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to="/journal">Journal</Link>
              <span>/</span>
              <span>{post.category}</span>
            </div>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3.1rem)', maxWidth: '24ch' }}>{post.title}</h1>
            <div className="journal-card__meta" style={{ marginTop: 16 }}>
              <span>{post.author}</span>
              <span aria-hidden="true">·</span>
              <span>{shortDate(post.publishedAt)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="article-hero">
        <img src={post.image} alt={post.title} />
      </div>

      <div className="article-layout">
        <div className="prose">
          {paragraphs.map((paragraph, index) => (
            <Paragraph key={index} text={paragraph} />
          ))}
        </div>

        <aside className="article-aside">
          <h4>More from the journal</h4>
          {more.map((item) => (
            <Link key={item.slug} to={`/journal/${item.slug}`}>
              {item.title}
              <span>{item.category}</span>
            </Link>
          ))}
          <Link to="/shop" className="btn btn--primary btn--sm" style={{ marginTop: 4 }}>
            Shop the collection <Icon.ArrowRight />
          </Link>
        </aside>
      </div>
    </div>
  );
}
