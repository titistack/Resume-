import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api.js';
import { money, shortDate, statusClass } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';

export default function Dashboard() {
  useDocumentTitle('Studio dashboard');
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
          <h1>Dashboard</h1>
          <p>Revenue, orders and stock at a glance.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <span>Revenue</span>
          <strong>{money(stats.revenue)}</strong>
          <small>Excluding cancelled orders</small>
        </div>
        <div className="stat-card">
          <span>Orders</span>
          <strong>{stats.orders}</strong>
          <small>{stats.recentOrders.length} most recent listed below</small>
        </div>
        <div className="stat-card">
          <span>Products</span>
          <strong>{stats.products}</strong>
          <small>{stats.lowStock} low stock · {stats.outOfStock} sold out</small>
        </div>
        <div className="stat-card">
          <span>Customers</span>
          <strong>{stats.customers}</strong>
          <small>Registered accounts</small>
        </div>
      </div>

      <div className="admin-split">
        <div className="panel">
          <div className="panel__head">
            <h3>Recent orders</h3>
            <Link to="/admin/orders" className="link-arrow">
              All orders
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <div className="panel__body small muted">No orders yet.</div>
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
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
            <h3>Best sellers</h3>
          </div>
          <div className="panel__body stack-12">
            {stats.topProducts.length === 0 && <span className="small muted">Sales will appear here.</span>}
            {stats.topProducts.map((item) => (
              <div className="summary-row" key={item.name}>
                <span>{item.name}</span>
                <strong>{item.sold} sold</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {(stats.lowStock > 0 || stats.outOfStock > 0) && (
        <div className="alert alert--info">
          <span>
            {stats.outOfStock} product{stats.outOfStock === 1 ? ' is' : 's are'} sold out and {stats.lowStock} have
            fewer than six units left.{' '}
            <Link to="/admin/products" style={{ textDecoration: 'underline' }}>
              Review stock
            </Link>
          </span>
        </div>
      )}
    </>
  );
}
