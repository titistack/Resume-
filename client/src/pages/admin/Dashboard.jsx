import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { money, shortDate, statusClass } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';

export default function Dashboard() {
  useDocumentTitle('داشبورد مدیریت');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/admin/stats')
      .then(setStats)
      .catch(() => {});
  }, []);

  if (!stats) {
    return (
      <div className="stat-grid">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="skeleton" style={{ height: 104 }} />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>داشبورد</h1>
          <p>درآمد، سفارش‌ها و موجودی در یک نگاه.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span>درآمد</span>
          <strong>{money(stats.revenue)}</strong>
          <small>بدون احتساب سفارش‌های لغوشده</small>
        </div>
        <div className="stat-card">
          <span>سفارش‌ها</span>
          <strong>{stats.orders}</strong>
          <small>{stats.recentOrders.length} سفارش اخیر در ادامه فهرست شده‌اند</small>
        </div>
        <div className="stat-card">
          <span>محصولات</span>
          <strong>{stats.products}</strong>
          <small>{stats.lowStock} موجودی کم · {stats.outOfStock} ناموجود</small>
        </div>
        <div className="stat-card">
          <span>مشتریان</span>
          <strong>{stats.customers}</strong>
          <small>حساب‌های ثبت‌نام‌شده</small>
        </div>
      </div>

      <div className="admin-split">
        <div className="panel">
          <div className="panel__head">
            <h3>سفارش‌های اخیر</h3>
            <Link to="/admin/orders" className="link-arrow">
              همه سفارش‌ها
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <div className="panel__body small muted">هنوز سفارشی ثبت نشده است.</div>
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>شماره سفارش</th>
                    <th>مشتری</th>
                    <th>وضعیت</th>
                    <th style={{ textAlign: 'right' }}>مبلغ کل</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order.reference}>
                      <td>
                        <strong>{order.reference}</strong>
                        <div className="small muted">{shortDate(order.createdAt)}</div>
                      </td>
                      <td>{order.name}</td>
                      <td>
                        <span className={statusClass(order.status)}>{order.status}</span>
                      </td>
                      <td style={{ textAlign: 'right' }}>{money(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel__head">
            <h3>پرفروش‌ترین‌ها</h3>
          </div>
          <div className="panel__body stack-12">
            {stats.topProducts.length === 0 && <span className="small muted">فروش‌ها اینجا نمایش داده می‌شوند.</span>}
            {stats.topProducts.map((item) => (
              <div className="summary-row" key={item.name}>
                <span>{item.name}</span>
                <strong>{item.sold} فروش</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {(stats.lowStock > 0 || stats.outOfStock > 0) && (
        <div className="alert alert--info">
          <span>
            {stats.outOfStock} محصول{stats.outOfStock === 1 ? ' ناموجود است' : ' ناموجود هستند'} و {stats.lowStock} محصول کمتر از شش
            عدد موجودی دارند.{' '}
            <Link to="/admin/products" style={{ textDecoration: 'underline' }}>
              بررسی موجودی
            </Link>
          </span>
        </div>
      )}
    </>
  );
}
