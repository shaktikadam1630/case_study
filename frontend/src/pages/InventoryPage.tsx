import { useEffect, useMemo, useState } from 'react';
import type { MovementType, Product, StockMovement } from '../types';
import { listProducts, listStockMovements, recordStockMovement } from '../api/products';

const movementTypes: MovementType[] = ['IN', 'OUT'];

export function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | 'All'>('All');
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [movement, setMovement] = useState<{ productId: number; quantityChanged: number; movementType: MovementType; reason: string }>(() => ({
    productId: 0,
    quantityChanged: 1,
    movementType: 'IN',
    reason: '',
  }));
  const [isSaving, setIsSaving] = useState(false);

  const canSave = useMemo(() => {
    if (isSaving) return false;
    if (!movement.productId) return false;
    if (!Number.isInteger(movement.quantityChanged) || movement.quantityChanged <= 0) return false;
    if (!movement.reason.trim()) return false;
    return true;
  }, [isSaving, movement]);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const prod = await listProducts({ page: 1, limit: 100 });
      setProducts(prod.items);
      if (!movement.productId && prod.items.length) {
        setMovement((m) => ({ ...m, productId: prod.items[0]!.id }));
      }
      const list = await listStockMovements(selectedProductId === 'All' ? undefined : selectedProductId);
      setMovements(list);
    } catch (e: any) {
      setError(String(e?.message ?? 'Failed to load inventory'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductId]);

  const onRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      await recordStockMovement({
        productId: movement.productId,
        quantityChanged: movement.quantityChanged,
        movementType: movement.movementType,
        reason: movement.reason.trim(),
      });
      setMovement((m) => ({ ...m, reason: '' }));
      await load();
    } catch (e: any) {
      setError(String(e?.message ?? 'Failed to record movement'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="pageHeader">
        <h2>Inventory</h2>
      </div>

      {error ? <div className="errorBox" style={{ marginBottom: 12 }}>{error}</div> : null}

      <div className="card" style={{ marginBottom: 12 }}>
        <h3 style={{ margin: '0 0 10px' }}>Record Stock Movement</h3>
        <form onSubmit={onRecord} className="toolbar" style={{ marginBottom: 0 }}>
          <div className="field" style={{ flex: '1 1 260px' }}>
            <label>Product</label>
            <select className="select" value={movement.productId} onChange={(e) => setMovement((m) => ({ ...m, productId: Number(e.target.value) }))}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.productName} ({p.sku})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Type</label>
            <select className="select" value={movement.movementType} onChange={(e) => setMovement((m) => ({ ...m, movementType: e.target.value as MovementType }))}>
              {movementTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Quantity</label>
            <input className="input" type="number" value={movement.quantityChanged} onChange={(e) => setMovement((m) => ({ ...m, quantityChanged: Number(e.target.value) }))} />
          </div>
          <div className="field" style={{ flex: '2 1 320px' }}>
            <label>Reason</label>
            <input className="input" value={movement.reason} onChange={(e) => setMovement((m) => ({ ...m, reason: e.target.value }))} />
          </div>
          <button className="button buttonPrimary" type="submit" disabled={!canSave}>
            {isSaving ? 'Saving…' : 'Record'}
          </button>
        </form>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="field">
            <label>Filter by product</label>
            <select className="select" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value === 'All' ? 'All' : Number(e.target.value))}>
              <option value="All">All</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.productName} ({p.sku})
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? <p className="muted">Loading…</p> : null}

        <table className="table" aria-label="Stock movements">
          <thead>
            <tr>
              <th>Product</th>
              <th>Type</th>
              <th>Qty</th>
              <th>Reason</th>
              <th>By</th>
              <th>At</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id}>
                <td>{m.productName}</td>
                <td>
                  <span className="pill">{m.movementType}</span>
                </td>
                <td>{m.quantityChanged}</td>
                <td>{m.reason}</td>
                <td>{m.createdBy}</td>
                <td>{new Date(m.timestamp).toLocaleString()}</td>
              </tr>
            ))}
            {movements.length === 0 && !isLoading ? (
              <tr>
                <td colSpan={6} className="muted">
                  No stock movements found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

