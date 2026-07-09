export type UserRole = 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';

export type AuthUser = {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
};

export type CustomerType = 'Retail' | 'Wholesale' | 'Distributor';
export type CustomerStatus = 'Lead' | 'Active' | 'Inactive';

export type CustomerNote = {
  id: number;
  note: string;
  createdBy: string;
  createdAt: string;
};

export type Customer = {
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
  notes?: CustomerNote[];
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: number;
  productName: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minimumStockAlertQuantity: number;
  location: string;
  createdAt: string;
  updatedAt: string;
};

export type MovementType = 'IN' | 'OUT';
export type StockMovement = {
  id: number;
  productId: number;
  productName: string;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
  createdBy: string;
  timestamp: string;
};

export type ChallanStatus = 'Draft' | 'Confirmed' | 'Cancelled';
export type ChallanItem = {
  productId: number;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};
export type Challan = {
  id: number;
  challanNumber: string;
  customerId: number;
  customerName: string;
  items: ChallanItem[];
  totalQuantity: number;
  status: ChallanStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

