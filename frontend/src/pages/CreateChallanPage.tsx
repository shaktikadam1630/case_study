import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { ChallanStatus, Customer, Product } from '../types';
import { listCustomers } from '../api/customers';
import { listProducts } from '../api/products';
import { createChallan } from '../api/challans';

const statuses: ChallanStatus[] = ['Draft', 'Confirmed'];

type ItemRow = { productId: number; quantity: number };

export function CreateChallanPage() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState<number>(0);
  const [status, setStatus] = useState<ChallanStatus>('Draft');
  const [items, setItems] = useState<ItemRow[]>([{ productId: 0, quantity: 1 }]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    void (async () => {
      try {
        const c = await listCustomers({ page: 1, limit: 100 });
        const p = await listProducts({ page: 1, limit: 200 });
        setCustomers(c.items);
        setProducts(p.items);
        if (c.items.length) setCustomerId(c.items[0]!.id);
        if (p.items.length) setItems([{ productId: p.items[0]!.id, quantity: 1 }]);
      } catch (e: any) {
        setError(String(e?.message ?? 'Failed to load form data'));
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const canSave = useMemo(() => {
    if (isSaving || isLoading) return false;
    if (!customerId) return false;
    if (!items.length) return false;
    for (const it of items) {
      if (!it.productId) return false;
      if (!Number.isInteger(it.quantity) || it.quantity <= 0) return false;
    }
    const ids = new Set(items.map((i) => i.productId));
    if (ids.size !== items.length) return false;
    return true;
  }, [customerId, isLoading, isSaving, items]);

  const onAddRow = () => {
    const first = products[0]?.id ?? 0;
    setItems((prev) => [...prev, { productId: first, quantity: 1 }]);
  };

  const onRemoveRow = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await createChallan({
        customerId,
        status,
        items: items.map((it) => ({ productId: it.productId, quantity: it.quantity })),
      });
      navigate('/challans', { replace: true });
    } catch (e: any) {
      setError(String(e?.message ?? 'Failed to create challan'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="pageHeader">
        <h2>Create Challan</h2>
        <div className="actionsRow">
          <Link className="button" to="/challans">
            Back
          </Link>
        </div>
      </div>

      {error ? <div className="errorBox" style={{ marginBottom: 12 }}>{error}</div> : null}
      {isLoading ? <p className="muted">Loading…</p> : null}

      <div className="card">
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <div className="toolbar">
            <div className="field" style={{ flex: '1 1 280px' }}>
              <label>Customer</label>
              <select className="select" value={customerId} onChange={(e) => setCustomerId(Number(e.target.value))}>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.customerName} • {c.businessName}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Status</label>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value as ChallanStatus)}>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="pageHeader" style={{ marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>Products</h3>
              <div className="actionsRow">
                <button className="button" type="button" onClick={onAddRow} disabled={!products.length}>
                  Add Product
                </button>
              </div>
            </div>

            <table className="table" aria-label="Challan items">
              <thead>
                <tr>
                  <th style={{ width: '60%' }}>Product</th>
                  <th>Quantity</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((it, idx) => (
                  <tr key={idx}>
                    <td>
                      <select
                        className="select"
                        style={{ width: '100%' }}
                        value={it.productId}
                        onChange={(e) =>
                          setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, productId: Number(e.target.value) } : row)))
                        }
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.productName} ({p.sku}) • Stock {p.currentStock}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        className="input"
                        type="number"
                        value={it.quantity}
                        onChange={(e) =>
                          setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, quantity: Number(e.target.value) } : row)))
                        }
                      />
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="button" type="button" onClick={() => onRemoveRow(idx)} disabled={items.length <= 1}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="muted" style={{ marginTop: 8 }}>
              Confirmed challans reduce stock. If stock is insufficient, the API will return an error.
            </p>
          </div>

          <div className="actionsRow">
            <button className="button buttonPrimary" type="submit" disabled={!canSave}>
              {isSaving ? 'Creating…' : 'Create Challan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

