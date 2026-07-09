import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { CustomerStatus, CustomerType } from '../types';
import { createCustomer, getCustomer, updateCustomer, type UpsertCustomer } from '../api/customers';

const customerTypes: CustomerType[] = ['Retail', 'Wholesale', 'Distributor'];
const customerStatuses: CustomerStatus[] = ['Lead', 'Active', 'Inactive'];

export function CustomerFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const customerId = id ? Number(id) : null;
  const isEdit = Boolean(customerId);

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<UpsertCustomer>({
    customerName: '',
    mobileNumber: '',
    email: '',
    businessName: '',
    gstNumber: '',
    customerType: 'Retail',
    address: '',
    status: 'Lead',
    followUpDate: '',
  });

  useEffect(() => {
    if (!isEdit || !customerId) return;
    setIsLoading(true);
    setError(null);
    void (async () => {
      try {
        const customer = await getCustomer(customerId);
        setForm({
          customerName: customer.customerName,
          mobileNumber: customer.mobileNumber,
          email: customer.email,
          businessName: customer.businessName,
          gstNumber: customer.gstNumber ?? '',
          customerType: customer.customerType,
          address: customer.address,
          status: customer.status,
          followUpDate: customer.followUpDate ?? '',
        });
      } catch (e: any) {
        setError(String(e?.message ?? 'Failed to load customer'));
      } finally {
        setIsLoading(false);
      }
    })();
  }, [customerId, isEdit]);

  const canSave = useMemo(() => {
    if (isSaving) return false;
    if (!form.customerName.trim()) return false;
    if (!form.mobileNumber.trim()) return false;
    if (!form.email.trim()) return false;
    if (!form.businessName.trim()) return false;
    if (!form.address.trim()) return false;
    return true;
  }, [form, isSaving]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const payload: UpsertCustomer = {
        ...form,
        gstNumber: form.gstNumber?.trim() ? form.gstNumber.trim() : undefined,
        followUpDate: form.followUpDate?.trim() ? form.followUpDate.trim() : undefined,
      };
      const saved = isEdit && customerId ? await updateCustomer(customerId, payload) : await createCustomer(payload);
      navigate(`/customers/${saved.id}`, { replace: true });
    } catch (e: any) {
      setError(String(e?.message ?? 'Save failed'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      <div className="pageHeader">
        <h2>{isEdit ? 'Edit Customer' : 'Add Customer'}</h2>
        <div className="actionsRow">
          <Link className="button" to="/customers">
            Back
          </Link>
        </div>
      </div>

      <div className="card">
        {isLoading ? <p className="muted">Loading…</p> : null}
        {error ? <div className="errorBox">{error}</div> : null}

        <form onSubmit={onSubmit} className="toolbar" style={{ marginBottom: 0 }}>
          <div className="field" style={{ flex: '1 1 260px' }}>
            <label>Customer Name</label>
            <input className="input" value={form.customerName} onChange={(e) => setForm((p) => ({ ...p, customerName: e.target.value }))} />
          </div>

          <div className="field">
            <label>Mobile Number</label>
            <input className="input" value={form.mobileNumber} onChange={(e) => setForm((p) => ({ ...p, mobileNumber: e.target.value }))} />
          </div>

          <div className="field" style={{ flex: '1 1 260px' }}>
            <label>Email</label>
            <input className="input" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
          </div>

          <div className="field" style={{ flex: '1 1 260px' }}>
            <label>Business Name</label>
            <input className="input" value={form.businessName} onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))} />
          </div>

          <div className="field">
            <label>GST Number (optional)</label>
            <input className="input" value={form.gstNumber ?? ''} onChange={(e) => setForm((p) => ({ ...p, gstNumber: e.target.value }))} />
          </div>

          <div className="field">
            <label>Customer Type</label>
            <select className="select" value={form.customerType} onChange={(e) => setForm((p) => ({ ...p, customerType: e.target.value as CustomerType }))}>
              {customerTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Status</label>
            <select className="select" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as CustomerStatus }))}>
              {customerStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Follow-up Date</label>
            <input className="input" type="date" value={form.followUpDate ?? ''} onChange={(e) => setForm((p) => ({ ...p, followUpDate: e.target.value }))} />
          </div>

          <div className="field" style={{ flex: '1 1 100%' }}>
            <label>Address</label>
            <textarea className="textarea" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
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

