import { initialChallans, initialCustomers, initialProducts, initialStockMovements, initialUsers } from './seed.js';
import type { ChallanRecord, CustomerRecord, ProductRecord, StockMovementRecord, UserRecord } from './seed.js';

export const store = {
  users: await initialUsers(),
  customers: initialCustomers(),
  products: initialProducts(),
  stockMovements: initialStockMovements(),
  challans: initialChallans(),
  counters: {
    customer: 2,
    product: 3,
    movement: 3,
    challan: 1,
    note: 2,
  },
};

export type Store = {
  users: UserRecord[];
  customers: CustomerRecord[];
  products: ProductRecord[];
  stockMovements: StockMovementRecord[];
  challans: ChallanRecord[];
  counters: typeof store.counters;
};
