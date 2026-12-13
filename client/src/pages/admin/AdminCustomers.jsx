import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { money, shortDate } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminCustomers() {
  useDocumentTitle('Customers · Studio');
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/admin/customers')
      .then((data) => setCustomers(data.customers))
      .catch((error) => toast(error.message))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Customers</h1>
          <p>{customers.length} registered accounts.</p>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Orders</th>
                <th>Spent</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="small muted">
                    Loading…
                  </td>
                </tr>
              )}
              {!loading && customers.length === 0 && (
                <tr>
                  <td colSpan={6} className="small muted">
                    No customers yet.
                  </td>
                </tr>
              )}
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <strong>{customer.name}</strong>
                  </td>
                  <td>{customer.email}</td>
                  <td>{customer.phone || '—'}</td>
                  <td>{customer.order_count}</td>
                  <td>{money(customer.spent)}</td>
                  <td className="small muted">{shortDate(customer.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
