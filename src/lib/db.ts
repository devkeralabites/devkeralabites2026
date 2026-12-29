import mysql, {
  type Pool,
  type ResultSetHeader,
  type RowDataPacket,
} from "mysql2/promise";
import type {
  Product,
  ProductCategory,
  ProductVariant,
  SpiceLevel,
} from "@/data/products";
import { type UserRole } from "@/lib/auth";
import { deleteImagesFromCloudinary } from "@/lib/cloudinary";

declare global {
  var __keralaBitesPool: Pool | undefined;
  var __keralaBitesSchemaReady: Promise<void> | undefined;
  var __keralaBitesCategoryVarcharReady: Promise<void> | undefined;
  var __keralaBitesProductDraftReady: Promise<void> | undefined;
}

export function isDatabaseConfigured(): boolean {
  if (process.env.DATABASE_URL?.trim()) return true;
  return Boolean(
    process.env.MYSQL_HOST?.trim() &&
      process.env.MYSQL_USER?.trim() &&
      process.env.MYSQL_DATABASE?.trim(),
  );
}

function resolveSslOptions(hostOrUri: string | undefined): {
  minVersion: "TLSv1.2";
  rejectUnauthorized: boolean;
} | undefined {
  const flag = process.env.MYSQL_SSL?.trim().toLowerCase();
  if (flag === "false" || flag === "0") return undefined;

  const target = (hostOrUri || "").toLowerCase();
  const needsSsl =
    flag === "true" ||
    flag === "1" ||
    target.includes("tidbcloud.com") ||
    target.includes("ssl=true") ||
    target.includes("ssl-mode=required");

  if (!needsSsl) return undefined;

  return {
    minVersion: "TLSv1.2",
    rejectUnauthorized: process.env.MYSQL_SSL_REJECT_UNAUTHORIZED !== "false",
  };
}

const TRANSIENT_CODES = new Set([
  "ECONNRESET",
  "PROTOCOL_CONNECTION_LOST",
  "EPIPE",
  "ETIMEDOUT",
]);

function isTransientDbError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: string }).code;
  return Boolean(code && TRANSIENT_CODES.has(code));
}

function attachRetryOnReset(pool: Pool): Pool {
  const rawQuery = pool.query.bind(pool);
  const rawExecute = pool.execute.bind(pool);

  pool.query = (async (...args: Parameters<Pool["query"]>) => {
    try {
      return await (rawQuery as (...a: unknown[]) => Promise<unknown>)(...args);
    } catch (err) {
      if (isTransientDbError(err)) {
        return await (rawQuery as (...a: unknown[]) => Promise<unknown>)(...args);
      }
      throw err;
    }
  }) as Pool["query"];

  pool.execute = (async (...args: Parameters<Pool["execute"]>) => {
    try {
      return await (rawExecute as (...a: unknown[]) => Promise<unknown>)(...args);
    } catch (err) {
      if (isTransientDbError(err)) {
        return await (rawExecute as (...a: unknown[]) => Promise<unknown>)(...args);
      }
      throw err;
    }
  }) as Pool["execute"];

  return pool;
}

