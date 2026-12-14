import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { Icon } from '../components/icons.jsx';

export default function NotFound() {
  useDocumentTitle('صفحه پیدا نشد');

  return (
    <div className="container">
      <div className="not-found">
        <span className="display">404</span>
        <span className="eyebrow">صفحه پیدا نشد</span>
        <h1 className="h2">این اتاق وجود ندارد</h1>
        <p className="lede" style={{ maxWidth: '42ch' }}>
          صفحه‌ای که دنبالش بودید شاید جابه‌جا شده باشد. مجموعه فقط یک کلیک دورتر است.
        </p>
        <div className="row-gap" style={{ justifyContent: 'center' }}>
          <Link to="/" className="btn btn--primary">
            بازگشت به خانه
          </Link>
          <Link to="/shop" className="btn btn--ghost">
            مشاهده مجموعه <Icon.ArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
