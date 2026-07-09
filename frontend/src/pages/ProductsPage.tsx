import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { listProducts } from '../api/products';

export function ProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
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
        const res = await listProducts({
          page,
          limit,
          search: search.trim() || undefined,
          category: category.trim() || undefined,
        });
        setItems(res.items);
        setTotal(res.meta.total);
      } catch (e: any) {
        setError(String(e?.message ?? 'Failed to load products'));
      } finally {
        setIsLoading(false);
      }
    })();
  }, [category, limit, page, search]);

  return (
    <div>
      <div className="pageHeader">
        <h2>Products</h2>
        <div className="actionsRow">
          <Link to="/products/new" className="button buttonPrimary">
            Add Product
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="field" style={{ flex: '1 1 280px' }}>
            <label>Search</label>
            <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, SKU, location" />
          </div>
          <div className="field">
            <label>Category</label>
            <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Optional" />
          </div>
        </div>

        {error ? <div className="errorBox">{error}</div> : null}
        {isLoading ? <p className="muted">Loading…</p> : null}

        <table className="table" aria-label="Products table">
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Unit Price</th>
              <th>Stock</th>
              <th>Location</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.productName}</td>
                <td>{p.sku}</td>
                <td>{p.category}</td>
                <td>{p.unitPrice.toFixed(2)}</td>
                <td>
                  <span className="pill">
                    {p.currentStock}
                    {p.currentStock <= p.minimumStockAlertQuantity ? ' • Low' : ''}
                  </span>
                </td>
                <td>{p.location}</td>
                <td style={{ textAlign: 'right' }}>
                  <Link className="button" to={`/products/${p.id}/edit`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {items.length === 0 && !isLoading ? (
              <tr>
                <td colSpan={7} className="muted">
                  No products found.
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

