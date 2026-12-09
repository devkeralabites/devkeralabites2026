import mysql, { type Pool, type RowDataPacket } from "mysql2/promise";
import { catalog, type Product, type ProductCategory, type SpiceLevel } from "@/data/products";

declare global {
  var __keralaBitesPool: Pool | undefined;
  var __keralaBitesSchemaReady: Promise<void> | undefined;
}

export function isDatabaseConfigured(): boolean {
  if (process.env.DATABASE_URL?.trim()) return true;
  return Boolean(
    process.env.MYSQL_HOST?.trim() &&
      process.env.MYSQL_USER?.trim() &&
      process.env.MYSQL_DATABASE?.trim(),
  );
}

export function getPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "MySQL environment variables are not configured. Set DATABASE_URL or MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE.",
    );
  }

  if (!globalThis.__keralaBitesPool) {
    if (process.env.DATABASE_URL?.trim()) {
      globalThis.__keralaBitesPool = mysql.createPool({
        uri: process.env.DATABASE_URL,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
    } else {
      globalThis.__keralaBitesPool = mysql.createPool({
        host: process.env.MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT || "3306"),
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD || "",
        database: process.env.MYSQL_DATABASE,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
    }
  }

  return globalThis.__keralaBitesPool;
}

/** Creates tables if absent and seeds the 13 Kerala Bites products once. */
export async function ensureSchemaAndSeed(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  if (!globalThis.__keralaBitesSchemaReady) {
    globalThis.__keralaBitesSchemaReady = (async () => {
      const pool = getPool();

      await pool.query(`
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS newsletter_subscribers (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          email VARCHAR(160) NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY uq_newsletter_email (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS contact_messages (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          name VARCHAR(140) NOT NULL,
          email VARCHAR(160) NOT NULL,
          phone VARCHAR(24) DEFAULT NULL,
          subject VARCHAR(160) NOT NULL,
          message TEXT NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      const [rows] = await pool.query<RowDataPacket[]>(
        "SELECT COUNT(*) AS count FROM products",
      );
      const count = Number(rows[0]?.count ?? 0);
      if (count === 0) {
        for (const item of catalog) {
          await pool.query(
            `INSERT IGNORE INTO products
              (id, slug, name, subtitle, description, category, spice_level, weight_label, price_inr, compare_at_inr, badge, accent, image, stock, is_featured, ingredients)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              item.id,
              item.slug,
              item.name,
              item.subtitle,
              item.description,
              item.category,
              item.spiceLevel,
              item.weightLabel,
              item.price,
              item.compareAtPrice ?? null,
              item.badge ?? null,
              item.accent,
              item.image,
              item.stock,
              item.isFeatured ? 1 : 0,
              item.ingredients,
            ],
          );
        }
      }
    })().catch((err) => {
      globalThis.__keralaBitesSchemaReady = undefined;
      throw err;
    });
  }

  await globalThis.__keralaBitesSchemaReady;
}

type ProductRow = RowDataPacket & {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  spice_level: SpiceLevel;
  weight_label: string;
  price_inr: number;
  compare_at_inr: number | null;
  badge: string | null;
  accent: string;
  image: string;
  stock: number;
  is_featured: number;
  ingredients: string;
};

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    category: row.category,
    spiceLevel: row.spice_level,
    weightLabel: row.weight_label,
    price: row.price_inr,
    compareAtPrice: row.compare_at_inr ?? undefined,
    badge: row.badge ?? undefined,
    accent: row.accent,
    image: row.image,
    stock: row.stock,
    isFeatured: Boolean(row.is_featured),
    ingredients: row.ingredients,
  };
}

/** Fetches products from MySQL when configured, falling back to static catalog. */
export async function getCatalogProducts(): Promise<Product[]> {
  if (!isDatabaseConfigured()) return catalog;
  try {
    await ensureSchemaAndSeed();
    const pool = getPool();
    const [rows] = await pool.query<ProductRow[]>(
      "SELECT * FROM products ORDER BY id ASC",
    );
    return rows.length > 0 ? rows.map(mapProductRow) : catalog;
  } catch {
    return catalog;
  }
}

export async function getProductBySlugFromDb(
  slug: string,
): Promise<Product | undefined> {
  if (!isDatabaseConfigured()) {
    return catalog.find((item) => item.slug === slug);
  }
  try {
    await ensureSchemaAndSeed();
    const pool = getPool();
    const [rows] = await pool.query<ProductRow[]>(
      "SELECT * FROM products WHERE slug = ? LIMIT 1",
      [slug],
    );
    if (rows[0]) return mapProductRow(rows[0]);
    return catalog.find((item) => item.slug === slug);
  } catch {
    return catalog.find((item) => item.slug === slug);
  }
}

export type OrderItemInput = {
  productId: number;
  quantity: number;
};

export type NewOrderRecord = {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
  promoCode?: string | null;
  subtotalInr: number;
  shippingInr: number;
  discountInr: number;
  totalInr: number;
  paymentMethod: "razorpay" | "cod";
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus:
    | "placed"
    | "confirmed"
    | "packed"
    | "shipped"
    | "delivered"
    | "cancelled";
  razorpayOrderId?: string | null;
  items: Array<{
    productId: number;
    productSlug: string;
    productName: string;
    productSubtitle: string;
    productImage: string;
    unitPriceInr: number;
    quantity: number;
    lineTotalInr: number;
  }>;
};

