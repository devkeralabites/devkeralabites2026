import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import type { UserRole } from "@/lib/auth";
import { deleteImagesFromCloudinary } from "@/lib/cloudinary";
import { ensureSchemaAndSeed, getPool, isDatabaseConfigured } from "@/lib/db";

// ── Types ────────────────────────────────────────────────────────────────────

export type TimeSeriesPoint = {
  label: string;
  revenueInr: number;
  orders: number;
};

export type OverviewDashboardData = {
  kpis: {
    totalRevenueInr: number;
    paidRevenueInr: number;
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    averageOrderValueInr: number;
    totalCustomers: number;
    totalProducts: number;
    lowStockCount: number;
    outOfStockCount: number;
    lowStockThreshold: number;
    newsletterCount: number;
    contactCount: number;
  };
  dailySeries: TimeSeriesPoint[];
  statusBreakdown: Array<{ status: string; count: number; revenueInr: number }>;
  recentOrders: Array<{
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    totalInr: number;
    orderStatus: string;
    paymentStatus: string;
    paymentMethod: string;
    createdAt: string;
  }>;
  lowStockProducts: Array<{
    id: number;
    name: string;
    subtitle: string;
    category: string;
    stock: number;
    price: number;
  }>;
};

export type SalesReportFilter = {
  year?: number | null;
  month?: number | null;
  date?: string | null; // YYYY-MM-DD
};

export type SalesAndPerformanceData = {
  summary: {
    grossRevenueInr: number;
    paidRevenueInr: number;
    pendingRevenueInr: number;
    failedRevenueInr: number;
    totalOrders: number;
    averageOrderValueInr: number;
    totalUnitsSold: number;
  };
  dailyRevenue: TimeSeriesPoint[];
  monthlyRevenue: TimeSeriesPoint[];
  availableYears: number[];
};

export type AdminCustomerRecord = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  orderCount: number;
  totalSpentInr: number;
  addressCount: number;
  createdAt: string;
};

export type AdminCategoryRecord = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
};

export type AdminSettingRecord = {
  settingKey: string;
  settingValue: string;
  settingGroup: string;
  label: string;
  updatedAt: string;
};

// ── Overview Dashboard ───────────────────────────────────────────────────────