export function getPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "MySQL environment variables are not configured. Set DATABASE_URL or MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE.",
    );
  }

  if (!globalThis.__keralaBitesPool) {
    const commonOpts = {
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 3,
      idleTimeout: 30000,
      connectTimeout: 20000,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
      queueLimit: 0,
    };

    if (process.env.DATABASE_URL?.trim()) {
      const ssl = resolveSslOptions(process.env.DATABASE_URL);
      globalThis.__keralaBitesPool = attachRetryOnReset(
        mysql.createPool({
          uri: process.env.DATABASE_URL,
          ...(ssl ? { ssl } : {}),
          ...commonOpts,
        }),
      );
    } else {
      const ssl = resolveSslOptions(process.env.MYSQL_HOST);
      globalThis.__keralaBitesPool = attachRetryOnReset(
        mysql.createPool({
          host: process.env.MYSQL_HOST,
          port: Number(process.env.MYSQL_PORT || "3306"),
          user: process.env.MYSQL_USER,
          password: process.env.MYSQL_PASSWORD || "",
          database: process.env.MYSQL_DATABASE,
          ...(ssl ? { ssl } : {}),
          ...commonOpts,
        }),
      );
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
          category VARCHAR(80) NOT NULL DEFAULT 'chips',
          spice_level ENUM('mild', 'medium', 'fiery', 'sweet') NOT NULL DEFAULT 'mild',
          weight_label VARCHAR(40) NOT NULL,
          price_inr INT UNSIGNED NOT NULL,
          compare_at_inr INT UNSIGNED DEFAULT NULL,
          badge VARCHAR(40) DEFAULT NULL,
          accent VARCHAR(20) NOT NULL DEFAULT '#b4cd72',
          image VARCHAR(500) NOT NULL,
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
          product_image VARCHAR(500) NOT NULL,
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

      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          name VARCHAR(140) NOT NULL,
          email VARCHAR(160) NOT NULL,
          phone VARCHAR(24) DEFAULT NULL,
          password_hash VARCHAR(255) NOT NULL,
          role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY uq_users_email_role (email, role)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS user_addresses (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          user_id BIGINT UNSIGNED NOT NULL,
          label VARCHAR(60) NOT NULL DEFAULT 'Home',
          full_name VARCHAR(140) NOT NULL,
          phone VARCHAR(24) NOT NULL,
          street_address VARCHAR(255) NOT NULL,
          city VARCHAR(100) NOT NULL,
          state VARCHAR(100) NOT NULL DEFAULT 'Kerala',
          pincode VARCHAR(12) NOT NULL,
          is_default TINYINT(1) NOT NULL DEFAULT 0,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_addresses_user (user_id),
          CONSTRAINT fk_addresses_user
            FOREIGN KEY (user_id) REFERENCES users(id)
            ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS password_reset_otps (
          id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          email VARCHAR(160) NOT NULL,
          role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
          otp_hash VARCHAR(128) NOT NULL,
          expires_at DATETIME NOT NULL,
          used TINYINT(1) NOT NULL DEFAULT 0,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_otps_lookup (email, role, used, expires_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_content (
          id INT UNSIGNED NOT NULL AUTO_INCREMENT,
          section VARCHAR(64) NOT NULL,
          content_key VARCHAR(80) NOT NULL,
          title VARCHAR(200) DEFAULT NULL,
          subtitle VARCHAR(255) DEFAULT NULL,
          body TEXT DEFAULT NULL,
          image VARCHAR(500) DEFAULT NULL,
          cta_label VARCHAR(100) DEFAULT NULL,
          cta_href VARCHAR(255) DEFAULT NULL,
          sort_order INT UNSIGNED NOT NULL DEFAULT 0,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY uq_site_content_key (content_key),
          KEY idx_site_content_section (section, sort_order)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS product_variants (
          id INT UNSIGNED NOT NULL AUTO_INCREMENT,
          product_id INT UNSIGNED NOT NULL,
          weight_label VARCHAR(40) NOT NULL,
          price_inr INT UNSIGNED NOT NULL,
          compare_at_inr INT UNSIGNED DEFAULT NULL,
          stock INT UNSIGNED NOT NULL DEFAULT 0,
          sort_order INT UNSIGNED NOT NULL DEFAULT 0,
          PRIMARY KEY (id),
          UNIQUE KEY uq_product_variant_weight (product_id, weight_label),
          KEY idx_product_variants_product (product_id),
          CONSTRAINT fk_product_variants_product
            FOREIGN KEY (product_id) REFERENCES products(id)
            ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS weight_labels (
          id INT UNSIGNED NOT NULL AUTO_INCREMENT,
          label VARCHAR(40) NOT NULL,
          sort_order INT UNSIGNED NOT NULL DEFAULT 0,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY uq_weight_labels_label (label)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS categories (
          id INT UNSIGNED NOT NULL AUTO_INCREMENT,
          slug VARCHAR(80) NOT NULL,
          name VARCHAR(120) NOT NULL,
          description VARCHAR(255) DEFAULT NULL,
          sort_order INT UNSIGNED NOT NULL DEFAULT 0,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          UNIQUE KEY uq_categories_slug (slug)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS site_settings (
          setting_key VARCHAR(80) NOT NULL,
          setting_value TEXT NOT NULL,
          setting_group VARCHAR(40) NOT NULL DEFAULT 'general',
          label VARCHAR(120) NOT NULL,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (setting_key),
          KEY idx_site_settings_group (setting_group)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS hero_highlights (
          id INT UNSIGNED NOT NULL AUTO_INCREMENT,
          name VARCHAR(120) NOT NULL,
          image VARCHAR(500) NOT NULL,
          sort_order INT UNSIGNED NOT NULL DEFAULT 0,
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (id),
          KEY idx_hero_highlights_active_order (is_active, sort_order)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      try {
        await pool.query(
          "ALTER TABLE products MODIFY COLUMN category VARCHAR(80) NOT NULL DEFAULT 'chips'",
        );
      } catch {
        // Ignore if already migrated or lacking ALTER privilege
      }
    })().catch((err) => {
      globalThis.__keralaBitesSchemaReady = undefined;
      throw err;
    });
  }

  await globalThis.__keralaBitesSchemaReady;

  if (!globalThis.__keralaBitesCategoryVarcharReady) {
    globalThis.__keralaBitesCategoryVarcharReady = (async () => {
      try {
        await getPool().query(
          "ALTER TABLE products MODIFY COLUMN category VARCHAR(80) NOT NULL DEFAULT 'chips'",
        );
      } catch {
        // Ignore if already migrated or lacking ALTER privilege
      }
    })();
  }

  await globalThis.__keralaBitesCategoryVarcharReady;

  if (!globalThis.__keralaBitesProductDraftReady) {
    globalThis.__keralaBitesProductDraftReady = (async () => {
      try {
        await getPool().query(
          "ALTER TABLE products ADD COLUMN is_draft TINYINT(1) NOT NULL DEFAULT 0 AFTER is_featured",
        );
      } catch {
        // Ignore if column already exists or lacking ALTER privilege
      }
    })();
  }

  await globalThis.__keralaBitesProductDraftReady;
}

type ProductRow = RowDataPacket & {
  id: number;
  product_code?: string | null;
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
  images?: string | null;
  stock: number;
  is_featured: number;
  is_draft?: number;
  ingredients: string;
};

function parseImagesColumn(
  rawImages: string | null | undefined,
  primaryImage: string,
): string[] {
  const list: string[] = [];
  if (rawImages) {
    try {
      const parsed = JSON.parse(rawImages) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item.trim() && !list.includes(item.trim())) {
            list.push(item.trim());
          }
        }
      }
    } catch {
      // ignore invalid json
    }
  }
  const trimmedPrimary = primaryImage?.trim();
  if (trimmedPrimary && !list.includes(trimmedPrimary)) {
    list.unshift(trimmedPrimary);
  }
  return list;
}

type ProductVariantRow = RowDataPacket & {
  id: number;
  product_id: number;
  weight_label: string;
  price_inr: number;
  compare_at_inr: number | null;
  stock: number;
  sort_order: number;
};

function mapProductRow(
  row: ProductRow,
  variants?: ProductVariant[],
): Product {
  const images = parseImagesColumn(row.images, row.image);
  const resolvedVariants: ProductVariant[] =
    variants && variants.length > 0
      ? variants
      : [
          {
            weightLabel: row.weight_label,
            price: row.price_inr,
            compareAtPrice: row.compare_at_inr ?? undefined,
            stock: row.stock,
          },
        ];

  return {
    id: row.id,
    productCode:
      row.product_code?.trim() || `KB-${String(row.id).padStart(3, "0")}`,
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
    image: images[0] ?? row.image,
    images,
    variants: resolvedVariants,
    stock: row.stock,
    isFeatured: Boolean(row.is_featured),
    isDraft: Boolean(row.is_draft),
    ingredients: row.ingredients,
  };
}

async function hydrateProductVariants(
  pool: Pool,
  rows: ProductRow[],
): Promise<Product[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [variantRows] = await pool.query<ProductVariantRow[]>(
    `SELECT id, product_id, weight_label, price_inr, compare_at_inr, stock, sort_order
     FROM product_variants
     WHERE product_id IN (${ids.map(() => "?").join(",")})
     ORDER BY sort_order ASC, id ASC`,
    ids,
  );
  const byProduct = new Map<number, ProductVariant[]>();
  for (const v of variantRows) {
    const item: ProductVariant = {
      id: Number(v.id),
      weightLabel: String(v.weight_label),
      price: Number(v.price_inr),
      compareAtPrice: v.compare_at_inr ? Number(v.compare_at_inr) : undefined,
      stock: Number(v.stock),
    };
    const bucket = byProduct.get(v.product_id);
    if (bucket) bucket.push(item);
    else byProduct.set(v.product_id, [item]);
  }
  return rows.map((row) => mapProductRow(row, byProduct.get(row.id)));
}

/** Fetches products strictly from MySQL. */
export async function getCatalogProducts(options?: {
  includeDrafts?: boolean;
}): Promise<Product[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const sql = options?.includeDrafts
    ? "SELECT * FROM products ORDER BY id ASC"
    : "SELECT * FROM products WHERE is_draft = 0 ORDER BY id ASC";
  const [rows] = await pool.query<ProductRow[]>(sql);
  return hydrateProductVariants(pool, rows);
}

export async function getProductBySlugFromDb(
  slug: string,
): Promise<Product | undefined> {
  if (!isDatabaseConfigured()) return undefined;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<ProductRow[]>(
    "SELECT * FROM products WHERE slug = ? AND is_draft = 0 LIMIT 1",
    [slug],
  );
  if (!rows[0]) return undefined;
  const hydrated = await hydrateProductVariants(pool, rows);
  return hydrated[0];
}

export type SiteContentItem = {
  id: number;
  section: string;
  contentKey: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  image: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  sortOrder: number;
};

export type SiteContentBundle = {
  byKey: Record<string, SiteContentItem>;
  bySection: Record<string, SiteContentItem[]>;
};

type SiteContentRow = RowDataPacket & {
  id: number;
  section: string;
  content_key: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  image: string | null;
  cta_label: string | null;
  cta_href: string | null;
  sort_order: number;
};

/** Fetches all active storefront content strictly from MySQL. */
export async function getSiteContentFromDb(): Promise<SiteContentBundle> {
  const empty: SiteContentBundle = { byKey: {}, bySection: {} };
  if (!isDatabaseConfigured()) return empty;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<SiteContentRow[]>(
    "SELECT id, section, content_key, title, subtitle, body, image, cta_label, cta_href, sort_order FROM site_content WHERE is_active = 1 ORDER BY section ASC, sort_order ASC, id ASC",
  );

  const byKey: Record<string, SiteContentItem> = {};
  const bySection: Record<string, SiteContentItem[]> = {};
  for (const row of rows) {
    const item: SiteContentItem = {
      id: Number(row.id),
      section: row.section,
      contentKey: row.content_key,
      title: row.title,
      subtitle: row.subtitle,
      body: row.body,
      image: row.image,
      ctaLabel: row.cta_label,
      ctaHref: row.cta_href,
      sortOrder: Number(row.sort_order),
    };
    byKey[item.contentKey] = item;
    if (!bySection[item.section]) bySection[item.section] = [];
    bySection[item.section].push(item);
  }
  return { byKey, bySection };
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
    weightLabel?: string;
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
        if (item.weightLabel) {
          await conn.query(
            "UPDATE product_variants SET stock = GREATEST(0, stock - ?) WHERE product_id = ? AND weight_label = ?",
            [item.quantity, item.productId, item.weightLabel],
          );
        }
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
    weightLabel?: string;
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

async function hydrateOrders(
  pool: Pool,
  orderRows: OrderRow[],
): Promise<OrderWithItems[]> {
  if (orderRows.length === 0) return [];
  const orderIds = orderRows.map((o) => o.id);
  const [itemRows] = await pool.query<OrderItemRow[]>(
    `SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => "?").join(",")}) ORDER BY id ASC`,
    orderIds,
  );

  const itemsByOrder = new Map<number, OrderItemRow[]>();
  for (const item of itemRows) {
    const bucket = itemsByOrder.get(item.order_id);
    if (bucket) bucket.push(item);
    else itemsByOrder.set(item.order_id, [item]);
  }

  return orderRows.map((order) => ({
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
    items: (itemsByOrder.get(order.id) ?? []).map((item) => ({
      productId: item.product_id,
      productSlug: item.product_slug,
      productName: item.product_name,
      productSubtitle: item.product_subtitle,
      productImage: item.product_image,
      unitPriceInr: item.unit_price_inr,
      quantity: item.quantity,
      lineTotalInr: item.line_total_inr,
    })),
  }));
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
  const hydrated = await hydrateOrders(pool, orders);
  return hydrated[0] ?? null;
}

export async function getOrdersByEmailFromDb(
  email: string,
): Promise<OrderWithItems[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [orders] = await pool.query<OrderRow[]>(
    "SELECT * FROM orders WHERE LOWER(customer_email) = ? ORDER BY created_at DESC LIMIT 50",
    [email.trim().toLowerCase()],
  );
  return hydrateOrders(pool, orders);
}

export const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export async function getAllOrdersFromDb(
  status?: string,
): Promise<OrderWithItems[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();

  if (status && ORDER_STATUSES.includes(status as OrderStatus)) {
    const [orders] = await pool.query<OrderRow[]>(
      "SELECT * FROM orders WHERE order_status = ? ORDER BY created_at DESC LIMIT 100",
      [status],
    );
    return hydrateOrders(pool, orders);
  }

  const [orders] = await pool.query<OrderRow[]>(
    "SELECT * FROM orders ORDER BY created_at DESC LIMIT 100",
  );
  return hydrateOrders(pool, orders);
}

export async function updateOrderStatusInDb(
  orderNumber: string,
  status: OrderStatus,
): Promise<OrderWithItems | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();

  await pool.query(
    "UPDATE orders SET order_status = ? WHERE order_number = ?",
    [status, orderNumber],
  );
  return getOrderByNumberFromDb(orderNumber);
}

// ── Users, OTPs & Saved Addresses ─────────────────────────────────────────

export type UserRecord = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  createdAt: string;
};

interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string;
  role: UserRole;
  created_at: Date;
}

export async function findUserByEmail(
  email: string,
  role: UserRole,
): Promise<(UserRecord & { passwordHash: string }) | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [rows] = await pool.query<UserRow[]>(
    "SELECT * FROM users WHERE LOWER(email) = ? AND role = ? LIMIT 1",
    [email.trim().toLowerCase(), role],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    passwordHash: row.password_hash,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function findUserById(
  id: number,
  role: UserRole,
): Promise<UserRecord | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [rows] = await pool.query<UserRow[]>(
    "SELECT * FROM users WHERE id = ? AND role = ? LIMIT 1",
    [id, role],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function createUserInDb(input: {
  name: string;
  email: string;
  phone?: string | null;
  passwordHash: string;
  role?: UserRole;
}): Promise<UserRecord> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const role: UserRole = input.role ?? "customer";
  const normalizedEmail = input.email.trim().toLowerCase();

  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO users (name, email, phone, password_hash, role)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.name.trim(),
      normalizedEmail,
      input.phone?.trim() || null,
      input.passwordHash,
      role,
    ],
  );

  return {
    id: Number(res.insertId),
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone?.trim() || null,
    role,
    createdAt: new Date().toISOString(),
  };
}

export async function updateUserPasswordInDb(
  email: string,
  role: UserRole,
  passwordHash: string,
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [res] = await pool.query<ResultSetHeader>(
    "UPDATE users SET password_hash = ? WHERE LOWER(email) = ? AND role = ?",
    [passwordHash, email.trim().toLowerCase(), role],
  );
  return res.affectedRows > 0;
}

export async function savePasswordResetOtpInDb(input: {
  email: string;
  role: UserRole;
  otpHash: string;
  expiresInMinutes?: number;
}): Promise<void> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const email = input.email.trim().toLowerCase();
  const mins = input.expiresInMinutes ?? 10;

  // Invalidate previous unused OTPs for this email & role
  await pool.query(
    "UPDATE password_reset_otps SET used = 1 WHERE LOWER(email) = ? AND role = ? AND used = 0",
    [email, input.role],
  );

  await pool.query(
    `INSERT INTO password_reset_otps (email, role, otp_hash, expires_at)
     VALUES (?, ?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
    [email, input.role, input.otpHash, mins],
  );
}

export async function verifyAndConsumeOtpInDb(input: {
  email: string;
  role: UserRole;
  otpHash: string;
}): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const email = input.email.trim().toLowerCase();

  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id FROM password_reset_otps
     WHERE LOWER(email) = ? AND role = ? AND otp_hash = ? AND used = 0 AND expires_at >= NOW()
     ORDER BY id DESC LIMIT 1`,
    [email, input.role, input.otpHash],
  );

  const match = rows[0];
  if (!match) return false;

  await pool.query("UPDATE password_reset_otps SET used = 1 WHERE id = ?", [
    match.id,
  ]);
  return true;
}

