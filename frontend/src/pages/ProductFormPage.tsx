import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createProduct, getProduct, updateProduct, type UpsertProduct } from '../api/products';

export function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = id ? Number(id) : null;
  const isEdit = Boolean(productId);

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<UpsertProduct>({
    productName: '',
    sku: '',
    category: '',
    unitPrice: 0,
    currentStock: 0,
    minimumStockAlertQuantity: 0,
    location: '',
  });

  useEffect(() => {
    if (!isEdit || !productId) return;
    setIsLoading(true);
    setError(null);
    void (async () => {
      try {
        const p = await getProduct(productId);
        setForm({
          productName: p.productName,
          sku: p.sku,
          category: p.category,
          unitPrice: p.unitPrice,
          currentStock: p.currentStock,
          minimumStockAlertQuantity: p.minimumStockAlertQuantity,
          location: p.location,
        });
      } catch (e: any) {
        setError(String(e?.message ?? 'Failed to load product'));
      } finally {
        setIsLoading(false);
      }
    })();
  }, [isEdit, productId]);

  const canSave = useMemo(() => {
    if (isSaving) return false;
    if (!form.productName.trim()) return false;
    if (!form.sku.trim()) return false;
    if (!form.category.trim()) return false;
    if (!form.location.trim()) return false;
    if (Number.isNaN(Number(form.unitPrice)) || form.unitPrice < 0) return false;
    if (!Number.isInteger(Number(form.currentStock)) || form.currentStock < 0) return false;
    if (!Number.isInteger(Number(form.minimumStockAlertQuantity)) || form.minimumStockAlertQuantity < 0) return false;
    return true;
  }, [form, isSaving]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const payload: UpsertProduct = {
        ...form,
        productName: form.productName.trim(),
        sku: form.sku.trim(),
        category: form.category.trim(),
        location: form.location.trim(),
      };
      await (isEdit && productId ? updateProduct(productId, payload) : createProduct(payload));
      navigate('/products', { replace: true });
    } catch (e: any) {
      setError(String(e?.message ?? 'Save failed'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="pageHeader">
        <h2>{isEdit ? 'Edit Product' : 'Add Product'}</h2>
        <div className="actionsRow">
          <Link className="button" to="/products">
            Back
          </Link>
        </div>
      </div>

      <div className="card">
        {isLoading ? <p className="muted">Loading…</p> : null}
        {error ? <div className="errorBox">{error}</div> : null}

        <form onSubmit={onSubmit} className="toolbar" style={{ marginBottom: 0 }}>
          <div className="field" style={{ flex: '1 1 260px' }}>
            <label>Product Name</label>
            <input className="input" value={form.productName} onChange={(e) => setForm((p) => ({ ...p, productName: e.target.value }))} />
          </div>
          <div className="field">
            <label>SKU</label>
            <input className="input" value={form.sku} onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))} />
          </div>
          <div className="field">
            <label>Category</label>
            <input className="input" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
          </div>
          <div className="field">
            <label>Unit Price</label>
            <input className="input" type="number" step="0.01" value={form.unitPrice} onChange={(e) => setForm((p) => ({ ...p, unitPrice: Number(e.target.value) }))} />
          </div>
          <div className="field">
            <label>Current Stock</label>
            <input className="input" type="number" value={form.currentStock} onChange={(e) => setForm((p) => ({ ...p, currentStock: Number(e.target.value) }))} />
          </div>
          <div className="field">
            <label>Min Stock Alert Qty</label>
            <input
              className="input"
              type="number"
              value={form.minimumStockAlertQuantity}
              onChange={(e) => setForm((p) => ({ ...p, minimumStockAlertQuantity: Number(e.target.value) }))}
            />
          </div>
          <div className="field" style={{ flex: '1 1 260px' }}>
            <label>Warehouse Location</label>
            <input className="input" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
          </div>

          <div className="actionsRow" style={{ marginTop: 4 }}>
            <button className="button buttonPrimary" type="submit" disabled={!canSave}>
              {isSaving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