export async function getOverviewStatsFromDb(): Promise<OverviewDashboardData> {
  const empty: OverviewDashboardData = {
    kpis: {
      totalRevenueInr: 0,
      paidRevenueInr: 0,
      totalOrders: 0,
      pendingOrders: 0,
      deliveredOrders: 0,
      cancelledOrders: 0,
      averageOrderValueInr: 0,
      totalCustomers: 0,
      totalProducts: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
      lowStockThreshold: 15,
      newsletterCount: 0,
      contactCount: 0,
    },
    dailySeries: [],
    statusBreakdown: [],
    recentOrders: [],
    lowStockProducts: [],
  };
  if (!isDatabaseConfigured()) return empty;
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [thresholdRows] = await pool.query<RowDataPacket[]>(
    "SELECT setting_value FROM site_settings WHERE setting_key = 'low_stock_threshold' LIMIT 1",
  );
  const lowStockThreshold = Math.max(
    1,
    Number(thresholdRows[0]?.setting_value ?? 15) || 15,
  );

  const [
    [orderStatsRows],
    [customerCountRows],
    [productStatsRows],
    [newsletterRows],
    [contactRows],
    [dailyRows],
    [statusRows],
    [recentOrderRows],
    [lowStockRows],
  ] = await Promise.all([
    pool.query<RowDataPacket[]>(`
      SELECT
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN order_status != 'cancelled' THEN total_inr ELSE 0 END), 0) AS total_revenue,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_inr ELSE 0 END), 0) AS paid_revenue,
        COALESCE(SUM(CASE WHEN order_status IN ('placed', 'confirmed', 'packed', 'shipped') THEN 1 ELSE 0 END), 0) AS pending_orders,
        COALESCE(SUM(CASE WHEN order_status = 'delivered' THEN 1 ELSE 0 END), 0) AS delivered_orders,
        COALESCE(SUM(CASE WHEN order_status = 'cancelled' THEN 1 ELSE 0 END), 0) AS cancelled_orders
      FROM orders
    `),
    pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM users WHERE role = 'customer'",
    ),
    pool.query<RowDataPacket[]>(
      `SELECT
        COUNT(*) AS total_products,
        COALESCE(SUM(CASE WHEN stock > 0 AND stock <= ? THEN 1 ELSE 0 END), 0) AS low_stock,
        COALESCE(SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END), 0) AS out_of_stock
      FROM products`,
      [lowStockThreshold],
    ),
    pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM newsletter_subscribers",
    ),
    pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM contact_messages",
    ),
    pool.query<RowDataPacket[]>(`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m-%d') AS day_label,
        COUNT(*) AS orders,
        COALESCE(SUM(CASE WHEN order_status != 'cancelled' THEN total_inr ELSE 0 END), 0) AS revenue
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
      GROUP BY day_label
      ORDER BY day_label ASC
    `),
    pool.query<RowDataPacket[]>(`
      SELECT
        order_status AS status,
        COUNT(*) AS cnt,
        COALESCE(SUM(total_inr), 0) AS revenue
      FROM orders
      GROUP BY order_status
      ORDER BY cnt DESC
    `),
    pool.query<RowDataPacket[]>(`
      SELECT order_number, customer_name, customer_email, total_inr, order_status, payment_status, payment_method, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 6
    `),
    pool.query<RowDataPacket[]>(
      `SELECT id, name, subtitle, category, stock, price_inr
       FROM products
       WHERE stock <= ?
       ORDER BY stock ASC, id ASC
       LIMIT 10`,
      [lowStockThreshold],
    ),
  ]);

  const os = orderStatsRows[0] ?? {};
  const totalOrders = Number(os.total_orders ?? 0);
  const totalRevenueInr = Number(os.total_revenue ?? 0);
  const nonCancelled = totalOrders - Number(os.cancelled_orders ?? 0);

  return {
    kpis: {
      totalRevenueInr,
      paidRevenueInr: Number(os.paid_revenue ?? 0),
      totalOrders,
      pendingOrders: Number(os.pending_orders ?? 0),
      deliveredOrders: Number(os.delivered_orders ?? 0),
      cancelledOrders: Number(os.cancelled_orders ?? 0),
      averageOrderValueInr:
        nonCancelled > 0 ? Math.round(totalRevenueInr / nonCancelled) : 0,
      totalCustomers: Number(customerCountRows[0]?.cnt ?? 0),
      totalProducts: Number(productStatsRows[0]?.total_products ?? 0),
      lowStockCount: Number(productStatsRows[0]?.low_stock ?? 0),
      outOfStockCount: Number(productStatsRows[0]?.out_of_stock ?? 0),
      lowStockThreshold,
      newsletterCount: Number(newsletterRows[0]?.cnt ?? 0),
      contactCount: Number(contactRows[0]?.cnt ?? 0),
    },
    dailySeries: dailyRows.map((r) => ({
      label: String(r.day_label),
      orders: Number(r.orders ?? 0),
      revenueInr: Number(r.revenue ?? 0),
    })),
    statusBreakdown: statusRows.map((r) => ({
      status: String(r.status),
      count: Number(r.cnt ?? 0),
      revenueInr: Number(r.revenue ?? 0),
    })),
    recentOrders: recentOrderRows.map((r) => ({
      orderNumber: String(r.order_number),
      customerName: String(r.customer_name),
      customerEmail: String(r.customer_email),
      totalInr: Number(r.total_inr ?? 0),
      orderStatus: String(r.order_status),
      paymentStatus: String(r.payment_status),
      paymentMethod: String(r.payment_method),
      createdAt: new Date(r.created_at).toISOString(),
    })),
    lowStockProducts: lowStockRows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      subtitle: String(r.subtitle),
      category: String(r.category),
      stock: Number(r.stock ?? 0),
      price: Number(r.price_inr ?? 0),
    })),
  };
}

// ── Sales & Revenue Reports ──────────────────────────────────────────────────

