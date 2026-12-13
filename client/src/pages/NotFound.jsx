import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function NotFound() {
  useDocumentTitle('Page not found');

  return (
    <div className="container">
      <div className="not-found">
        <span className="display">404</span>
        <span className="eyebrow">Page not found</span>
        <h1 className="h2">This room does not exist</h1>
        <p className="lede" style={{ maxWidth: '42ch' }}>
          The page you were looking for may have moved. The collection is only a click away.
        </p>
        <div className="row-gap" style={{ justifyContent: 'center' }}>
          <Link to="/" className="btn btn--primary">
            Back home
          </Link>
          <Link to="/shop" className="btn btn--ghost">
            Shop the collection <Icon.ArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
