export type UserRole = 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';

export type CustomerType = 'Retail' | 'Wholesale' | 'Distributor';
export type CustomerStatus = 'Lead' | 'Active' | 'Inactive';
export type ChallanStatus = 'Draft' | 'Confirmed' | 'Cancelled';
export type MovementType = 'IN' | 'OUT';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}