export async function getSalesAndPerformanceReportsFromDb(
  filter: SalesReportFilter = {},
): Promise<SalesAndPerformanceData> {
  const currentYear = new Date().getFullYear();
  const empty: SalesAndPerformanceData = {
    summary: {
      grossRevenueInr: 0,
      paidRevenueInr: 0,
      pendingRevenueInr: 0,
      failedRevenueInr: 0,
      totalOrders: 0,
      averageOrderValueInr: 0,
      totalUnitsSold: 0,
    },
    dailyRevenue: [],
    monthlyRevenue: [],
    availableYears: [currentYear],
  };
  if (!isDatabaseConfigured()) return empty;
  await ensureSchemaAndSeed();
  const pool = getPool();

  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (filter.date && /^\d{4}-\d{2}-\d{2}$/.test(filter.date)) {
    conditions.push("DATE(o.created_at) = ?");
    params.push(filter.date);
  } else {
    if (filter.year && Number.isInteger(filter.year)) {
      conditions.push("YEAR(o.created_at) = ?");
      params.push(filter.year);
    }
    if (
      filter.month &&
      Number.isInteger(filter.month) &&
      filter.month >= 1 &&
      filter.month <= 12
    ) {
      conditions.push("MONTH(o.created_at) = ?");
      params.push(filter.month);
    }
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const whereAnd =
    conditions.length > 0 ? `AND ${conditions.join(" AND ")}` : "";

  const [[summaryRows], [unitsRows], [dailyRows], [monthlyRows], [yearRows]] =
    await Promise.all([
      pool.query<RowDataPacket[]>(
        `
        SELECT
          COUNT(*) AS total_orders,
          COALESCE(SUM(CASE WHEN o.order_status != 'cancelled' THEN o.total_inr ELSE 0 END), 0) AS gross_revenue,
          COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_inr ELSE 0 END), 0) AS paid_revenue,
          COALESCE(SUM(CASE WHEN o.payment_status = 'pending' AND o.order_status != 'cancelled' THEN o.total_inr ELSE 0 END), 0) AS pending_revenue,
          COALESCE(SUM(CASE WHEN o.payment_status = 'failed' THEN o.total_inr ELSE 0 END), 0) AS failed_revenue,
          COALESCE(SUM(CASE WHEN o.order_status != 'cancelled' THEN 1 ELSE 0 END), 0) AS active_orders
        FROM orders o
        ${whereClause}
      `,
        params,
      ),
      pool.query<RowDataPacket[]>(
        `
        SELECT COALESCE(SUM(oi.quantity), 0) AS total_units
        FROM order_items oi
        INNER JOIN orders o ON o.id = oi.order_id
        WHERE o.order_status != 'cancelled' ${whereAnd}
      `,
        params,
      ),
      pool.query<RowDataPacket[]>(
        `
        SELECT
          DATE_FORMAT(o.created_at, '%Y-%m-%d') AS label,
          COUNT(*) AS orders,
          COALESCE(SUM(CASE WHEN o.order_status != 'cancelled' THEN o.total_inr ELSE 0 END), 0) AS revenue
        FROM orders o
        ${
          conditions.length > 0
            ? whereClause
            : "WHERE o.created_at >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)"
        }
        GROUP BY label
        ORDER BY label ASC
      `,
        params,
      ),
      pool.query<RowDataPacket[]>(
        `
        SELECT
          DATE_FORMAT(o.created_at, '%Y-%m') AS label,
          COUNT(*) AS orders,
          COALESCE(SUM(CASE WHEN o.order_status != 'cancelled' THEN o.total_inr ELSE 0 END), 0) AS revenue
        FROM orders o
        ${
          conditions.length > 0
            ? whereClause
            : "WHERE o.created_at >= DATE_SUB(CURDATE(), INTERVAL 11 MONTH)"
        }
        GROUP BY label
        ORDER BY label ASC
      `,
        params,
      ),
      pool.query<RowDataPacket[]>(
        "SELECT DISTINCT YEAR(created_at) AS y FROM orders ORDER BY y DESC",
      ),
    ]);

  const s = summaryRows[0] ?? {};
  const grossRevenueInr = Number(s.gross_revenue ?? 0);
  const activeOrders = Number(s.active_orders ?? 0);
  const yearSet = new Set<number>([currentYear]);
  for (const row of yearRows) {
    const y = Number(row.y);
    if (Number.isInteger(y) && y > 2000) yearSet.add(y);
  }

  return {
    summary: {
      grossRevenueInr,
      paidRevenueInr: Number(s.paid_revenue ?? 0),
      pendingRevenueInr: Number(s.pending_revenue ?? 0),
      failedRevenueInr: Number(s.failed_revenue ?? 0),
      totalOrders: Number(s.total_orders ?? 0),
      averageOrderValueInr:
        activeOrders > 0 ? Math.round(grossRevenueInr / activeOrders) : 0,
      totalUnitsSold: Number(unitsRows[0]?.total_units ?? 0),
    },
    dailyRevenue: dailyRows.map((r) => ({
      label: String(r.label),
      orders: Number(r.orders ?? 0),
      revenueInr: Number(r.revenue ?? 0),
    })),
    monthlyRevenue: monthlyRows.map((r) => ({
      label: String(r.label),
      orders: Number(r.orders ?? 0),
      revenueInr: Number(r.revenue ?? 0),
    })),
    availableYears: Array.from(yearSet).sort((a, b) => b - a),
  };
}

// ── Customers Management ─────────────────────────────────────────────────────

export async function getAdminCustomersFromDb(): Promise<AdminCustomerRecord[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();

  const [rows] = await pool.query<RowDataPacket[]>(`
    SELECT
      u.id,
      u.name,
      u.email,
      u.phone,
      u.role,
      u.created_at,
      COALESCE(o.order_count, 0) AS order_count,
      COALESCE(o.total_spent, 0) AS total_spent,
      COALESCE(a.addr_count, 0) AS address_count
    FROM users u
    LEFT JOIN (
      SELECT LOWER(customer_email) AS email, COUNT(*) AS order_count,
             SUM(CASE WHEN order_status != 'cancelled' THEN total_inr ELSE 0 END) AS total_spent
      FROM orders
      GROUP BY LOWER(customer_email)
    ) o ON o.email = LOWER(u.email)
    LEFT JOIN (
      SELECT user_id, COUNT(*) AS addr_count FROM user_addresses GROUP BY user_id
    ) a ON a.user_id = u.id
    WHERE u.role = 'customer'
    ORDER BY u.created_at DESC
    LIMIT 300
  `);

  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: r.phone ? String(r.phone) : null,
    role: r.role as UserRole,
    orderCount: Number(r.order_count ?? 0),
    totalSpentInr: Number(r.total_spent ?? 0),
    addressCount: Number(r.address_count ?? 0),
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

// ── Inventory Management ─────────────────────────────────────────────────────

export async function updateProductStockInDb(
  productId: number,
  stock: number,
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [res] = await pool.query<ResultSetHeader>(
    "UPDATE products SET stock = ? WHERE id = ?",
    [Math.max(0, Math.round(stock)), productId],
  );
  return res.affectedRows > 0;
}

// ── Categories Management ────────────────────────────────────────────────────

export async function getCategoriesAdminFromDb(): Promise<
  AdminCategoryRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(`
    SELECT
      c.id, c.slug, c.name, c.description, c.sort_order, c.is_active,
      COUNT(p.id) AS product_count
    FROM categories c
    LEFT JOIN products p ON p.category = c.slug
    GROUP BY c.id
    ORDER BY c.sort_order ASC, c.id ASC
  `);
  return rows.map((r) => ({
    id: Number(r.id),
    slug: String(r.slug),
    name: String(r.name),
    description: r.description ? String(r.description) : null,
    sortOrder: Number(r.sort_order ?? 0),
    isActive: Boolean(r.is_active),
    productCount: Number(r.product_count ?? 0),
  }));
}

export async function createCategoryInDb(input: {
  slug: string;
  name: string;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<AdminCategoryRecord> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const slug = input.slug.trim().toLowerCase();
  const name = input.name.trim();
  const sortOrder = Math.max(0, Math.round(input.sortOrder ?? 0));
  const isActive = input.isActive ?? true;
  const [res] = await pool.query<ResultSetHeader>(
    "INSERT INTO categories (slug, name, description, sort_order, is_active) VALUES (?, ?, ?, ?, ?)",
    [slug, name, input.description?.trim() || null, sortOrder, isActive ? 1 : 0],
  );
  return {
    id: Number(res.insertId),
    slug,
    name,
    description: input.description?.trim() || null,
    sortOrder,
    isActive,
    productCount: 0,
  };
}

export async function updateCategoryInDb(
  id: number,
  input: {
    slug: string;
    name: string;
    description?: string | null;
    sortOrder?: number;
    isActive?: boolean;
  },
): Promise<AdminCategoryRecord | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const slug = input.slug.trim().toLowerCase();
  const name = input.name.trim();
  const sortOrder = Math.max(0, Math.round(input.sortOrder ?? 0));
  const isActive = input.isActive ?? true;
  const [res] = await pool.query<ResultSetHeader>(
    "UPDATE categories SET slug = ?, name = ?, description = ?, sort_order = ?, is_active = ? WHERE id = ?",
    [
      slug,
      name,
      input.description?.trim() || null,
      sortOrder,
      isActive ? 1 : 0,
      id,
    ],
  );
  if (res.affectedRows === 0) return null;
  const [countRows] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS cnt FROM products WHERE category = ?",
    [slug],
  );
  return {
    id,
    slug,
    name,
    description: input.description?.trim() || null,
    sortOrder,
    isActive,
    productCount: Number(countRows[0]?.cnt ?? 0),
  };
}

