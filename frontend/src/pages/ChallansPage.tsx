import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Challan } from '../types';
import { cancelChallan, confirmChallan, listChallans } from '../api/challans';

export function ChallansPage() {
  const [items, setItems] = useState<Challan[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [limit, total]);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listChallans({ page, limit });
      setItems(res.items);
      setTotal(res.meta.total);
      if (expanded) {
        const still = res.items.find((c) => c.id === expanded);
        if (!still) setExpanded(null);
      }
    } catch (e: any) {
      setError(String(e?.message ?? 'Failed to load challans'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit]);

  const onConfirm = async (id: number) => {
    setError(null);
    try {
      await confirmChallan(id);
      await load();
    } catch (e: any) {
      setError(String(e?.message ?? 'Confirm failed'));
    }
  };

  const onCancel = async (id: number) => {
    setError(null);
    try {
      await cancelChallan(id);
      await load();
    } catch (e: any) {
      setError(String(e?.message ?? 'Cancel failed'));
    }
  };

  return (
    <div>
      <div className="pageHeader">
        <h2>Challans</h2>
        <div className="actionsRow">
          <Link to="/challans/new" className="button buttonPrimary">
            Create Challan
          </Link>
        </div>
      </div>

      {error ? <div className="errorBox" style={{ marginBottom: 12 }}>{error}</div> : null}

      <div className="card">
        {isLoading ? <p className="muted">Loading…</p> : null}

        <table className="table" aria-label="Challans table">
          <thead>
            <tr>
              <th>Challan #</th>
              <th>Customer</th>
              <th>Total Qty</th>
              <th>Status</th>
              <th>Created</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id}>
                <td>
                  <button className="button" type="button" onClick={() => setExpanded((p) => (p === c.id ? null : c.id))}>
                    {c.challanNumber}
                  </button>
                </td>
                <td>{c.customerName}</td>
                <td>{c.totalQuantity}</td>
                <td>
                  <span className="pill">{c.status}</span>
                </td>
                <td>{new Date(c.createdAt).toLocaleString()}</td>
                <td style={{ textAlign: 'right' }}>
                  {c.status === 'Draft' ? (
                    <div className="actionsRow" style={{ justifyContent: 'flex-end' }}>
                      <button className="button buttonPrimary" type="button" onClick={() => onConfirm(c.id)}>
                        Confirm
                      </button>
                      <button className="button" type="button" onClick={() => onCancel(c.id)}>
                        Cancel
                      </button>
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
            {items.length === 0 && !isLoading ? (
              <tr>
                <td colSpan={6} className="muted">
                  No challans found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        {expanded ? (
          <div style={{ marginTop: 12 }}>
            {(() => {
              const c = items.find((x) => x.id === expanded);
              if (!c) return null;
              return (
                <div className="card" style={{ padding: 12 }}>
                  <div className="muted" style={{ marginBottom: 8 }}>
                    Items for {c.challanNumber}
                  </div>
                  <table className="table" aria-label="Challan items">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Unit Price</th>
                        <th>Qty</th>
                        <th>Line Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.items.map((it) => (
                        <tr key={`${it.productId}-${it.sku}`}>
                          <td>{it.productName}</td>
                          <td>{it.sku}</td>
                          <td>{it.unitPrice.toFixed(2)}</td>
                          <td>{it.quantity}</td>
                          <td>{it.lineTotal.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        ) : null}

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

