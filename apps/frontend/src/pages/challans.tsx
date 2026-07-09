import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { ChallanFormPage } from './ChallanFormPage';
import { ChallanDetailPage } from './ChallanDetailPage';
import { ChallanListPage } from './ChallanListPage';

export function ChallansPage() {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const isNew = location.pathname.endsWith('/new');
  const isEdit = location.pathname.endsWith('/edit');
  const id = params.id ? Number(params.id) : undefined;

  if (isNew || isEdit) {
    return <ChallanFormPage id={id} isEdit={isEdit} onDone={() => navigate('/challans')} />;
  }

  if (id) {
    return <ChallanDetailPage id={id} />;
  }

  return <ChallanListPage />;
}
