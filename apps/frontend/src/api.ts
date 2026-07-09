import axios from 'axios';
import type { ApiEnvelope, Challan, ChallanInput, Customer, CustomerInput, ListResponse, Product, ProductInput, RegisterInput, StockMovement } from './types';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api',
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message || 'An unknown error occurred';
      const friendlyMessage = friendlyErrorMessage(message);
      error.message = friendlyMessage;
    }
    return Promise.reject(error);
  }
);

const friendlyErrorMessage = (message: string) => {
  const lowered = message.toLowerCase();
  if (lowered.includes('unknown database')) return 'Database is not ready yet. Ask the admin to create and seed the erp_crm database.';
  if (lowered.includes('access denied')) return 'Database login failed. Please check the backend database credentials.';
  if (lowered.includes('could not connect to the database server')) return 'Backend cannot reach MySQL right now. Start MySQL and try again.';
  if (lowered.includes('could not connect')) return 'Backend cannot reach the server. Please try again in a moment.';
  return message;
};

// The api object with specific methods
export const apiMethods = {
  login: (email: string, password: string) =>
    api.post<ApiEnvelope<import('./types').LoginResponse>>('/auth/login', { email, password }).then((res) => res.data.data),
  register: (input: RegisterInput) =>
    api.post<ApiEnvelope<import('./types').LoginResponse>>('/auth/register', input).then((res) => res.data.data),
  me: () => api.get<ApiEnvelope<import('./types').AuthUser>>('/auth/me').then((res) => res.data.data),
  
  customers: (params: { search?: string; status?: string; page?: number; limit?: number } = {}) =>
    api.get<ApiEnvelope<ListResponse<Customer>>>('/customers', { params }),
  customer: (id: number) => api.get<ApiEnvelope<Customer>>(`/customers/${id}`).then(res => res.data),
  createCustomer: (input: CustomerInput) => api.post<ApiEnvelope<Customer>>('/customers', input).then(res => res.data.data),
  updateCustomer: (id: number, input: CustomerInput) => api.put<ApiEnvelope<Customer>>(`/customers/${id}`, input).then(res => res.data.data),
  addCustomerNote: (id: number, note: string) => api.post<ApiEnvelope<Customer>>(`/customers/${id}/notes`, { note }).then(res => res.data.data),

  products: (params: { search?: string; category?: string; page?: number; limit?: number } = {}) =>
    api.get<ApiEnvelope<ListResponse<Product>>>('/products', { params }),
  product: (id: number) => api.get<ApiEnvelope<Product>>(`/products/${id}`).then(res => res.data),
  createProduct: (input: ProductInput) => api.post<ApiEnvelope<Product>>('/products', input).then(res => res.data.data),
  updateProduct: (id: number, input: ProductInput) => api.put<ApiEnvelope<Product>>(`/products/${id}`, input).then(res => res.data.data),
  
  stockMovements: (productId?: number) => api.get<ApiEnvelope<StockMovement[]>>('/products/stock-movements', { params: { productId } }).then(res => res.data.data),
  
  challans: () => api.get<ApiEnvelope<Challan[]>>('/challans').then(res => res.data.data),
  challan: (id: number) => api.get<ApiEnvelope<Challan>>(`/challans/${id}`).then(res => res.data),
  createChallan: (input: ChallanInput) => api.post<ApiEnvelope<Challan>>('/challans', input).then(res => res.data.data),
  updateChallan: (id: number, input: ChallanInput) => api.put<ApiEnvelope<Challan>>(`/challans/${id}`, input).then(res => res.data.data),
};
