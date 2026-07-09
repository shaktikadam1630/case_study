import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { DashboardPage } from './pages/dashboard';
import { CustomersPage } from './pages/customers';
import { ProductsPage } from './pages/products';
import { ChallansPage } from './pages/challans';
import { 
  
 } from './pages/LoginPage';
import { useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { CustomerFormPage } from './pages/CustomerFormPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { ProductFormPage } from './pages/ProductFormPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ChallanListPage } from './pages/ChallanListPage';
import { ChallanDetailPage } from './pages/ChallanDetailPage';

export default function App() {
  const { user, logout } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppShell user={user!} onLogout={logout}>
              <Routes>
                <Route index element={<DashboardPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="customers/new" element={<CustomerFormPage />} />
                <Route path="customers/:id" element={<CustomerDetailPage />} />
                <Route path="customers/:id/edit" element={<CustomerFormPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="products/new"element={<ProductFormPage />} />
                <Route path="products/:id" element={<ProductDetailPage />} />
                <Route path="products/:id/edit" element={<ProductFormPage />} />
                <Route path="challans" element={<ChallanListPage />} />
                <Route path="challans/new" element={<ChallansPage />} />
                <Route path="challans/:id" element={<ChallanDetailPage />} />
                <Route path="challans/:id/edit" element={<ChallansPage />} />
              </Routes>
            </AppShell>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