export async function deleteCategoryInDb(id: number): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [res] = await pool.query<ResultSetHeader>(
    "DELETE FROM categories WHERE id = ?",
    [id],
  );
  return res.affectedRows > 0;
}

// ── Admin Settings ───────────────────────────────────────────────────────────

export async function getSiteSettingsFromDb(): Promise<AdminSettingRecord[]> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT setting_key, setting_value, setting_group, label, updated_at FROM site_settings ORDER BY setting_group ASC, setting_key ASC",
  );
  return rows.map((r) => ({
    settingKey: String(r.setting_key),
    settingValue: String(r.setting_value),
    settingGroup: String(r.setting_group),
    label: String(r.label),
    updatedAt: new Date(r.updated_at).toISOString(),
  }));
}

export async function upsertSiteSettingsInDb(
  entries: Array<{
    settingKey: string;
    settingValue: string;
    settingGroup?: string;
    label?: string;
  }>,
): Promise<AdminSettingRecord[]> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  for (const entry of entries) {
    const key = entry.settingKey.trim();
    if (!key) continue;
    await pool.query(
      `INSERT INTO site_settings (setting_key, setting_value, setting_group, label)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         setting_value = VALUES(setting_value),
         setting_group = COALESCE(NULLIF(VALUES(setting_group), ''), setting_group),
         label = COALESCE(NULLIF(VALUES(label), ''), label)`,
      [
        key,
        entry.settingValue,
        entry.settingGroup?.trim() || "general",
        entry.label?.trim() || key,
      ],
    );
  }
  return getSiteSettingsFromDb();
}

