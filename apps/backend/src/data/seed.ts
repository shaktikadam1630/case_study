import bcrypt from 'bcryptjs';
import type { AuthUser, ChallanStatus, CustomerStatus, CustomerType, MovementType, UserRole } from '../types/shared.js';

export interface UserRecord extends AuthUser {
  passwordHash: string;
}

export interface CustomerRecord {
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
  createdAt: string;
  updatedAt: string;
}

export interface ProductRecord {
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
}

export interface StockMovementRecord {
  id: number;
  productId: number;
  productName: string;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
  createdBy: string;
  timestamp: string;
}

export interface ChallanItemSnapshot {
  productId: number;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ChallanRecord {
  id: number;
  challanNumber: string;
  customerId: number;
  customerName: string;
  items: ChallanItemSnapshot[];
  totalQuantity: number;
  status: ChallanStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

const now = () => new Date().toISOString();
const passwordHash = async (value: string) => bcrypt.hash(value, 10);

const roles: UserRole[] = ['Admin', 'Sales', 'Warehouse', 'Accounts'];

export const initialUsers = async (): Promise<UserRecord[]> => [
  { id: 1, fullName: 'System Admin', email: 'admin@erpcrm.com', role: roles[0], passwordHash: await passwordHash('Admin@123') },
  { id: 2, fullName: 'Sales Lead', email: 'sales@erpcrm.com', role: roles[1], passwordHash: await passwordHash('Sales@123') },
  { id: 3, fullName: 'Warehouse Lead', email: 'warehouse@erpcrm.com', role: roles[2], passwordHash: await passwordHash('Warehouse@123') },
  { id: 4, fullName: 'Accounts Lead', email: 'accounts@erpcrm.com', role: roles[3], passwordHash: await passwordHash('Accounts@123') },
];

export const initialCustomers = (): CustomerRecord[] => [
  {
    id: 1,
    customerName: 'Apex Traders',
    mobileNumber: '9876543210',
    email: 'contact@apextraders.com',
    businessName: 'Apex Traders Pvt Ltd',
    gstNumber: '22AAAAA0000A1Z5',
    customerType: 'Wholesale',
    address: 'Mumbai, Maharashtra',
    status: 'Active',
    followUpDate: now(),
    notes: [{ id: 1, note: 'First lead call completed.', createdBy: 'Sales Lead', createdAt: now() }],
    createdAt: now(),
    updatedAt: now(),
  },
];

export const initialProducts = (): ProductRecord[] => [
  {
    id: 1,
    productName: 'Industrial Cable',
    sku: 'CAB-1001',
    category: 'Electrical',
    unitPrice: 120,
    currentStock: 250,
    minimumStockAlertQuantity: 30,
    location: 'Warehouse A',
    createdAt: now(),
    updatedAt: now(),
  },
  {
    id: 2,
    productName: 'Packing Box',
    sku: 'BOX-2040',
    category: 'Packaging',
    unitPrice: 18,
    currentStock: 1000,
    minimumStockAlertQuantity: 100,
    location: 'Warehouse B',
    createdAt: now(),
    updatedAt: now(),
  },
];

export const initialStockMovements = (): StockMovementRecord[] => [
  {
    id: 1,
    productId: 1,
    productName: 'Industrial Cable',
    quantityChanged: 250,
    movementType: 'IN',
    reason: 'Opening stock',
    createdBy: 'System Admin',
    timestamp: now(),
  },
  {
    id: 2,
    productId: 2,
    productName: 'Packing Box',
    quantityChanged: 1000,
    movementType: 'IN',
    reason: 'Opening stock',
    createdBy: 'System Admin',
    timestamp: now(),
  },
];

export const initialChallans = (): ChallanRecord[] => [];
