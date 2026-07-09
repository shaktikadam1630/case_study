import { apiClient, type ApiResponse, unwrap } from './client';
import type { Challan, ChallanStatus } from '../types';

type Meta = { page: number; limit: number; total: number };

export async function listChallans(params: { page: number; limit: number }): Promise<{ items: Challan[]; meta: Meta }> {
  const response = await apiClient.get<ApiResponse<Challan[]>>('/challans', { params });
  const items = unwrap(response.data);
  const meta =
    (response.data.success ? (response.data.meta as Meta | undefined) : undefined) ?? ({ page: params.page, limit: params.limit, total: items.length } as Meta);
  return { items, meta };
}

export async function getChallan(id: number): Promise<Challan> {
  const response = await apiClient.get<ApiResponse<Challan>>(`/challans/${id}`);
  return unwrap(response.data);
}

export async function createChallan(input: {
  customerId: number;
  status: ChallanStatus;
  items: Array<{ productId: number; quantity: number }>;
}): Promise<Challan> {
  const response = await apiClient.post<ApiResponse<Challan>>('/challans', input);
  return unwrap(response.data);
}

export async function confirmChallan(id: number): Promise<Challan> {
  const response = await apiClient.patch<ApiResponse<Challan>>(`/challans/${id}/confirm`);
  return unwrap(response.data);
}

export async function cancelChallan(id: number): Promise<Challan> {
  const response = await apiClient.patch<ApiResponse<Challan>>(`/challans/${id}/cancel`);
  return unwrap(response.data);
}

