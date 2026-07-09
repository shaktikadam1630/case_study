export type UserRole = 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';
export type CustomerType = 'Retail' | 'Wholesale' | 'Distributor';
export type CustomerStatus = 'Lead' | 'Active' | 'Inactive';
export type ChallanStatus = 'Draft' | 'Confirmed' | 'Cancelled';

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

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: PaginationMeta;
  message?: string;
}

export interface ListResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface Customer {
  id: number;
  customerName: string;
  mobileNumber: string;
  email: string;
  businessName: string;
  gstNumber?: string;
  customerType: CustomerType;
  address: string;
  status: CustomerStatus;
  followUpDate?: string;
  notes: Array<{ id: number; note: string; createdBy: string; createdAt: string }>;
}

export interface CustomerInput {
  customerName: string;
  mobileNumber: string;
  email: string;
  businessName: string;
  gstNumber?: string;
  customerType: CustomerType;
  address: string;
  status: CustomerStatus;
  followUpDate?: string;
}

export interface Product {
  id: number;
  productName: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minimumStockAlertQuantity: number;
  location: string;
}

export interface ProductInput {
  productName: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minimumStockAlertQuantity: number;
  location: string;
}

export interface ChallanItem {
  productId: number;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ChallanInput {
  customerId: number;
  status: ChallanStatus;
  items: Array<{ productId: number; quantity: number }>;
}

export interface StockMovement {
  id: number;
  productId: number;
  productName: string;
  quantityChanged: number;
  movementType: 'IN' | 'OUT';
  reason: string;
  createdBy: string;
  timestamp: string;
}

export interface Challan {
  id: number;
  challanNumber: string;
  customerId: number;
  customerName: string;
  items: ChallanItem[];
  totalQuantity: number;
  status: ChallanStatus;
  createdBy: string;
  createdAt: string;
}
