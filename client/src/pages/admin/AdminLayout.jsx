import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Icon } from '../../components/icons.jsx';

const LINKS = [
  { to: '/admin', label: 'داشبورد', icon: Icon.Grid, end: true },
  { to: '/admin/products', label: 'محصولات', icon: Icon.Box },
  { to: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Icon.Tag },
  { to: '/admin/orders', label: 'سفارش‌ها', icon: Icon.Truck },
  { to: '/admin/discounts', label: 'کدهای تخفیف', icon: Icon.Sparkle },
  { to: '/admin/customers', label: 'مشتریان', icon: Icon.Users },
  { to: '/admin/posts', label: 'مقالات', icon: Icon.File },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="container">
      <div className="admin">
        <nav className="admin-side" aria-label="مدیریت AURA Studio">
          <span className="admin-side__label">AURA Studio</span>
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => (isActive ? 'is-active' : '')}>
              <link.icon /> {link.label}
            </NavLink>
          ))}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 8, paddingTop: 10 }}>
            <Link to="/" className="small" style={{ padding: '8px 12px', display: 'block', color: 'var(--muted)' }}>
              مشاهده فروشگاه
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="small"
              style={{
                padding: '8px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                color: '#8f3a30',
                background: 'none',
                border: 0,
                cursor: 'pointer',
                width: '100%',
              }}
            >
              <Icon.Logout /> خروج از حساب
            </button>
          </div>
        </nav>
        <div className="admin-main">
          <div className="row-between">
            <div>
              <span className="eyebrow">مدیریت AURA Studio</span>
              <p className="small muted" style={{ marginTop: 4 }}>
                وارد شده به‌عنوان {user?.email}
              </p>
            </div>
            <Link to="/admin/products/new" className="btn btn--primary btn--sm">
              <Icon.Plus /> محصول جدید
            </Link>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
