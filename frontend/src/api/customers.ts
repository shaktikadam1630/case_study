import { apiClient, type ApiResponse, ApiClientError, unwrap } from './client';
import type { Customer, CustomerStatus } from '../types';

type Meta = { page: number; limit: number; total: number };

export async function listCustomers(params: {
  page: number;
  limit: number;
  search?: string;
  status?: CustomerStatus;
}): Promise<{ items: Customer[]; meta: Meta }> {
  try {
    const response = await apiClient.get<ApiResponse<Customer[]>>('/customers', {
      params: { page: params.page, limit: params.limit, search: params.search, status: params.status },
    });
    const items = unwrap(response.data);
    const meta = (response.data.success ? (response.data.meta as Meta | undefined) : undefined) ?? {
      page: params.page,
      limit: params.limit,
      total: items.length,
    };
    return { items, meta };
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'response' in err) {
      const res = (err as { response?: { status?: number; data?: any } }).response;
      throw new ApiClientError(Number(res?.status ?? 500), String(res?.data?.message ?? 'Request failed'));
    }
    throw err;
  }
}

export async function getCustomer(id: number): Promise<Customer> {
  const response = await apiClient.get<ApiResponse<Customer>>(`/customers/${id}`);
  return unwrap(response.data);
}

export type UpsertCustomer = Omit<
  Customer,
  'id' | 'notes' | 'createdAt' | 'updatedAt' | 'gstNumber' | 'followUpDate'
> & { gstNumber?: string; followUpDate?: string };

export async function createCustomer(input: UpsertCustomer): Promise<Customer> {
  const response = await apiClient.post<ApiResponse<Customer>>('/customers', input);
  return unwrap(response.data);
}

export async function updateCustomer(id: number, input: UpsertCustomer): Promise<Customer> {
  const response = await apiClient.put<ApiResponse<Customer>>(`/customers/${id}`, input);
  return unwrap(response.data);
}

export async function addCustomerNote(customerId: number, note: string): Promise<Customer> {
  const response = await apiClient.post<ApiResponse<Customer>>(`/customers/${customerId}/notes`, { note });
  return unwrap(response.data);
}

