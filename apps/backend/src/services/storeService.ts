import type { ChallanStatus, CustomerStatus, CustomerType, MovementType } from '../types/shared.js';
import { pgRepository } from '../repositories/pgRepository.js';

export const storeService = {
  findUserByEmail: async (email: string) => {
    const user = await pgRepository.findUserByEmail(email);
    if (!user) return null;
    return {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      passwordHash: user.password_hash,
    };
  },
  listCustomers: (search?: string, status?: string, page = 1, limit = 10) => pgRepository.listCustomers({ search, status, page, limit }),
  getCustomer: (id: number) => pgRepository.getCustomer(id),
  createCustomer: (input: {
    customerName: string;
    mobileNumber: string;
    email: string;
    businessName: string;
    gstNumber?: string;
    customerType: CustomerType;
    address: string;
    status: CustomerStatus;
    followUpDate?: string;
  }) => pgRepository.createCustomer(input),
  updateCustomer: (id: number, input: {
    customerName: string;
    mobileNumber: string;
    email: string;
    businessName: string;
    gstNumber?: string;
    customerType: CustomerType;
    address: string;
    status: CustomerStatus;
    followUpDate?: string;
  }) => pgRepository.updateCustomer(id, input),
  addCustomerNote: (customerId: number, note: string, createdBy: string) => pgRepository.addCustomerNote(customerId, note, createdBy),
  listProducts: (search?: string, category?: string, page = 1, limit = 10) => pgRepository.listProducts({ search, category, page, limit }),
  getProduct: (id: number) => pgRepository.getProduct(id),
  createProduct: (input: {
    productName: string;
    sku: string;
    category: string;
    unitPrice: number;
    currentStock: number;
    minimumStockAlertQuantity: number;
    location: string;
  }) => pgRepository.createProduct(input),
  updateProduct: (id: number, input: {
    productName: string;
    sku: string;
    category: string;
    unitPrice: number;
    currentStock: number;
    minimumStockAlertQuantity: number;
    location: string;
  }) => pgRepository.updateProduct(id, input),
  recordStockMovement: (productId: number, quantityChanged: number, movementType: MovementType, reason: string, createdBy: string) =>
    pgRepository.addStockMovement({ productId, quantityChanged, movementType, reason, createdBy }),
  listStockMovements: (productId?: number) => pgRepository.listStockMovements(productId),
  createChallan: (input: { customerId: number; items: Array<{ productId: number; quantity: number }>; status: ChallanStatus; createdBy: string }) =>
    pgRepository.createChallan(input),
  updateChallan: (id: number, input: { customerId: number; items: Array<{ productId: number; quantity: number }>; status: ChallanStatus; createdBy: string }) =>
    pgRepository.updateChallan(id, input),
  listChallans: (page = 1, limit = 10) => pgRepository.listChallans({ page, limit }),
  getChallan: (id: number) => pgRepository.getChallan(id),
  confirmChallan: (id: number, confirmedBy: string) => pgRepository.confirmChallan(id, confirmedBy),
  cancelChallan: (id: number) => pgRepository.cancelChallan(id),
};
