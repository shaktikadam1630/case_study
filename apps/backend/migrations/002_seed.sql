INSERT INTO users (full_name, email, role, password_hash)
VALUES
  ('System Admin', 'admin@erpcrm.com', 'Admin', '$2a$10$ZOQ.fms6wJr/6QOVU5G83OoCt917/ndxkm4MU5Z4SARSjm1r4/KOG')
ON CONFLICT (email) DO NOTHING;

INSERT INTO customers (customer_name, mobile_number, email, business_name, gst_number, customer_type, address, status, follow_up_date)
VALUES
  ('Apex Traders', '9876543210', 'contact@apextraders.com', 'Apex Traders Pvt Ltd', '22AAAAA0000A1Z5', 'Wholesale', 'Mumbai, Maharashtra', 'Active', CURRENT_DATE)
ON CONFLICT DO NOTHING;

INSERT INTO products (product_name, sku, category, unit_price, current_stock, minimum_stock_alert_quantity, location)
VALUES
  ('Industrial Cable', 'CAB-1001', 'Electrical', 120.00, 250, 30, 'Warehouse A'),
  ('Packing Box', 'BOX-2040', 'Packaging', 18.00, 1000, 100, 'Warehouse B')
ON CONFLICT (sku) DO NOTHING;

INSERT INTO stock_movements (product_id, product_name, quantity_changed, movement_type, reason, created_by)
SELECT p.id, p.product_name, v.quantity_changed, v.movement_type::movement_type, v.reason, v.created_by
FROM (
  VALUES
    ('CAB-1001', 250, 'IN', 'Opening stock', 'System Admin'),
    ('BOX-2040', 1000, 'IN', 'Opening stock', 'System Admin')
) AS v(sku, quantity_changed, movement_type, reason, created_by)
JOIN products p ON p.sku = v.sku;
