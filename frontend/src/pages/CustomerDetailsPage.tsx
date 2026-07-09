import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Customer } from '../types';
import { addCustomerNote, getCustomer } from '../api/customers';

export function CustomerDetailsPage() {
  const { id } = useParams();
  const customerId = Number(id);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);

  const canAddNote = useMemo(() => !isSavingNote && note.trim().length >= 2, [isSavingNote, note]);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    void (async () => {
      try {
        const c = await getCustomer(customerId);
        setCustomer(c);
      } catch (e: any) {
        setError(String(e?.message ?? 'Failed to load customer'));
      } finally {
        setIsLoading(false);
      }
    })();
  }, [customerId]);

  const onAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingNote(true);
    setError(null);
    try {
      const updated = await addCustomerNote(customerId, note.trim());
      setCustomer(updated);
      setNote('');
    } catch (e: any) {
      setError(String(e?.message ?? 'Failed to add note'));
    } finally {
      setIsSavingNote(false);
    }
  };

  return (
    <div>
      <div className="pageHeader">
        <h2>Customer Details</h2>
        <div className="actionsRow">
          <Link className="button" to="/customers">
            Back
          </Link>
          <Link className="button" to={`/customers/${customerId}/edit`}>
            Edit
          </Link>
        </div>
      </div>

      {error ? <div className="errorBox" style={{ marginBottom: 12 }}>{error}</div> : null}
      {isLoading ? <p className="muted">Loading…</p> : null}

      {customer ? (
        <div className="card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gap: 6 }}>
            <div>
              <strong>{customer.customerName}</strong> <span className="pill">{customer.status}</span>
            </div>
            <div className="muted">{customer.businessName}</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div>
              <div className="muted">Mobile</div>
              <div>{customer.mobileNumber}</div>
            </div>
            <div>
              <div className="muted">Email</div>
              <div>{customer.email}</div>
            </div>
            <div>
              <div className="muted">Customer Type</div>
              <div>{customer.customerType}</div>
            </div>
            <div>
              <div className="muted">GST Number</div>
              <div>{customer.gstNumber ?? '-'}</div>
            </div>
            <div>
              <div className="muted">Follow-up Date</div>
              <div>{customer.followUpDate ?? '-'}</div>
            </div>
          </div>

          <div>
            <div className="muted">Address</div>
            <div>{customer.address}</div>
          </div>

          <div>
            <h3 style={{ margin: '6px 0 8px' }}>Follow-up Notes</h3>
            <form onSubmit={onAddNote} className="toolbar">
              <div className="field" style={{ flex: '1 1 360px' }}>
                <label>New note</label>
                <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add follow-up note" />
              </div>
              <button className="button buttonPrimary" type="submit" disabled={!canAddNote}>
                {isSavingNote ? 'Adding…' : 'Add Note'}
              </button>
            </form>

            <table className="table" aria-label="Customer notes">
              <thead>
                <tr>
                  <th>Note</th>
                  <th>By</th>
                  <th>At</th>
                </tr>
              </thead>
              <tbody>
                {(customer.notes ?? []).map((n) => (
                  <tr key={n.id}>
                    <td>{n.note}</td>
                    <td>{n.createdBy}</td>
                    <td>{new Date(n.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
                {(customer.notes ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={3} className="muted">
                      No notes yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