export type UserAddress = {
  id: number;
  userId: number;
  label: string;
  fullName: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

interface AddressRow extends RowDataPacket {
  id: number;
  user_id: number;
  label: string;
  full_name: string;
  phone: string;
  street_address: string;
  city: string;
  state: string;
  pincode: string;
  is_default: number;
}

function mapAddressRow(row: AddressRow): UserAddress {
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    label: row.label,
    fullName: row.full_name,
    phone: row.phone,
    streetAddress: row.street_address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    isDefault: Boolean(row.is_default),
  };
}

export async function getUserAddressesFromDb(
  userId: number,
): Promise<UserAddress[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [rows] = await pool.query<AddressRow[]>(
    "SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC",
    [userId],
  );
  return rows.map(mapAddressRow);
}

export async function createUserAddressInDb(input: {
  userId: number;
  label: string;
  fullName: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}): Promise<UserAddress> {
  await ensureSchemaAndSeed();
  const pool = getPool();

  const existing = await getUserAddressesFromDb(input.userId);
  const makeDefault = Boolean(input.isDefault) || existing.length === 0;

  if (makeDefault) {
    await pool.query(
      "UPDATE user_addresses SET is_default = 0 WHERE user_id = ?",
      [input.userId],
    );
  }

  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO user_addresses
      (user_id, label, full_name, phone, street_address, city, state, pincode, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.userId,
      input.label.trim() || "Home",
      input.fullName.trim(),
      input.phone.trim(),
      input.streetAddress.trim(),
      input.city.trim(),
      input.state.trim() || "Kerala",
      input.pincode.trim(),
      makeDefault ? 1 : 0,
    ],
  );

  return {
    id: Number(res.insertId),
    userId: input.userId,
    label: input.label.trim() || "Home",
    fullName: input.fullName.trim(),
    phone: input.phone.trim(),
    streetAddress: input.streetAddress.trim(),
    city: input.city.trim(),
    state: input.state.trim() || "Kerala",
    pincode: input.pincode.trim(),
    isDefault: makeDefault,
  };
}

