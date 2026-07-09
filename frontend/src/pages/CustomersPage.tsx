import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Customer, CustomerStatus } from '../types';
import { listCustomers } from '../api/customers';

const statuses: Array<CustomerStatus | 'All'> = ['All', 'Lead', 'Active', 'Inactive'];

export function CustomersPage() {
  const [items, setItems] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<(typeof statuses)[number]>('All');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [limit, total]);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    void (async () => {
      try {
        const res = await listCustomers({
          page,
          limit,
          search: search.trim() || undefined,
          status: status === 'All' ? undefined : status,
        });
        setItems(res.items);
        setTotal(res.meta.total);
      } catch (e: any) {
        setError(String(e?.message ?? 'Failed to load customers'));
      } finally {
        setIsLoading(false);
      }
    })();
  }, [limit, page, search, status]);

  return (
    <div>
      <div className="pageHeader">
        <h2>Customers</h2>
        <div className="actionsRow">
          <Link to="/customers/new" className="button buttonPrimary">
            Add Customer
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="field" style={{ flex: '1 1 280px' }}>
            <label>Search</label>
            <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, business, mobile, email" />
          </div>
          <div className="field">
            <label>Status</label>
            <select className="select" value={status} onChange={(e) => setStatus(e.target.value as any)}>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? <div className="errorBox">{error}</div> : null}
        {isLoading ? <p className="muted">Loading…</p> : null}

        <table className="table" aria-label="Customers table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Business</th>
              <th>Mobile</th>
              <th>Status</th>
              <th>Follow-up</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td>
                  <Link to={`/customers/${c.id}`}>{c.customerName}</Link>
                </td>
                <td>{c.businessName}</td>
                <td>{c.mobileNumber}</td>
                <td>
                  <span className="pill">{c.status}</span>
                </td>
                <td>{c.followUpDate ?? '-'}</td>
                <td style={{ textAlign: 'right' }}>
                  <Link className="button" to={`/customers/${c.id}/edit`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {items.length === 0 && !isLoading ? (
              <tr>
                <td colSpan={6} className="muted">
                  No customers found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        <div className="pagination">
          <div className="pageInfo">
            Page {page} of {totalPages} • Total {total}
          </div>
          <div className="actionsRow">
            <button className="button" type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              Prev
            </button>
            <button className="button" type="button" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