export async function createOrderInDb(order: NewOrderRecord): Promise<number> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [orderRes] = await conn.query<mysql.ResultSetHeader>(
      `INSERT INTO orders (
        order_number, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode, notes, promo_code,
        subtotal_inr, shipping_inr, discount_inr, total_inr,
        payment_method, payment_status, order_status, razorpay_order_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order.orderNumber,
        order.customerName,
        order.customerEmail,
        order.customerPhone,
        order.shippingAddress,
        order.city,
        order.state,
        order.pincode,
        order.notes || null,
        order.promoCode || null,
        order.subtotalInr,
        order.shippingInr,
        order.discountInr,
        order.totalInr,
        order.paymentMethod,
        order.paymentStatus,
        order.orderStatus,
        order.razorpayOrderId || null,
      ],
    );

    const orderId = orderRes.insertId;

    for (const item of order.items) {
      await conn.query(
        `INSERT INTO order_items (
          order_id, product_id, product_slug, product_name,
          product_subtitle, product_image, unit_price_inr, quantity, line_total_inr
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.productSlug,
          item.productName,
          item.productSubtitle,
          item.productImage,
          item.unitPriceInr,
          item.quantity,
          item.lineTotalInr,
        ],
      );

      if (order.paymentMethod === "cod") {
        await conn.query(
          "UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?",
          [item.quantity, item.productId],
        );
      }
    }

    await conn.commit();
    return orderId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

type OrderRow = RowDataPacket & {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  promo_code: string | null;
  subtotal_inr: number;
  shipping_inr: number;
  discount_inr: number;
  total_inr: number;
  payment_method: "razorpay" | "cod";
  payment_status: "pending" | "paid" | "failed";
  order_status:
    | "placed"
    | "confirmed"
    | "packed"
    | "shipped"
    | "delivered"
    | "cancelled";
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  created_at: string;
};

type OrderItemRow = RowDataPacket & {
  id: number;
  product_id: number;
  product_slug: string;
  product_name: string;
  product_subtitle: string;
  product_image: string;
  unit_price_inr: number;
  quantity: number;
  line_total_inr: number;
};

export type OrderWithItems = {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  promoCode: string | null;
  subtotalInr: number;
  shippingInr: number;
  discountInr: number;
  totalInr: number;
  paymentMethod: "razorpay" | "cod";
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus:
    | "placed"
    | "confirmed"
    | "packed"
    | "shipped"
    | "delivered"
    | "cancelled";
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  createdAt: string;
  items: Array<{
    productId: number;
    productSlug: string;
    productName: string;
    productSubtitle: string;
    productImage: string;
    unitPriceInr: number;
    quantity: number;
    lineTotalInr: number;
  }>;
};

export async function markOrderPaidInDb(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<OrderWithItems | null> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [orders] = await conn.query<OrderRow[]>(
      "SELECT * FROM orders WHERE razorpay_order_id = ? LIMIT 1 FOR UPDATE",
      [params.razorpayOrderId],
    );
    const order = orders[0];
    if (!order) {
      await conn.rollback();
      return null;
    }

    const wasPending = order.payment_status !== "paid";
    if (wasPending) {
      await conn.query(
        `UPDATE orders
         SET payment_status = 'paid',
             order_status = 'confirmed',
             razorpay_payment_id = ?,
             razorpay_signature = ?
         WHERE id = ?`,
        [params.razorpayPaymentId, params.razorpaySignature, order.id],
      );

      const [items] = await conn.query<OrderItemRow[]>(
        "SELECT * FROM order_items WHERE order_id = ?",
        [order.id],
      );

      for (const item of items) {
        await conn.query(
          "UPDATE products SET stock = GREATEST(0, stock - ?) WHERE id = ?",
          [item.quantity, item.product_id],
        );
      }
    }

    await conn.commit();
    return getOrderByNumberFromDb(order.order_number);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getOrderByNumberFromDb(
  orderNumber: string,
): Promise<OrderWithItems | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [orders] = await pool.query<OrderRow[]>(
    "SELECT * FROM orders WHERE order_number = ? LIMIT 1",
    [orderNumber],
  );
  const order = orders[0];
  if (!order) return null;

  const [items] = await pool.query<OrderItemRow[]>(
    "SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC",
    [order.id],
  );

  return {
    orderNumber: order.order_number,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    customerPhone: order.customer_phone,
    shippingAddress: order.shipping_address,
    city: order.city,
    state: order.state,
    pincode: order.pincode,
    notes: order.notes,
    promoCode: order.promo_code,
    subtotalInr: order.subtotal_inr,
    shippingInr: order.shipping_inr,
    discountInr: order.discount_inr,
    totalInr: order.total_inr,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    orderStatus: order.order_status,
    razorpayOrderId: order.razorpay_order_id,
    razorpayPaymentId: order.razorpay_payment_id,
    createdAt: new Date(order.created_at).toISOString(),
    items: items.map((item) => ({
      productId: item.product_id,
      productSlug: item.product_slug,
      productName: item.product_name,
      productSubtitle: item.product_subtitle,
      productImage: item.product_image,
      unitPriceInr: item.unit_price_inr,
      quantity: item.quantity,
      lineTotalInr: item.line_total_inr,
    })),
  };
}

export async function saveNewsletterEmail(email: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchemaAndSeed();
  const pool = getPool();
  await pool.query(
    "INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)",
    [email.toLowerCase()],
  );
}

export async function saveContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchemaAndSeed();
  const pool = getPool();
  await pool.query(
    "INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)",
    [input.name, input.email, input.phone || null, input.subject, input.message],
  );
}