export async function setDefaultUserAddressInDb(
  userId: number,
  addressId: number,
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchemaAndSeed();
  const pool = getPool();

  await pool.query(
    "UPDATE user_addresses SET is_default = 0 WHERE user_id = ?",
    [userId],
  );
  await pool.query(
    "UPDATE user_addresses SET is_default = 1 WHERE id = ? AND user_id = ?",
    [addressId, userId],
  );
}

export async function deleteUserAddressInDb(
  userId: number,
  addressId: number,
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSchemaAndSeed();
  const pool = getPool();

  await pool.query(
    "DELETE FROM user_addresses WHERE id = ? AND user_id = ?",
    [addressId, userId],
  );
}

export async function updateProductImageInDb(
  productId: number,
  imageUrl: string,
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();

  // Ensure existing local tables can hold full Cloudinary URLs
  await pool.query(
    "ALTER TABLE products MODIFY COLUMN image VARCHAR(500) NOT NULL",
  ).catch(() => {});

  const [res] = await pool.query<ResultSetHeader>(
    "UPDATE products SET image = ? WHERE id = ?",
    [imageUrl.trim(), productId],
  );
  return res.affectedRows > 0;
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

// ── Admin CMS & Store Management Helpers ──────────────────────────────────

export type AdminProductInput = {
  slug?: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  spiceLevel: SpiceLevel;
  weightLabel: string;
  price: number;
  compareAtPrice?: number | null;
  badge?: string | null;
  accent?: string;
  image: string;
  images?: string[];
  variants?: ProductVariant[];
  stock: number;
  isFeatured: boolean;
  isDraft?: boolean;
  ingredients: string;
};

function normalizeVariants(input: AdminProductInput): ProductVariant[] {
  const seen = new Set<string>();
  const cleaned: ProductVariant[] = [];
  for (const v of input.variants ?? []) {
    const label = v.weightLabel?.trim();
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push({
      weightLabel: label,
      price: Math.max(0, Math.round(Number(v.price ?? 0))),
      compareAtPrice:
        v.compareAtPrice && Number(v.compareAtPrice) > 0
          ? Math.round(Number(v.compareAtPrice))
          : undefined,
      stock: Math.max(0, Math.round(Number(v.stock ?? 0))),
    });
  }
  if (cleaned.length === 0) {
    cleaned.push({
      weightLabel: input.weightLabel?.trim() || "150 g",
      price: Math.max(0, Math.round(Number(input.price ?? 0))),
      compareAtPrice:
        input.compareAtPrice && Number(input.compareAtPrice) > 0
          ? Math.round(Number(input.compareAtPrice))
          : undefined,
      stock: Math.max(0, Math.round(Number(input.stock ?? 0))),
    });
  }
  return cleaned;
}

async function syncProductVariantsInDb(
  pool: Pool,
  productId: number,
  variants: ProductVariant[],
): Promise<void> {
  await pool.query("DELETE FROM product_variants WHERE product_id = ?", [
    productId,
  ]);
  for (let idx = 0; idx < variants.length; idx++) {
    const v = variants[idx];
    await pool.query(
      `INSERT INTO product_variants (product_id, weight_label, price_inr, compare_at_inr, stock, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        productId,
        v.weightLabel,
        v.price,
        v.compareAtPrice ?? null,
        v.stock,
        idx + 1,
      ],
    );
  }
}

function slugifyProduct(
  name: string,
  subtitle: string,
  weightLabel: string,
): string {
  const parts = [name, subtitle];
  if (
    weightLabel &&
    !subtitle.toLowerCase().includes(weightLabel.toLowerCase())
  ) {
    parts.push(weightLabel);
  }
  const base = parts
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
  return base || `product-${Date.now()}`;
}

export async function createProductInDb(
  input: AdminProductInput,
): Promise<Product> {
  await ensureSchemaAndSeed();
  const pool = getPool();

  const variants = normalizeVariants(input);
  const primary = variants[0];
  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);

  const normalizedImages = (input.images ?? [])
    .map((u) => u.trim())
    .filter(Boolean);
  const primaryImage = input.image?.trim() || normalizedImages[0] || "";
  if (primaryImage && !normalizedImages.includes(primaryImage)) {
    normalizedImages.unshift(primaryImage);
  }

  let slug =
    input.slug?.trim().toLowerCase() ||
    slugifyProduct(input.name, input.subtitle, primary.weightLabel);
  const [slugRows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM products WHERE slug = ? LIMIT 1",
    [slug],
  );
  if (slugRows.length > 0) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO products
      (slug, name, subtitle, description, category, spice_level, weight_label, price_inr, compare_at_inr, badge, accent, image, images, stock, is_featured, is_draft, ingredients)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      input.name.trim(),
      input.subtitle.trim(),
      input.description.trim(),
      input.category,
      input.spiceLevel,
      primary.weightLabel,
      primary.price,
      primary.compareAtPrice ?? null,
      input.badge?.trim() || null,
      input.accent?.trim() || "#b4cd72",
      primaryImage,
      normalizedImages.length > 0 ? JSON.stringify(normalizedImages) : null,
      totalStock,
      input.isFeatured ? 1 : 0,
      input.isDraft ? 1 : 0,
      input.ingredients.trim(),
    ],
  );

  const productCode = `KB-${String(res.insertId).padStart(3, "0")}`;
  await pool.query("UPDATE products SET product_code = ? WHERE id = ?", [
    productCode,
    res.insertId,
  ]);
  await syncProductVariantsInDb(pool, res.insertId, variants);

  const [rows] = await pool.query<ProductRow[]>(
    "SELECT * FROM products WHERE id = ? LIMIT 1",
    [res.insertId],
  );
  const hydrated = await hydrateProductVariants(pool, rows);
  return hydrated[0];
}

export async function updateProductInDb(
  id: number,
  input: AdminProductInput,
): Promise<Product | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();

  const variants = normalizeVariants(input);
  const primary = variants[0];
  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);

  const normalizedImages = (input.images ?? [])
    .map((u) => u.trim())
    .filter(Boolean);
  const primaryImage = input.image?.trim() || normalizedImages[0] || "";
  if (primaryImage && !normalizedImages.includes(primaryImage)) {
    normalizedImages.unshift(primaryImage);
  }

  const [prevRows] = await pool.query<RowDataPacket[]>(
    "SELECT image, images FROM products WHERE id = ? LIMIT 1",
    [id],
  );
  const oldUrls: string[] = [];
  if (prevRows[0]) {
    if (prevRows[0].image) oldUrls.push(String(prevRows[0].image));
    oldUrls.push(
      ...parseImagesColumn(
        prevRows[0].images as string | null | undefined,
        String(prevRows[0].image ?? ""),
      ),
    );
  }

  await pool.query(
    `UPDATE products
     SET name = ?, subtitle = ?, description = ?, category = ?, spice_level = ?,
         weight_label = ?, price_inr = ?, compare_at_inr = ?,
         image = ?, images = ?, stock = ?, is_featured = ?, is_draft = ?, ingredients = ?
     WHERE id = ?`,
    [
      input.name.trim(),
      input.subtitle.trim(),
      input.description.trim(),
      input.category,
      input.spiceLevel,
      primary.weightLabel,
      primary.price,
      primary.compareAtPrice ?? null,
      primaryImage,
      normalizedImages.length > 0 ? JSON.stringify(normalizedImages) : null,
      totalStock,
      input.isFeatured ? 1 : 0,
      input.isDraft ? 1 : 0,
      input.ingredients.trim(),
      id,
    ],
  );
  await syncProductVariantsInDb(pool, id, variants);

  const removedUrls = oldUrls.filter((u) => !normalizedImages.includes(u));
  if (removedUrls.length > 0) {
    await deleteImagesFromCloudinary(removedUrls);
  }

  const [rows] = await pool.query<ProductRow[]>(
    "SELECT * FROM products WHERE id = ? LIMIT 1",
    [id],
  );
  if (!rows[0]) return null;
  const hydrated = await hydrateProductVariants(pool, rows);
  return hydrated[0];
}

export async function getProductImageUrlsByIdFromDb(
  id: number,
): Promise<string[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<
    (RowDataPacket & Pick<ProductRow, "image" | "images">)[]
  >("SELECT image, images FROM products WHERE id = ? LIMIT 1", [id]);
  if (!rows[0]) return [];
  return parseImagesColumn(rows[0].images, rows[0].image);
}

export async function filterUnreferencedImageUrlsInDb(
  urls: string[],
): Promise<string[]> {
  const uniqueUrls = Array.from(
    new Set(urls.map((u) => u.trim()).filter(Boolean)),
  );
  if (uniqueUrls.length === 0 || !isDatabaseConfigured()) return [];

  await ensureSchemaAndSeed();
  const pool = getPool();

  const referenced = new Set<string>();
  const [productRows] = await pool.query<
    (RowDataPacket & Pick<ProductRow, "image" | "images">)[]
  >("SELECT image, images FROM products");
  for (const row of productRows) {
    for (const img of parseImagesColumn(row.images, row.image)) {
      referenced.add(img);
    }
  }

  const [contentRows] = await pool.query<(RowDataPacket & { image: string })[]>(
    "SELECT image FROM site_content WHERE image <> ''",
  );
  for (const row of contentRows) {
    if (row.image) referenced.add(row.image.trim());
  }

  const [highlightRows] = await pool.query<
    (RowDataPacket & { image: string })[]
  >("SELECT image FROM hero_highlights WHERE image <> ''");
  for (const row of highlightRows) {
    if (row.image) referenced.add(row.image.trim());
  }

  return uniqueUrls.filter((url) => !referenced.has(url));
}

export async function deleteProductInDb(id: number): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [prevRows] = await pool.query<RowDataPacket[]>(
    "SELECT image, images FROM products WHERE id = ? LIMIT 1",
    [id],
  );
  const [res] = await pool.query<ResultSetHeader>(
    "DELETE FROM products WHERE id = ?",
    [id],
  );
  if (res.affectedRows > 0 && prevRows[0]) {
    const urls = [
      String(prevRows[0].image ?? ""),
      ...parseImagesColumn(
        prevRows[0].images as string | null | undefined,
        String(prevRows[0].image ?? ""),
      ),
    ];
    await deleteImagesFromCloudinary(urls);
  }
  return res.affectedRows > 0;
}

export type AdminSiteContentRecord = SiteContentItem & {
  isActive: boolean;
};

type AdminSiteContentRow = SiteContentRow & {
  is_active: number;
};

export async function getAllSiteContentAdminFromDb(): Promise<
  AdminSiteContentRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<AdminSiteContentRow[]>(
    "SELECT id, section, content_key, title, subtitle, body, image, cta_label, cta_href, sort_order, is_active FROM site_content ORDER BY section ASC, sort_order ASC, id ASC",
  );
  return rows.map((row) => ({
    id: Number(row.id),
    section: row.section,
    contentKey: row.content_key,
    title: row.title,
    subtitle: row.subtitle,
    body: row.body,
    image: row.image,
    ctaLabel: row.cta_label,
    ctaHref: row.cta_href,
    sortOrder: Number(row.sort_order),
    isActive: Boolean(row.is_active),
  }));
}

export async function upsertSiteContentInDb(input: {
  id?: number;
  section: string;
  contentKey: string;
  title?: string | null;
  subtitle?: string | null;
  body?: string | null;
  image?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<AdminSiteContentRecord> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const section = input.section.trim().toLowerCase();
  const contentKey = input.contentKey.trim().toLowerCase();
  const sortOrder = Math.max(0, Math.round(input.sortOrder ?? 0));
  const isActive = input.isActive ?? true;

  if (input.id) {
    await pool.query(
      `UPDATE site_content
       SET section = ?, content_key = ?, title = ?, subtitle = ?, body = ?,
           image = ?, cta_label = ?, cta_href = ?, sort_order = ?, is_active = ?
       WHERE id = ?`,
      [
        section,
        contentKey,
        input.title?.trim() || null,
        input.subtitle?.trim() || null,
        input.body?.trim() || null,
        input.image?.trim() || null,
        input.ctaLabel?.trim() || null,
        input.ctaHref?.trim() || null,
        sortOrder,
        isActive ? 1 : 0,
        input.id,
      ],
    );
    return {
      id: input.id,
      section,
      contentKey,
      title: input.title?.trim() || null,
      subtitle: input.subtitle?.trim() || null,
      body: input.body?.trim() || null,
      image: input.image?.trim() || null,
      ctaLabel: input.ctaLabel?.trim() || null,
      ctaHref: input.ctaHref?.trim() || null,
      sortOrder,
      isActive,
    };
  }

  const [res] = await pool.query<ResultSetHeader>(
    `INSERT INTO site_content
      (section, content_key, title, subtitle, body, image, cta_label, cta_href, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       section = VALUES(section),
       title = VALUES(title),
       subtitle = VALUES(subtitle),
       body = VALUES(body),
       image = VALUES(image),
       cta_label = VALUES(cta_label),
       cta_href = VALUES(cta_href),
       sort_order = VALUES(sort_order),
       is_active = VALUES(is_active)`,
    [
      section,
      contentKey,
      input.title?.trim() || null,
      input.subtitle?.trim() || null,
      input.body?.trim() || null,
      input.image?.trim() || null,
      input.ctaLabel?.trim() || null,
      input.ctaHref?.trim() || null,
      sortOrder,
      isActive ? 1 : 0,
    ],
  );

  const [rows] = await pool.query<AdminSiteContentRow[]>(
    "SELECT id, section, content_key, title, subtitle, body, image, cta_label, cta_href, sort_order, is_active FROM site_content WHERE content_key = ? LIMIT 1",
    [contentKey],
  );
  const saved = rows[0];
  return {
    id: Number(saved?.id ?? res.insertId),
    section: saved?.section ?? section,
    contentKey: saved?.content_key ?? contentKey,
    title: saved?.title ?? null,
    subtitle: saved?.subtitle ?? null,
    body: saved?.body ?? null,
    image: saved?.image ?? null,
    ctaLabel: saved?.cta_label ?? null,
    ctaHref: saved?.cta_href ?? null,
    sortOrder: Number(saved?.sort_order ?? sortOrder),
    isActive: Boolean(saved?.is_active ?? isActive),
  };
}

export async function updateSiteContentImageInDb(
  contentKey: string,
  imageUrl: string,
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [res] = await pool.query<ResultSetHeader>(
    "UPDATE site_content SET image = ? WHERE content_key = ?",
    [imageUrl.trim(), contentKey.trim().toLowerCase()],
  );
  return res.affectedRows > 0;
}

export async function deleteSiteContentInDb(id: number): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [prevRows] = await pool.query<RowDataPacket[]>(
    "SELECT image FROM site_content WHERE id = ? LIMIT 1",
    [id],
  );
  const [res] = await pool.query<ResultSetHeader>(
    "DELETE FROM site_content WHERE id = ?",
    [id],
  );
  if (res.affectedRows > 0 && prevRows[0]?.image) {
    await deleteImagesFromCloudinary([String(prevRows[0].image)]);
  }
  return res.affectedRows > 0;
}

export type ContactMessageRecord = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  createdAt: string;
};

type ContactMessageRow = RowDataPacket & {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  created_at: Date;
};

export async function getContactMessagesFromDb(): Promise<ContactMessageRecord[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<ContactMessageRow[]>(
    "SELECT id, name, email, phone, subject, message, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 200",
  );
  return rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export type NewsletterSubscriberRecord = {
  id: number;
  email: string;
  createdAt: string;
};

type NewsletterRow = RowDataPacket & {
  id: number;
  email: string;
  created_at: Date;
};

export async function getNewsletterSubscribersFromDb(): Promise<
  NewsletterSubscriberRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<NewsletterRow[]>(
    "SELECT id, email, created_at FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 500",
  );
  return rows.map((row) => ({
    id: Number(row.id),
    email: row.email,
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export type HeroHighlightItem = {
  id: number;
  name: string;
  image: string;
  sortOrder: number;
};

type HeroHighlightRow = RowDataPacket & {
  id: number;
  name: string;
  image: string;
  sort_order: number;
};

/** Fetches active hero bottom highlight items ordered by sort_order. */
export async function getHeroHighlightsFromDb(): Promise<HeroHighlightItem[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<HeroHighlightRow[]>(
    "SELECT id, name, image, sort_order FROM hero_highlights WHERE is_active = 1 ORDER BY sort_order ASC, id ASC",
  );
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    image: String(row.image),
    sortOrder: Number(row.sort_order ?? 0),
  }));
}

