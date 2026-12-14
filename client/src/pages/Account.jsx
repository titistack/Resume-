import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { money, shortDate, statusClass } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from '../components/icons.jsx';

const TABS = [
  { id: 'orders', label: 'سفارش‌ها' },
  { id: 'profile', label: 'پروفایل' },
  { id: 'addresses', label: 'آدرس‌ها' },
];

export default function Account() {
  useDocumentTitle('حساب کاربری شما');
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'orders';

  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [address, setAddress] = useState({ label: 'Home', name: user?.name || '', line1: '', city: '', postal: '', phone: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/orders')
      .then((data) => setOrders(data.orders))
      .catch(() => {});
    api('/account/addresses')
      .then((data) => setAddresses(data.addresses))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) setProfile({ name: user.name || '', phone: user.phone || '' });
  }, [user]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await updateProfile(profile);
      toast('پروفایل به‌روزرسانی شد', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api('/auth/password', { method: 'POST', body: password });
      setPassword({ currentPassword: '', newPassword: '' });
      toast('رمز عبور تغییر کرد', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const addAddress = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await api('/account/addresses', { method: 'POST', body: address });
      setAddresses((current) => [data.address, ...current]);
      setAddress({ label: 'Home', name: user?.name || '', line1: '', city: '', postal: '', phone: '' });
      toast('آدرس ذخیره شد', 'success');
    } catch (error) {
      toast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const removeAddress = async (id) => {
    await api(`/account/addresses/${id}`, { method: 'DELETE' });
    setAddresses((current) => current.filter((item) => item.id !== id));
  };

  const signOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="container">
      <div className="page-head">
        <div className="page-head__inner">
          <div>
            <div className="breadcrumbs">
              <Link to="/">خانه</Link>
              <span>/</span>
              <span>حساب کاربری</span>
            </div>
            <h1>سلام، {user?.name?.split(' ')[0] || 'دوست عزیز'}</h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            سفارش‌ها، جزئیات ارسال و آثاری را که ذخیره کرده‌اید از همین‌جا مدیریت کنید.
          </p>
        </div>
      </div>

      <div className="account">
        <nav className="account-nav" aria-label="بخش‌های حساب کاربری">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? 'is-active' : ''}
              onClick={() => setParams({ tab: item.id }, { replace: true })}
            >
              {item.label}
            </button>
          ))}
          <Link to="/wishlist" className="btn btn--ghost btn--sm" style={{ marginTop: 8 }}>
            <Icon.Heart /> علاقه‌مندی‌ها
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="btn btn--ghost btn--sm">
              <Icon.Grid /> مدیریت استودیو
            </Link>
          )}
          <button type="button" onClick={signOut} style={{ marginTop: 8, color: '#8f3a30' }}>
            <Icon.Logout /> خروج
          </button>
        </nav>

        <div className="account-panel">
          {tab === 'orders' && (
            <>
              <div className="panel-head">
                <h2>سفارش‌های شما</h2>
                <span className="small muted">{orders.length} سفارش</span>
              </div>
              {orders.length === 0 ? (
                <div className="empty-state">
                  <Icon.Box style={{ width: 26, height: 26 }} />
                  <h3>هنوز سفارشی ثبت نشده است</h3>
                  <p className="small muted">به‌محض ثبت سفارش، اینجا همراه با وضعیت آن نمایش داده می‌شود.</p>
                  <Link to="/shop" className="btn btn--primary btn--sm">
                    مشاهده مجموعه
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div className="order-card" key={order.id}>
                    <div>
                      <div className="order-card__ref">{order.reference}</div>
                      <div className="order-card__meta">
                        {shortDate(order.createdAt)} · {order.itemCount} قلم
                      </div>
                    </div>
                    <span className={statusClass(order.status)}>{order.status}</span>
                    <div style={{ textAlign: 'right' }}>
                      <div className="order-card__ref">{money(order.total)}</div>
                      <div className="order-card__meta">شیوه تحویل: {order.deliveryMethod}</div>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {tab === 'profile' && (
            <>
              <div className="panel-head">
                <h2>پروفایل</h2>
              </div>
              <form className="form-grid" onSubmit={saveProfile} style={{ maxWidth: 620 }}>
                <div className="field">
                  <label htmlFor="p-name">نام و نام خانوادگی</label>
                  <input
                    id="p-name"
                    className="input"
                    value={profile.name}
                    onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="p-phone">شماره تماس</label>
                  <input
                    id="p-phone"
                    className="input"
                    value={profile.phone}
                    onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="p-email">ایمیل</label>
                  <input id="p-email" className="input" value={user?.email || ''} disabled />
                  <span className="field__hint">ایمیل شما برای ارسال تأییدیه سفارش‌ها استفاده می‌شود.</span>
                </div>
                <div className="field field--full">
                  <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
                    ذخیره تغییرات
                  </button>
                </div>
              </form>

              <div className="panel-head" style={{ marginTop: 12 }}>
                <h2>رمز عبور</h2>
              </div>
              <form className="form-grid" onSubmit={savePassword} style={{ maxWidth: 620 }}>
                <div className="field">
                  <label htmlFor="p-current">رمز عبور فعلی</label>
                  <input
                    id="p-current"
                    type="password"
                    className="input"
                    value={password.currentPassword}
                    onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="p-new">رمز عبور جدید</label>
                  <input
                    id="p-new"
                    type="password"
                    className="input"
                    value={password.newPassword}
                    onChange={(event) => setPassword({ ...password, newPassword: event.target.value })}
                    minLength={8}
                    required
                  />
                </div>
                <div className="field field--full">
                  <button type="submit" className="btn btn--ghost" style={{ justifySelf: 'start' }} disabled={busy}>
                    تغییر رمز عبور
                  </button>
                </div>
              </form>
            </>
          )}

          {tab === 'addresses' && (
            <>
              <div className="panel-head">
                <h2>آدرس‌ها</h2>
                <span className="small muted">{addresses.length} آدرس ذخیره‌شده</span>
              </div>
              <div className="stack-12">
                {addresses.length === 0 && <p className="small muted">هنوز آدرسی ذخیره نشده است.</p>}
                {addresses.map((item) => (
                  <div className="order-card" key={item.id} style={{ gridTemplateColumns: '1fr auto' }}>
                    <div>
                      <div className="order-card__ref">{item.label}</div>
                      <div className="order-card__meta">
                        {item.name} · {item.line1}، {item.city} {item.postal}
                        {item.phone ? ` · ${item.phone}` : ''}
                      </div>
                    </div>
                    <button type="button" className="text-btn" onClick={() => removeAddress(item.id)}>
                      حذف
                    </button>
                  </div>
                ))}
              </div>

              <form className="form-grid" onSubmit={addAddress} style={{ maxWidth: 700, marginTop: 8 }}>
                <div className="field">
                  <label htmlFor="a-label">برچسب</label>
                  <input
                    id="a-label"
                    className="input"
                    value={address.label}
                    onChange={(event) => setAddress({ ...address, label: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="a-name">گیرنده</label>
                  <input
                    id="a-name"
                    className="input"
                    value={address.name}
                    onChange={(event) => setAddress({ ...address, name: event.target.value })}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="a-line1">نشانی</label>
                  <input
                    id="a-line1"
                    className="input"
                    value={address.line1}
                    onChange={(event) => setAddress({ ...address, line1: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="a-city">شهر</label>
                  <input
                    id="a-city"
                    className="input"
                    value={address.city}
                    onChange={(event) => setAddress({ ...address, city: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="a-postal">کد پستی</label>
                  <input
                    id="a-postal"
                    className="input"
                    value={address.postal}
                    onChange={(event) => setAddress({ ...address, postal: event.target.value })}
                  />
                </div>
                <div className="field field--full">
                  <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
                    ذخیره آدرس
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