// ── Weight Labels Management ─────────────────────────────────────────────────

export type AdminWeightLabelRecord = {
  id: number;
  label: string;
  sortOrder: number;
  isActive: boolean;
};

export async function getWeightLabelsFromDb(): Promise<
  AdminWeightLabelRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, label, sort_order, is_active FROM weight_labels ORDER BY sort_order ASC, id ASC",
  );
  return rows.map((r) => ({
    id: Number(r.id),
    label: String(r.label),
    sortOrder: Number(r.sort_order ?? 0),
    isActive: Boolean(r.is_active),
  }));
}

export async function createWeightLabelInDb(input: {
  label: string;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<AdminWeightLabelRecord> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const label = input.label.trim();
  const sortOrder = Math.max(0, Math.round(input.sortOrder ?? 0));
  const isActive = input.isActive ?? true;
  const [res] = await pool.query<ResultSetHeader>(
    "INSERT INTO weight_labels (label, sort_order, is_active) VALUES (?, ?, ?)",
    [label, sortOrder, isActive ? 1 : 0],
  );
  return { id: Number(res.insertId), label, sortOrder, isActive };
}

export async function updateWeightLabelInDb(
  id: number,
  input: { label: string; sortOrder?: number; isActive?: boolean },
): Promise<AdminWeightLabelRecord | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const label = input.label.trim();
  const sortOrder = Math.max(0, Math.round(input.sortOrder ?? 0));
  const isActive = input.isActive ?? true;
  const [res] = await pool.query<ResultSetHeader>(
    "UPDATE weight_labels SET label = ?, sort_order = ?, is_active = ? WHERE id = ?",
    [label, sortOrder, isActive ? 1 : 0, id],
  );
  if (res.affectedRows === 0) return null;
  return { id, label, sortOrder, isActive };
}

