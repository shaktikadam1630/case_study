import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { CustomerFormPage } from './CustomerFormPage';
import { CustomerDetailPage } from './CustomerDetailPage';
import { CustomerListPage } from './CustomerListPage';

export function CustomersPage() {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const isNew = location.pathname.endsWith('/new');
  const isEdit = location.pathname.endsWith('/edit');
  const id = params.id ? Number(params.id) : undefined;

  if (isNew || isEdit) {
    return <CustomerFormPage id={id} isEdit={isEdit} onDone={() => navigate('/customers')} />;
  }

  if (id) {
    return <CustomerDetailPage id={id} />;
  }

  return <CustomerListPage />;
}
