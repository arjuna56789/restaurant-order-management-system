CREATE DATABASE IF NOT EXISTS restaurant_oms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE restaurant_oms;

CREATE TABLE roles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_code (code)
);

CREATE TABLE restaurants (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(160) NOT NULL,
  location VARCHAR(160) NULL,
  contact_person VARCHAR(120) NULL,
  phone VARCHAR(40) NULL,
  email VARCHAR(160) NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_restaurants_name (name)
);

CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  role_id BIGINT UNSIGNED NOT NULL,
  restaurant_id BIGINT UNSIGNED NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  last_login_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role_id (role_id),
  KEY idx_users_restaurant_id (restaurant_id),
  CONSTRAINT fk_users_role
    FOREIGN KEY (role_id) REFERENCES roles (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_users_restaurant
    FOREIGN KEY (restaurant_id) REFERENCES restaurants (id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE distributors (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(160) NOT NULL,
  contact_person VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  address VARCHAR(255) NOT NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_distributors_name (name),
  UNIQUE KEY uq_distributors_email (email)
);

CREATE TABLE products (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  distributor_id BIGINT UNSIGNED NOT NULL,
  sku VARCHAR(60) NULL,
  name VARCHAR(180) NOT NULL,
  unit VARCHAR(40) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_distributor_name (distributor_id, name),
  KEY idx_products_distributor_id (distributor_id),
  CONSTRAINT fk_products_distributor
    FOREIGN KEY (distributor_id) REFERENCES distributors (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_products_price_non_negative CHECK (price >= 0)
);

CREATE TABLE customers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  restaurant_id BIGINT UNSIGNED NULL,
  name VARCHAR(160) NOT NULL,
  location VARCHAR(160) NULL,
  contact_person VARCHAR(120) NULL,
  phone VARCHAR(40) NULL,
  email VARCHAR(160) NULL,
  last_order_date DATE NULL,
  monthly_spend DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_customers_restaurant_id (restaurant_id),
  CONSTRAINT fk_customers_restaurant
    FOREIGN KEY (restaurant_id) REFERENCES restaurants (id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_customers_monthly_spend_non_negative CHECK (monthly_spend >= 0)
);

CREATE TABLE orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_number VARCHAR(30) NOT NULL,
  restaurant_id BIGINT UNSIGNED NOT NULL,
  distributor_id BIGINT UNSIGNED NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  status ENUM('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')
    NOT NULL DEFAULT 'Pending',
  requested_delivery_date DATE NULL,
  notes TEXT NULL,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_order_number (order_number),
  KEY idx_orders_restaurant_id (restaurant_id),
  KEY idx_orders_distributor_id (distributor_id),
  KEY idx_orders_created_by (created_by),
  KEY idx_orders_status_created_at (status, created_at),
  CONSTRAINT fk_orders_restaurant
    FOREIGN KEY (restaurant_id) REFERENCES restaurants (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_orders_distributor
    FOREIGN KEY (distributor_id) REFERENCES distributors (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_orders_created_by
    FOREIGN KEY (created_by) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_orders_total_non_negative CHECK (total_amount >= 0)
);

CREATE TABLE order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  line_total DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  PRIMARY KEY (id),
  UNIQUE KEY uq_order_items_order_product (order_id, product_id),
  KEY idx_order_items_product_id (product_id),
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_order_items_quantity_positive CHECK (quantity > 0),
  CONSTRAINT chk_order_items_unit_price_non_negative CHECK (unit_price >= 0)
);

CREATE TABLE order_status_history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  status ENUM('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')
    NOT NULL,
  changed_by BIGINT UNSIGNED NULL,
  changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  note VARCHAR(255) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_order_status_history_seed (order_id, status, note),
  KEY idx_order_status_history_order_id (order_id),
  KEY idx_order_status_history_changed_by (changed_by),
  CONSTRAINT fk_order_status_history_order
    FOREIGN KEY (order_id) REFERENCES orders (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_order_status_history_user
    FOREIGN KEY (changed_by) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE system_settings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  setting_key VARCHAR(80) NOT NULL,
  setting_value VARCHAR(255) NOT NULL,
  description VARCHAR(255) NULL,
  updated_by BIGINT UNSIGNED NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_system_settings_key (setting_key),
  KEY idx_system_settings_updated_by (updated_by),
  CONSTRAINT fk_system_settings_updated_by
    FOREIGN KEY (updated_by) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE SET NULL
);

INSERT INTO roles (code, name, description) VALUES
  ('restaurantManager', 'Restaurant Manager', 'Creates and tracks restaurant orders and manages distributors.'),
  ('salesperson', 'Salesperson', 'Manages customer records, customer activity, and sales reports.'),
  ('distributor', 'Distributor', 'Views incoming orders and manages supplied products.'),
  ('admin', 'Administrator', 'Manages users, roles, and system settings.')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description);

INSERT INTO restaurants (id, name, location, contact_person, phone, email, status) VALUES
  (1, 'Central Bistro', 'City Center', 'Laura Bennett', '+37061234567', 'manager@restaurant.com', 'Active'),
  (2, 'Green Garden', 'Old Town', 'Mark Hill', '+37062345678', 'green@example.com', 'Active')
ON DUPLICATE KEY UPDATE
  location = VALUES(location),
  contact_person = VALUES(contact_person),
  phone = VALUES(phone),
  email = VALUES(email),
  status = VALUES(status);

INSERT INTO users (id, role_id, restaurant_id, full_name, email, password_hash, status) VALUES
  (1, (SELECT id FROM roles WHERE code = 'restaurantManager'), 1, 'Restaurant Manager', 'manager@restaurant.com', '$2b$10$replace_with_real_hash', 'Active'),
  (2, (SELECT id FROM roles WHERE code = 'salesperson'), NULL, 'Salesperson', 'salesperson@example.com', '$2b$10$replace_with_real_hash', 'Active'),
  (3, (SELECT id FROM roles WHERE code = 'distributor'), NULL, 'Distributor', 'distributor@example.com', '$2b$10$replace_with_real_hash', 'Active'),
  (4, (SELECT id FROM roles WHERE code = 'admin'), NULL, 'Administrator', 'admin@example.com', '$2b$10$replace_with_real_hash', 'Active')
ON DUPLICATE KEY UPDATE
  role_id = VALUES(role_id),
  restaurant_id = VALUES(restaurant_id),
  full_name = VALUES(full_name),
  status = VALUES(status);

INSERT INTO distributors (id, name, contact_person, email, phone, address, status) VALUES
  (1, 'FreshFoods Supplier', 'John Smith', 'contact@freshfoods.com', '+37060011111', 'Vilnius, Lithuania', 'Active'),
  (2, 'Gourmet Wholesale', 'Anna Brown', 'sales@gourmetwholesale.com', '+37060022222', 'Kaunas, Lithuania', 'Active')
ON DUPLICATE KEY UPDATE
  contact_person = VALUES(contact_person),
  phone = VALUES(phone),
  address = VALUES(address),
  status = VALUES(status);

INSERT INTO products (id, distributor_id, sku, name, unit, price, status) VALUES
  (1, 1, 'prod-1', 'Chicken Breast (10kg)', 'box', 55.00, 'Active'),
  (2, 1, 'prod-2', 'Fresh Milk (12L)', 'pack', 18.00, 'Active'),
  (3, 2, 'prod-3', 'Basmati Rice (25kg)', 'bag', 40.00, 'Active'),
  (4, 2, 'prod-4', 'Sunflower Oil (10L)', 'can', 28.00, 'Active'),
  (5, 1, 'prod-5', 'Fresh Tomatoes (10kg)', 'box', 18.50, 'Active'),
  (6, 2, 'prod-6', 'Pasta (20kg)', 'bag', 25.00, 'Active'),
  (7, 2, 'prod-7', 'Olive Oil (20L)', 'can', 70.00, 'Active'),
  (8, 1, 'prod-8', 'Mozzarella Cheese (5kg)', 'pack', 32.00, 'Active')
ON DUPLICATE KEY UPDATE
  distributor_id = VALUES(distributor_id),
  sku = VALUES(sku),
  unit = VALUES(unit),
  price = VALUES(price),
  status = VALUES(status);

INSERT INTO customers (id, restaurant_id, name, location, contact_person, phone, last_order_date, monthly_spend, status) VALUES
  (1, 1, 'Central Bistro', 'City Center', 'Laura Bennett', '+37061234567', '2025-11-21', 1200.00, 'Active'),
  (2, 2, 'Green Garden', 'Old Town', 'Mark Hill', '+37062345678', '2025-11-18', 900.00, 'Active')
ON DUPLICATE KEY UPDATE
  restaurant_id = VALUES(restaurant_id),
  location = VALUES(location),
  contact_person = VALUES(contact_person),
  phone = VALUES(phone),
  last_order_date = VALUES(last_order_date),
  monthly_spend = VALUES(monthly_spend),
  status = VALUES(status);

INSERT INTO orders (id, order_number, restaurant_id, distributor_id, created_by, status, requested_delivery_date, notes, total_amount, created_at) VALUES
  (1, 'ORD-1001', 1, 1, 1, 'Processing', '2025-11-22', 'Please deliver before 12:00.', 201.00, '2025-11-20 10:15:00'),
  (2, 'ORD-1002', 1, 2, 1, 'Pending', '2025-11-24', 'Standard delivery.', 68.00, '2025-11-21 09:02:00')
ON DUPLICATE KEY UPDATE
  status = VALUES(status),
  requested_delivery_date = VALUES(requested_delivery_date),
  notes = VALUES(notes),
  total_amount = VALUES(total_amount);

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 3, 55.00),
  (1, 2, 2, 18.00),
  (2, 4, 1, 28.00),
  (2, 3, 1, 40.00)
ON DUPLICATE KEY UPDATE
  quantity = VALUES(quantity),
  unit_price = VALUES(unit_price);

INSERT IGNORE INTO order_status_history (order_id, status, changed_by, note) VALUES
  (1, 'Pending', 1, 'Initial order created.'),
  (1, 'Confirmed', 1, 'Order confirmed by supplier.'),
  (1, 'Processing', 1, 'Order is being prepared.'),
  (2, 'Pending', 1, 'Initial order created.');

INSERT INTO system_settings (setting_key, setting_value, description, updated_by) VALUES
  ('email_notifications_enabled', 'true', 'Enable email notifications for status changes.', 4),
  ('maintenance_mode', 'false', 'Restrict access during maintenance windows.', 4)
ON DUPLICATE KEY UPDATE
  setting_value = VALUES(setting_value),
  description = VALUES(description),
  updated_by = VALUES(updated_by);
