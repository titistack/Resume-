import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { money, shortDate, statusClass } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  useDocumentTitle('سفارش‌ها · استودیو');
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/admin/orders')
      .then((data) => setOrders(data.orders))
      .catch((error) => toast(error.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setStatus = async (order, status) => {
    try {
      await api(`/admin/orders/${order.id}`, { method: 'PATCH', body: { status } });
      setOrders((current) => current.map((item) => (item.id === order.id ? { ...item, status } : item)));
      toast(`وضعیت سفارش ${order.reference} به‌روزرسانی شد`, 'success');
    } catch (error) {
      toast(error.message);
    }
  };

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>سفارش‌ها</h1>
          <p>تأیید، ارسال و نهایی‌کردن سفارش‌های جدید.</p>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>شماره سفارش</th>
                <th>مشتری</th>
                <th>اقلام</th>
                <th>روش ارسال</th>
                <th>مبلغ</th>
                <th>وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="small muted">
                    در حال بارگذاری…
                  </td>
                </tr>
              )}
              {!loading && orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="small muted">
                    هنوز سفارشی ثبت نشده است.
                  </td>
                </tr>
              )}
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.reference}</strong>
                    <div className="small muted">{shortDate(order.createdAt)}</div>
                  </td>
                  <td>
                    {order.name}
                    <div className="small muted">{order.email}</div>
                  </td>
                  <td>{order.itemCount}</td>
                  <td>
                    {order.deliveryMethod}
                    <div className="small muted">{order.paymentMethod}</div>
                  </td>
                  <td>{money(order.total)}</td>
                  <td>
                    <div className="row-gap" style={{ gap: 8 }}>
                      <span className={statusClass(order.status)}>{order.status}</span>
                      <select
                        className="select"
                        style={{ minHeight: 32, fontSize: '0.6875rem' }}
                        value={order.status}
                        onChange={(event) => setStatus(order, event.target.value)}
                        aria-label={`تغییر وضعیت سفارش ${order.reference}`}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {{ pending: 'در انتظار', confirmed: 'تأیید شده', shipped: 'ارسال شده', delivered: 'تحویل شده', cancelled: 'لغو شده' }[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
