import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ProductFormPage } from './ProductFormPage';
import { ProductDetailPage } from './ProductDetailPage';
import { ProductListPage } from './ProductListPage';

export function ProductsPage() {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const isNew = location.pathname.endsWith('/new');
  const isEdit = location.pathname.endsWith('/edit');
  const id = params.id ? Number(params.id) : undefined;

  if (isNew || isEdit) {
    return <ProductFormPage id={id} isEdit={isEdit} onDone={() => navigate('/products')} />;
  }

  if (id) {
    return <ProductDetailPage id={id} />;
  }

  return <ProductListPage />;
}
