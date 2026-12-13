import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { money, shortDate, statusClass } from '../lib/format.js';
import { useDocumentTitle } from '../lib/useDocumentTitle.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from '../components/icons.jsx';

const TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'profile', label: 'Profile' },
  { id: 'addresses', label: 'Addresses' },
];

export default function Account() {
  useDocumentTitle('Your account');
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
      toast('Profile updated', 'success');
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
      toast('Password changed', 'success');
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
      toast('Address saved', 'success');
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
              <Link to="/">Home</Link>
              <span>/</span>
              <span>Account</span>
            </div>
            <h1>Hello, {user?.name?.split(' ')[0] || 'there'}</h1>
          </div>
          <p className="lede" style={{ maxWidth: '34ch' }}>
            Manage your orders, delivery details and the pieces you have saved.
          </p>
        </div>
      </div>

      <div className="account">
        <nav className="account-nav" aria-label="Account sections">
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
            <Icon.Heart /> Wishlist
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="btn btn--ghost btn--sm">
              <Icon.Grid /> Studio admin
            </Link>
          )}
          <button type="button" onClick={signOut} style={{ marginTop: 8, color: '#8f3a30' }}>
            <Icon.Logout /> Sign out
          </button>
        </nav>

        <div className="account-panel">
          {tab === 'orders' && (
            <>
              <div className="panel-head">
                <h2>Your orders</h2>
                <span className="small muted">{orders.length} order{orders.length === 1 ? '' : 's'}</span>
              </div>
              {orders.length === 0 ? (
                <div className="empty-state">
                  <Icon.Box style={{ width: 26, height: 26 }} />
                  <h3>No orders yet</h3>
                  <p className="small muted">When you place an order it will appear here with its status.</p>
                  <Link to="/shop" className="btn btn--primary btn--sm">
                    Shop the collection
                  </Link>
                </div>
              ) : (
                orders.map((order) => (
                  <div className="order-card" key={order.id}>
                    <div>
                      <div className="order-card__ref">{order.reference}</div>
                      <div className="order-card__meta">
                        {shortDate(order.createdAt)} · {order.itemCount} item{order.itemCount === 1 ? '' : 's'}
                      </div>
                    </div>
                    <span className={statusClass(order.status)}>{order.status}</span>
                    <div style={{ textAlign: 'right' }}>
                      <div className="order-card__ref">{money(order.total)}</div>
                      <div className="order-card__meta">{order.deliveryMethod} delivery</div>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {tab === 'profile' && (
            <>
              <div className="panel-head">
                <h2>Profile</h2>
              </div>
              <form className="form-grid" onSubmit={saveProfile} style={{ maxWidth: 620 }}>
                <div className="field">
                  <label htmlFor="p-name">Full name</label>
                  <input
                    id="p-name"
                    className="input"
                    value={profile.name}
                    onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="p-phone">Phone</label>
                  <input
                    id="p-phone"
                    className="input"
                    value={profile.phone}
                    onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="p-email">Email</label>
                  <input id="p-email" className="input" value={user?.email || ''} disabled />
                  <span className="field__hint">Your email is used for order confirmations.</span>
                </div>
                <div className="field field--full">
                  <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
                    Save changes
                  </button>
                </div>
              </form>

              <div className="panel-head" style={{ marginTop: 12 }}>
                <h2>Password</h2>
              </div>
              <form className="form-grid" onSubmit={savePassword} style={{ maxWidth: 620 }}>
                <div className="field">
                  <label htmlFor="p-current">Current password</label>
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
                  <label htmlFor="p-new">New password</label>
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
                    Change password
                  </button>
                </div>
              </form>
            </>
          )}

          {tab === 'addresses' && (
            <>
              <div className="panel-head">
                <h2>Addresses</h2>
                <span className="small muted">{addresses.length} saved</span>
              </div>
              <div className="stack-12">
                {addresses.length === 0 && <p className="small muted">No saved addresses yet.</p>}
                {addresses.map((item) => (
                  <div className="order-card" key={item.id} style={{ gridTemplateColumns: '1fr auto' }}>
                    <div>
                      <div className="order-card__ref">{item.label}</div>
                      <div className="order-card__meta">
                        {item.name} · {item.line1}, {item.city} {item.postal}
                        {item.phone ? ` · ${item.phone}` : ''}
                      </div>
                    </div>
                    <button type="button" className="text-btn" onClick={() => removeAddress(item.id)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <form className="form-grid" onSubmit={addAddress} style={{ maxWidth: 700, marginTop: 8 }}>
                <div className="field">
                  <label htmlFor="a-label">Label</label>
                  <input
                    id="a-label"
                    className="input"
                    value={address.label}
                    onChange={(event) => setAddress({ ...address, label: event.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="a-name">Recipient</label>
                  <input
                    id="a-name"
                    className="input"
                    value={address.name}
                    onChange={(event) => setAddress({ ...address, name: event.target.value })}
                  />
                </div>
                <div className="field field--full">
                  <label htmlFor="a-line1">Street address</label>
                  <input
                    id="a-line1"
                    className="input"
                    value={address.line1}
                    onChange={(event) => setAddress({ ...address, line1: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="a-city">City</label>
                  <input
                    id="a-city"
                    className="input"
                    value={address.city}
                    onChange={(event) => setAddress({ ...address, city: event.target.value })}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="a-postal">Postal code</label>
                  <input
                    id="a-postal"
                    className="input"
                    value={address.postal}
                    onChange={(event) => setAddress({ ...address, postal: event.target.value })}
                  />
                </div>
                <div className="field field--full">
                  <button type="submit" className="btn btn--primary" style={{ justifySelf: 'start' }} disabled={busy}>
                    Save address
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
