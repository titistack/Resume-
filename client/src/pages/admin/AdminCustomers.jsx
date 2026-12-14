import { useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { money, shortDate } from '../../lib/format.js';
import { useDocumentTitle } from '../../lib/useDocumentTitle.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminCustomers() {
  useDocumentTitle('مشتریان · استودیو');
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
          <h1>مشتریان</h1>
          <p>{customers.length} حساب کاربری ثبت‌شده.</p>
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>نام</th>
                <th>ایمیل</th>
                <th>شماره تماس</th>
                <th>تعداد سفارش</th>
                <th>مجموع خرید</th>
                <th>تاریخ عضویت</th>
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
              {!loading && customers.length === 0 && (
                <tr>
                  <td colSpan={6} className="small muted">
                    هنوز مشتری ثبت نشده است.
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
