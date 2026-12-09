-- Kerala Bites E-Commerce MySQL Schema (Hostinger / MySQL 8+)
-- Run this in phpMyAdmin or MySQL CLI before starting production traffic.

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(120) NOT NULL,
  name VARCHAR(160) NOT NULL,
  subtitle VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category ENUM('chips', 'jars', 'sweets') NOT NULL DEFAULT 'chips',
  spice_level ENUM('mild', 'medium', 'fiery', 'sweet') NOT NULL DEFAULT 'mild',
  weight_label VARCHAR(40) NOT NULL,
  price_inr INT UNSIGNED NOT NULL,
  compare_at_inr INT UNSIGNED DEFAULT NULL,
  badge VARCHAR(40) DEFAULT NULL,
  accent VARCHAR(20) NOT NULL DEFAULT '#b4cd72',
  image VARCHAR(120) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 100,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  ingredients TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_number VARCHAR(32) NOT NULL,
  customer_name VARCHAR(140) NOT NULL,
  customer_email VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(24) NOT NULL,
  shipping_address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(12) NOT NULL,
  notes TEXT DEFAULT NULL,
  promo_code VARCHAR(32) DEFAULT NULL,
  subtotal_inr INT UNSIGNED NOT NULL,
  shipping_inr INT UNSIGNED NOT NULL DEFAULT 0,
  discount_inr INT UNSIGNED NOT NULL DEFAULT 0,
  total_inr INT UNSIGNED NOT NULL,
  payment_method ENUM('razorpay', 'cod') NOT NULL DEFAULT 'razorpay',
  payment_status ENUM('pending', 'paid', 'failed') NOT NULL DEFAULT 'pending',
  order_status ENUM('placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'placed',
  razorpay_order_id VARCHAR(80) DEFAULT NULL,
  razorpay_payment_id VARCHAR(80) DEFAULT NULL,
  razorpay_signature VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_number (order_number),
  KEY idx_orders_email (customer_email),
  KEY idx_orders_razorpay_order (razorpay_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  product_slug VARCHAR(120) NOT NULL,
  product_name VARCHAR(160) NOT NULL,
  product_subtitle VARCHAR(200) NOT NULL,
  product_image VARCHAR(120) NOT NULL,
  unit_price_inr INT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  line_total_inr INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(160) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_newsletter_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(140) NOT NULL,
  email VARCHAR(160) NOT NULL,
  phone VARCHAR(24) DEFAULT NULL,
  subject VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

