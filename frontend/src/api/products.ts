import { apiClient, type ApiResponse, unwrap } from './client';
import type { Product, StockMovement, MovementType } from '../types';

type Meta = { page: number; limit: number; total: number };

export async function listProducts(params: {
  page: number;
  limit: number;
  search?: string;
  category?: string;
}): Promise<{ items: Product[]; meta: Meta }> {
  const response = await apiClient.get<ApiResponse<Product[]>>('/products', {
    params: { page: params.page, limit: params.limit, search: params.search, category: params.category },
  });
  const items = unwrap(response.data);
  const meta =
    (response.data.success ? (response.data.meta as Meta | undefined) : undefined) ?? ({ page: params.page, limit: params.limit, total: items.length } as Meta);
  return { items, meta };
}

export async function getProduct(id: number): Promise<Product> {
  const response = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  return unwrap(response.data);
}

export type UpsertProduct = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>;

export async function createProduct(input: UpsertProduct): Promise<Product> {
  const response = await apiClient.post<ApiResponse<Product>>('/products', input);
  return unwrap(response.data);
}

export async function updateProduct(id: number, input: UpsertProduct): Promise<Product> {
  const response = await apiClient.put<ApiResponse<Product>>(`/products/${id}`, input);
  return unwrap(response.data);
}

export async function listStockMovements(productId?: number): Promise<StockMovement[]> {
  const response = await apiClient.get<ApiResponse<StockMovement[]>>('/products/stock-movements', {
    params: { productId },
  });
  return unwrap(response.data);
}

export async function recordStockMovement(input: {
  productId: number;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
}): Promise<StockMovement> {
  const response = await apiClient.post<ApiResponse<StockMovement>>('/products/stock-movements', input);
  return unwrap(response.data);
}