export async function deleteWeightLabelInDb(id: number): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [res] = await pool.query<ResultSetHeader>(
    "DELETE FROM weight_labels WHERE id = ?",
    [id],
  );
  return res.affectedRows > 0;
}

export type AdminHeroHighlightRecord = {
  id: number;
  name: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
};

export async function getHeroHighlightsAdminFromDb(): Promise<
  AdminHeroHighlightRecord[]
> {
  if (!isDatabaseConfigured()) return [];
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, image, sort_order, is_active FROM hero_highlights ORDER BY sort_order ASC, id ASC",
  );
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    image: String(r.image),
    sortOrder: Number(r.sort_order ?? 0),
    isActive: Boolean(r.is_active),
  }));
}

export async function createHeroHighlightInDb(input: {
  name: string;
  image: string;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<AdminHeroHighlightRecord> {
  await ensureSchemaAndSeed();
  const pool = getPool();
  const name = input.name.trim();
  const image = input.image.trim();
  const sortOrder = Math.max(0, Math.round(input.sortOrder ?? 0));
  const isActive = input.isActive ?? true;
  const [res] = await pool.query<ResultSetHeader>(
    "INSERT INTO hero_highlights (name, image, sort_order, is_active) VALUES (?, ?, ?, ?)",
    [name, image, sortOrder, isActive ? 1 : 0],
  );
  return { id: Number(res.insertId), name, image, sortOrder, isActive };
}

export async function updateHeroHighlightInDb(
  id: number,
  input: { name: string; image: string; sortOrder?: number; isActive?: boolean },
): Promise<AdminHeroHighlightRecord | null> {
  if (!isDatabaseConfigured()) return null;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [prevRows] = await pool.query<RowDataPacket[]>(
    "SELECT image FROM hero_highlights WHERE id = ? LIMIT 1",
    [id],
  );
  const name = input.name.trim();
  const image = input.image.trim();
  const sortOrder = Math.max(0, Math.round(input.sortOrder ?? 0));
  const isActive = input.isActive ?? true;
  const [res] = await pool.query<ResultSetHeader>(
    "UPDATE hero_highlights SET name = ?, image = ?, sort_order = ?, is_active = ? WHERE id = ?",
    [name, image, sortOrder, isActive ? 1 : 0, id],
  );
  if (res.affectedRows === 0) return null;
  const oldImage = prevRows[0]?.image ? String(prevRows[0].image) : "";
  if (oldImage && oldImage !== image) {
    await deleteImagesFromCloudinary([oldImage]);
  }
  return { id, name, image, sortOrder, isActive };
}

export async function deleteHeroHighlightInDb(id: number): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  await ensureSchemaAndSeed();
  const pool = getPool();
  const [prevRows] = await pool.query<RowDataPacket[]>(
    "SELECT image FROM hero_highlights WHERE id = ? LIMIT 1",
    [id],
  );
  const [res] = await pool.query<ResultSetHeader>(
    "DELETE FROM hero_highlights WHERE id = ?",
    [id],
  );
  if (res.affectedRows > 0 && prevRows[0]?.image) {
    await deleteImagesFromCloudinary([String(prevRows[0].image)]);
  }
  return res.affectedRows > 0;
}

