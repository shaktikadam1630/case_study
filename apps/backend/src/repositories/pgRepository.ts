import type { PoolClient, QueryResultRow } from 'pg';
import { getPool } from '../db/pool.js';
import type { ChallanStatus, CustomerStatus, CustomerType, MovementType, UserRole } from '../types/shared.js';
import { ApiError } from '../utils/apiError.js';

export interface CustomerDetail {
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

export interface ProductDetail {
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

export interface StockMovementDetail {
  id: number;
  productId: number;
  productName: string;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
  createdBy: string;
  timestamp: string;
}

export interface ChallanItemDetail {
  productId: number;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ChallanDetail {
  id: number;
  challanNumber: string;
  customerId: number;
  customerName: string;
  items: ChallanItemDetail[];
  totalQuantity: number;
  status: ChallanStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

type DbUser = { id: number; full_name: string; email: string; role: UserRole; password_hash: string };

type DbCustomer = {
  id: number;
  customer_name: string;
  mobile_number: string;
  email: string;
  business_name: string;
  gst_number: string | null;
  customer_type: CustomerType;
  address: string;
  status: CustomerStatus;
  follow_up_date: string | null;
  created_at: string;
  updated_at: string;
};

type DbCustomerNote = { id: number; customer_id: number; note: string; created_by: string; created_at: string };

type DbProduct = {
  id: number;
  product_name: string;
  sku: string;
  category: string;
  unit_price: string | number;
  current_stock: number;
  minimum_stock_alert_quantity: number;
  location: string;
  created_at: string;
  updated_at: string;
};

type DbStockMovement = {
  id: number;
  product_id: number;
  product_name: string;
  quantity_changed: number;
  movement_type: MovementType;
  reason: string;
  created_by: string;
  created_at: string;
};

type DbChallan = {
  id: number;
  challan_number: string;
  customer_id: number;
  customer_name: string;
  total_quantity: number;
  status: ChallanStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
};

type DbChallanItem = {
  id: number;
  challan_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  unit_price: string | number;
  quantity: number;
  line_total: string | number;
};

const pool = getPool();

const runInTransaction = async <T>(task: (client: PoolClient) => Promise<T>) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await task(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const mapCustomer = (row: DbCustomer, notes: DbCustomerNote[] = []): CustomerDetail => ({
  id: row.id,
  customerName: row.customer_name,
  mobileNumber: row.mobile_number,
  email: row.email,
  businessName: row.business_name,
  gstNumber: row.gst_number ?? undefined,
  customerType: row.customer_type,
  address: row.address,
  status: row.status,
  followUpDate: row.follow_up_date ?? undefined,
  notes: notes.map((n) => ({ id: n.id, note: n.note, createdBy: n.created_by, createdAt: n.created_at })),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapProduct = (row: DbProduct): ProductDetail => ({
  id: row.id,
  productName: row.product_name,
  sku: row.sku,
  category: row.category,
  unitPrice: Number(row.unit_price),
  currentStock: Number(row.current_stock),
  minimumStockAlertQuantity: Number(row.minimum_stock_alert_quantity),
  location: row.location,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapMovement = (row: DbStockMovement): StockMovementDetail => ({
  id: row.id,
  productId: row.product_id,
  productName: row.product_name,
  quantityChanged: Number(row.quantity_changed),
  movementType: row.movement_type,
  reason: row.reason,
  createdBy: row.created_by,
  timestamp: row.created_at,
});

const mapChallan = (row: DbChallan, items: DbChallanItem[]): ChallanDetail => ({
  id: row.id,
  challanNumber: row.challan_number,
  customerId: row.customer_id,
  customerName: row.customer_name,
  items: items.map((it) => ({
    productId: it.product_id,
    productName: it.product_name,
    sku: it.sku,
    unitPrice: Number(it.unit_price),
    quantity: it.quantity,
    lineTotal: Number(it.line_total),
  })),
  totalQuantity: Number(row.total_quantity),
  status: row.status,
  createdBy: row.created_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const queryOne = async <T extends QueryResultRow>(sql: string, params: unknown[] = []) => {
  const result = await pool.query<T>(sql, params);
  return (result.rows[0] as T | undefined) ?? null;
};

export const pgRepository = {
  // Users (Auth)
  async findUserByEmail(email: string) {
    return await queryOne<DbUser>(
      `SELECT id, full_name, email, role, password_hash
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [email],
    );
  },

  // Customers
  async listCustomers(options: { search?: string; status?: string; page: number; limit: number }) {
    const offset = (options.page - 1) * options.limit;
    const search = options.search?.trim();

    const clauses: string[] = [];
    const params: unknown[] = [];

    if (options.status) {
      params.push(options.status);
      clauses.push(`status = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      const p = `$${params.length}`;
      clauses.push(`(customer_name ILIKE ${p} OR business_name ILIKE ${p} OR mobile_number ILIKE ${p} OR email ILIKE ${p})`);
    }

    const whereClause = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    params.push(options.limit);
    const limitParam = `$${params.length}`;
    params.push(offset);
    const offsetParam = `$${params.length}`;

    const rows = await pool.query<DbCustomer>(
      `SELECT id, customer_name, mobile_number, email, business_name, gst_number, customer_type, address, status, follow_up_date, created_at, updated_at
       FROM customers
       ${whereClause}
       ORDER BY updated_at DESC
       LIMIT ${limitParam} OFFSET ${offsetParam}`,
      params,
    );

    const countParams = params.slice(0, params.length - 2);
    const count = await pool.query<{ total: string }>(`SELECT COUNT(*)::text AS total FROM customers ${whereClause}`, countParams);

    return { items: rows.rows.map((r) => mapCustomer(r)), total: Number(count.rows[0]?.total ?? 0) };
  },

  async getCustomer(id: number) {
    const customer = await queryOne<DbCustomer>(
      `SELECT id, customer_name, mobile_number, email, business_name, gst_number, customer_type, address, status, follow_up_date, created_at, updated_at
       FROM customers
       WHERE id = $1
       LIMIT 1`,
      [id],
    );
    if (!customer) return null;

    const notes = await pool.query<DbCustomerNote>(
      `SELECT id, customer_id, note, created_by, created_at
       FROM customer_notes
       WHERE customer_id = $1
       ORDER BY created_at DESC`,
      [id],
    );

    return mapCustomer(customer, notes.rows);
  },

  async createCustomer(input: {
    customerName: string;
    mobileNumber: string;
    email: string;
    businessName: string;
    gstNumber?: string;
    customerType: CustomerType;
    address: string;
    status: CustomerStatus;
    followUpDate?: string;
  }) {
    const created = await queryOne<{ id: number }>(
      `INSERT INTO customers (customer_name, mobile_number, email, business_name, gst_number, customer_type, address, status, follow_up_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id`,
      [
        input.customerName,
        input.mobileNumber,
        input.email,
        input.businessName,
        input.gstNumber ?? null,
        input.customerType,
        input.address,
        input.status,
        input.followUpDate ?? null,
      ],
    );
    return created ? await this.getCustomer(created.id) : null;
  },

  async updateCustomer(
    id: number,
    input: {
      customerName: string;
      mobileNumber: string;
      email: string;
      businessName: string;
      gstNumber?: string;
      customerType: CustomerType;
      address: string;
      status: CustomerStatus;
      followUpDate?: string;
    },
  ) {
    await pool.query(
      `UPDATE customers
       SET customer_name = $1,
           mobile_number = $2,
           email = $3,
           business_name = $4,
           gst_number = $5,
           customer_type = $6,
           address = $7,
           status = $8,
           follow_up_date = $9,
           updated_at = NOW()
       WHERE id = $10`,
      [
        input.customerName,
        input.mobileNumber,
        input.email,
        input.businessName,
        input.gstNumber ?? null,
        input.customerType,
        input.address,
        input.status,
        input.followUpDate ?? null,
        id,
      ],
    );
    return await this.getCustomer(id);
  },

  async addCustomerNote(customerId: number, note: string, createdBy: string) {
    const customer = await queryOne<{ id: number }>('SELECT id FROM customers WHERE id = $1 LIMIT 1', [customerId]);
    if (!customer) throw new ApiError(404, 'Customer not found');

    await pool.query(`INSERT INTO customer_notes (customer_id, note, created_by) VALUES ($1,$2,$3)`, [
      customerId,
      note,
      createdBy,
    ]);

    return await this.getCustomer(customerId);
  },

  // Products
  async listProducts(options: { search?: string; category?: string; page: number; limit: number }) {
    const offset = (options.page - 1) * options.limit;
    const search = options.search?.trim();

    const clauses: string[] = [];
    const params: unknown[] = [];

    if (options.category) {
      params.push(options.category);
      clauses.push(`category = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      const p = `$${params.length}`;
      clauses.push(`(product_name ILIKE ${p} OR sku ILIKE ${p} OR location ILIKE ${p})`);
    }

    const whereClause = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    params.push(options.limit);
    const limitParam = `$${params.length}`;
    params.push(offset);
    const offsetParam = `$${params.length}`;

    const rows = await pool.query<DbProduct>(
      `SELECT id, product_name, sku, category, unit_price, current_stock, minimum_stock_alert_quantity, location, created_at, updated_at
       FROM products
       ${whereClause}
       ORDER BY updated_at DESC
       LIMIT ${limitParam} OFFSET ${offsetParam}`,
      params,
    );

    const countParams = params.slice(0, params.length - 2);
    const count = await pool.query<{ total: string }>(`SELECT COUNT(*)::text AS total FROM products ${whereClause}`, countParams);

    return { items: rows.rows.map((r) => mapProduct(r)), total: Number(count.rows[0]?.total ?? 0) };
  },

  async getProduct(id: number) {
    const row = await queryOne<DbProduct>(
      `SELECT id, product_name, sku, category, unit_price, current_stock, minimum_stock_alert_quantity, location, created_at, updated_at
       FROM products
       WHERE id = $1
       LIMIT 1`,
      [id],
    );
    return row ? mapProduct(row) : null;
  },

  async createProduct(input: {
    productName: string;
    sku: string;
    category: string;
    unitPrice: number;
    currentStock: number;
    minimumStockAlertQuantity: number;
    location: string;
  }) {
    const created = await queryOne<{ id: number }>(
      `INSERT INTO products (product_name, sku, category, unit_price, current_stock, minimum_stock_alert_quantity, location)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id`,
      [
        input.productName,
        input.sku,
        input.category,
        input.unitPrice,
        input.currentStock,
        input.minimumStockAlertQuantity,
        input.location,
      ],
    );
    return created ? await this.getProduct(created.id) : null;
  },

  async updateProduct(
    id: number,
    input: {
      productName: string;
      sku: string;
      category: string;
      unitPrice: number;
      currentStock: number;
      minimumStockAlertQuantity: number;
      location: string;
    },
  ) {
    await pool.query(
      `UPDATE products
       SET product_name = $1,
           sku = $2,
           category = $3,
           unit_price = $4,
           current_stock = $5,
           minimum_stock_alert_quantity = $6,
           location = $7,
           updated_at = NOW()
       WHERE id = $8`,
      [
        input.productName,
        input.sku,
        input.category,
        input.unitPrice,
        input.currentStock,
        input.minimumStockAlertQuantity,
        input.location,
        id,
      ],
    );
    return await this.getProduct(id);
  },

  async listStockMovements(productId?: number) {
    const rows = productId
      ? await pool.query<DbStockMovement>(
          `SELECT id, product_id, product_name, quantity_changed, movement_type, reason, created_by, created_at
           FROM stock_movements
           WHERE product_id = $1
           ORDER BY created_at DESC`,
          [productId],
        )
      : await pool.query<DbStockMovement>(
          `SELECT id, product_id, product_name, quantity_changed, movement_type, reason, created_by, created_at
           FROM stock_movements
           ORDER BY created_at DESC`,
        );
    return rows.rows.map((r) => mapMovement(r));
  },

  async addStockMovement(input: { productId: number; quantityChanged: number; movementType: MovementType; reason: string; createdBy: string }) {
    return await runInTransaction(async (client) => {
      const product = await client.query<DbProduct>(
        `SELECT id, product_name, sku, category, unit_price, current_stock, minimum_stock_alert_quantity, location, created_at, updated_at
         FROM products
         WHERE id = $1
         FOR UPDATE`,
        [input.productId],
      );
      const row = product.rows[0];
      if (!row) throw new ApiError(404, 'Product not found');

      const nextStock =
        input.movementType === 'IN' ? Number(row.current_stock) + input.quantityChanged : Number(row.current_stock) - input.quantityChanged;
      if (nextStock < 0) throw new ApiError(400, 'Insufficient stock');

      await client.query('UPDATE products SET current_stock = $1, updated_at = NOW() WHERE id = $2', [nextStock, input.productId]);

      const movement = await client.query<DbStockMovement>(
        `INSERT INTO stock_movements (product_id, product_name, quantity_changed, movement_type, reason, created_by)
         VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING id, product_id, product_name, quantity_changed, movement_type, reason, created_by, created_at`,
        [input.productId, row.product_name, input.quantityChanged, input.movementType, input.reason, input.createdBy],
      );
      return movement.rows[0] ? mapMovement(movement.rows[0]) : null;
    });
  },

  // Challans
  async generateChallanNumber(client: PoolClient) {
    const latest = await client.query<{ challan_number: string }>(
      `SELECT challan_number
       FROM challans
       ORDER BY id DESC
       LIMIT 1`,
    );
    const last = latest.rows[0]?.challan_number;
    if (!last) return 'CH-00001';
    const current = Number(last.replace(/^CH-/, '')) || 0;
    return `CH-${String(current + 1).padStart(5, '0')}`;
  },

  async listChallans(options: { page: number; limit: number }) {
    const offset = (options.page - 1) * options.limit;
    const count = await pool.query<{ total: string }>('SELECT COUNT(*)::text AS total FROM challans');
    const rows = await pool.query<DbChallan>(
      `SELECT id, challan_number, customer_id, customer_name, total_quantity, status, created_by, created_at, updated_at
       FROM challans
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [options.limit, offset],
    );
    const items: ChallanDetail[] = [];
    for (const row of rows.rows) {
      const child = await pool.query<DbChallanItem>(
        `SELECT id, challan_id, product_id, product_name, sku, unit_price, quantity, line_total
         FROM challan_items
         WHERE challan_id = $1
         ORDER BY id ASC`,
        [row.id],
      );
      items.push(mapChallan(row, child.rows));
    }
    return { items, total: Number(count.rows[0]?.total ?? 0) };
  },

  async getChallan(id: number) {
    const challan = await queryOne<DbChallan>(
      `SELECT id, challan_number, customer_id, customer_name, total_quantity, status, created_by, created_at, updated_at
       FROM challans
       WHERE id = $1
       LIMIT 1`,
      [id],
    );
    if (!challan) return null;
    const items = await pool.query<DbChallanItem>(
      `SELECT id, challan_id, product_id, product_name, sku, unit_price, quantity, line_total
       FROM challan_items
       WHERE challan_id = $1
       ORDER BY id ASC`,
      [id],
    );
    return mapChallan(challan, items.rows);
  },

  async createChallan(input: { customerId: number; items: Array<{ productId: number; quantity: number }>; status: ChallanStatus; createdBy: string }) {
    return await runInTransaction(async (client) => {
      const customer = await client.query<Pick<DbCustomer, 'id' | 'customer_name'>>(
        `SELECT id, customer_name
         FROM customers
         WHERE id = $1
         FOR UPDATE`,
        [input.customerId],
      );
      const customerRow = customer.rows[0];
      if (!customerRow) throw new ApiError(404, 'Customer not found');

      const snapshots: Array<{ product_id: number; product_name: string; sku: string; unit_price: number; quantity: number; line_total: number }> = [];
      let totalQuantity = 0;

      for (const item of input.items) {
        const product = await client.query<DbProduct>(
          `SELECT id, product_name, sku, unit_price, current_stock, minimum_stock_alert_quantity, location, category, created_at, updated_at
           FROM products
           WHERE id = $1
           FOR UPDATE`,
          [item.productId],
        );
        const p = product.rows[0];
        if (!p) throw new ApiError(404, `Product ${item.productId} not found`);
        if (input.status === 'Confirmed' && Number(p.current_stock) < item.quantity) {
          throw new ApiError(400, `Insufficient stock for ${p.product_name}`);
        }
        totalQuantity += item.quantity;
        const unitPrice = Number(p.unit_price);
        snapshots.push({
          product_id: p.id,
          product_name: p.product_name,
          sku: p.sku,
          unit_price: unitPrice,
          quantity: item.quantity,
          line_total: unitPrice * item.quantity,
        });
      }

      const challanNumber = await this.generateChallanNumber(client);
      const challan = await client.query<DbChallan>(
        `INSERT INTO challans (challan_number, customer_id, customer_name, total_quantity, status, created_by)
         VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING id, challan_number, customer_id, customer_name, total_quantity, status, created_by, created_at, updated_at`,
        [challanNumber, customerRow.id, customerRow.customer_name, totalQuantity, input.status, input.createdBy],
      );
      const challanRow = challan.rows[0];

      for (const s of snapshots) {
        await client.query(
          `INSERT INTO challan_items (challan_id, product_id, product_name, sku, unit_price, quantity, line_total)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [challanRow.id, s.product_id, s.product_name, s.sku, s.unit_price, s.quantity, s.line_total],
        );
      }

      if (input.status === 'Confirmed') {
        for (const s of snapshots) {
          const updated = await client.query<{ current_stock: number }>(
            `UPDATE products
             SET current_stock = current_stock - $1, updated_at = NOW()
             WHERE id = $2 AND current_stock - $1 >= 0
             RETURNING current_stock`,
            [s.quantity, s.product_id],
          );
          if (updated.rowCount === 0) throw new ApiError(400, `Insufficient stock for ${s.product_name}`);

          await client.query(
            `INSERT INTO stock_movements (product_id, product_name, quantity_changed, movement_type, reason, created_by)
             VALUES ($1,$2,$3,'OUT',$4,$5)`,
            [s.product_id, s.product_name, s.quantity, `Challan ${challanNumber}`, input.createdBy],
          );
        }
      }

      const items = await client.query<DbChallanItem>(
        `SELECT id, challan_id, product_id, product_name, sku, unit_price, quantity, line_total
         FROM challan_items
         WHERE challan_id = $1
         ORDER BY id ASC`,
        [challanRow.id],
      );

      return mapChallan(challanRow, items.rows);
    });
  },

  async updateChallan(id: number, input: { customerId: number; items: Array<{ productId: number; quantity: number }>; status: ChallanStatus; createdBy: string }) {
    return await runInTransaction(async (client) => {
      const existing = await client.query<DbChallan>(
        `SELECT id, challan_number, customer_id, customer_name, total_quantity, status, created_by, created_at, updated_at
         FROM challans
         WHERE id = $1
         LIMIT 1`,
        [id],
      );
      const challanRow = existing.rows[0];
      if (!challanRow) throw new ApiError(404, 'Challan not found');
      if (challanRow.status === 'Confirmed') throw new ApiError(400, 'Confirmed challans cannot be edited');

      const customer = await client.query<Pick<DbCustomer, 'id' | 'customer_name'>>(
        `SELECT id, customer_name
         FROM customers
         WHERE id = $1
         LIMIT 1`,
        [input.customerId],
      );
      const customerRow = customer.rows[0];
      if (!customerRow) throw new ApiError(404, 'Customer not found');

      const snapshots: Array<{ product_id: number; product_name: string; sku: string; unit_price: number; quantity: number; line_total: number }> = [];
      let totalQuantity = 0;

      for (const item of input.items) {
        const product = await client.query<DbProduct>(
          `SELECT id, product_name, sku, unit_price, current_stock, minimum_stock_alert_quantity, location, category, created_at, updated_at
           FROM products
           WHERE id = $1
           FOR UPDATE`,
          [item.productId],
        );
        const p = product.rows[0];
        if (!p) throw new ApiError(404, `Product ${item.productId} not found`);
        if (input.status === 'Confirmed' && Number(p.current_stock) < item.quantity) {
          throw new ApiError(400, `Insufficient stock for ${p.product_name}`);
        }
        totalQuantity += item.quantity;
        const unitPrice = Number(p.unit_price);
        snapshots.push({
          product_id: p.id,
          product_name: p.product_name,
          sku: p.sku,
          unit_price: unitPrice,
          quantity: item.quantity,
          line_total: unitPrice * item.quantity,
        });
      }

      await client.query(
        `UPDATE challans
         SET customer_id = $1,
             customer_name = $2,
             total_quantity = $3,
             status = $4,
             created_by = $5,
             updated_at = NOW()
         WHERE id = $6`,
        [customerRow.id, customerRow.customer_name, totalQuantity, input.status, input.createdBy, id],
      );

      await client.query('DELETE FROM challan_items WHERE challan_id = $1', [id]);
      for (const s of snapshots) {
        await client.query(
          `INSERT INTO challan_items (challan_id, product_id, product_name, sku, unit_price, quantity, line_total)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [id, s.product_id, s.product_name, s.sku, s.unit_price, s.quantity, s.line_total],
        );
      }

      if (input.status === 'Confirmed') {
        for (const s of snapshots) {
          const updated = await client.query(
            `UPDATE products
             SET current_stock = current_stock - $1, updated_at = NOW()
             WHERE id = $2 AND current_stock - $1 >= 0`,
            [s.quantity, s.product_id],
          );
          if (updated.rowCount === 0) throw new ApiError(400, `Insufficient stock for ${s.product_name}`);

          await client.query(
            `INSERT INTO stock_movements (product_id, product_name, quantity_changed, movement_type, reason, created_by)
             VALUES ($1,$2,$3,'OUT',$4,$5)`,
            [s.product_id, s.product_name, s.quantity, `Challan ${challanRow.challan_number}`, input.createdBy],
          );
        }
      }

      return await this.getChallan(id);
    });
  },

  async confirmChallan(id: number, confirmedBy: string) {
    return await runInTransaction(async (client) => {
      const existing = await client.query<DbChallan>(
        `SELECT id, challan_number, status
         FROM challans
         WHERE id = $1
         FOR UPDATE`,
        [id],
      );
      const challan = existing.rows[0];
      if (!challan) throw new ApiError(404, 'Challan not found');
      if (challan.status === 'Cancelled') throw new ApiError(400, 'Cancelled challans cannot be confirmed');
      if (challan.status === 'Confirmed') return await this.getChallan(id);

      const items = await client.query<DbChallanItem>(
        `SELECT id, challan_id, product_id, product_name, sku, unit_price, quantity, line_total
         FROM challan_items
         WHERE challan_id = $1
         ORDER BY id ASC`,
        [id],
      );

      for (const it of items.rows) {
        const updated = await client.query(
          `UPDATE products
           SET current_stock = current_stock - $1, updated_at = NOW()
           WHERE id = $2 AND current_stock - $1 >= 0`,
          [it.quantity, it.product_id],
        );
        if (updated.rowCount === 0) throw new ApiError(400, `Insufficient stock for ${it.product_name}`);

        await client.query(
          `INSERT INTO stock_movements (product_id, product_name, quantity_changed, movement_type, reason, created_by)
           VALUES ($1,$2,$3,'OUT',$4,$5)`,
          [it.product_id, it.product_name, it.quantity, `Challan ${challan.challan_number}`, confirmedBy],
        );
      }

      await client.query(`UPDATE challans SET status = 'Confirmed', updated_at = NOW() WHERE id = $1`, [id]);
      return await this.getChallan(id);
    });
  },

  async cancelChallan(id: number) {
    const updated = await queryOne<{ id: number }>(
      `UPDATE challans
       SET status = 'Cancelled', updated_at = NOW()
       WHERE id = $1 AND status <> 'Confirmed'
       RETURNING id`,
      [id],
    );
    if (!updated) throw new ApiError(400, 'Confirmed challans cannot be cancelled');
    return await this.getChallan(id);
  },
};

