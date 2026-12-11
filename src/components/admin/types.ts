import type { Product } from "@/data/products";
import type {
  AdminCategoryRecord,
  AdminCustomerRecord,
  AdminPageRecord,
  AdminSettingRecord,
  OverviewDashboardData,
  SalesAndPerformanceData,
} from "@/lib/admin-db";
import type {
  AdminSiteContentRecord,
  OrderWithItems,
} from "@/lib/db";

export type AdminSectionId =
  | "overview"
  | "sales"
  | "orders"
  | "customers"
  | "products"
  | "inventory"
  | "categories"
  | "banners"
  | "homepage"
  | "story"
  | "pages"
  | "settings";

export type AdminCacheKey =
  | "overview"
  | "reports"
  | "orders"
  | "customers"
  | "products"
  | "categories"
  | "content"
  | "pages"
  | "settings";

export type AdminNavItem = {
  id: AdminSectionId;
  label: string;
  description: string;
  cacheKey: AdminCacheKey;
};

export type AdminNavGroup = {
  heading: string;
  items: AdminNavItem[];
};

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    heading: "Analytics & Reports",
    items: [
      {
        id: "overview",
        label: "Overview Dashboard",
        description: "Live KPIs, revenue chart, recent orders, and stock alerts.",
        cacheKey: "overview",
      },
      {
        id: "sales",
        label: "Sales & Revenue",
        description: "Daily and monthly revenue analytics.",
        cacheKey: "reports",
      },
    ],
  },
  {
    heading: "Commerce",
    items: [
      {
        id: "orders",
        label: "Orders",
        description: "Track customer orders and update fulfillment status.",
        cacheKey: "orders",
      },
      {
        id: "customers",
        label: "Customers",
        description: "View registered customers, spend history, and send bulk emails.",
        cacheKey: "customers",
      },
      {
        id: "products",
        label: "Products",
        description: "Add, edit, delete products and upload Cloudinary images.",
        cacheKey: "products",
      },
      {
        id: "inventory",
        label: "Inventory",
        description: "Monitor stock levels and update product inventory live.",
        cacheKey: "products",
      },
      {
        id: "categories",
        label: "Categories",
        description: "Manage product categories and display order.",
        cacheKey: "categories",
      },
    ],
  },
  {
    heading: "Website CMS",
    items: [
      {
        id: "banners",
        label: "Banners & Hero",
        description: "Manage hero banner, crowd pleaser banner, and newsletter.",
        cacheKey: "content",
      },
      {
        id: "homepage",
        label: "Homepage Sections",
        description: "Manage brand identity, announcement bar, marquee, and home story.",
        cacheKey: "content",
      },
      {
        id: "story",
        label: "Story & FAQs",
        description: "Manage story page hero, principles, and storefront FAQs.",
        cacheKey: "content",
      },
      {
        id: "pages",
        label: "Blog & Pages",
        description: "Create, edit, and publish blog articles and static pages.",
        cacheKey: "pages",
      },
    ],
  },
  {
    heading: "System",
    items: [
      {
        id: "settings",
        label: "Admin Settings",
        description: "Configure store contact details, shipping, and stock thresholds.",
        cacheKey: "settings",
      },
    ],
  },
];

export const ALL_ADMIN_NAV_ITEMS: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap(
  (group) => group.items,
);

export type AdminDataCache = {
  overview: OverviewDashboardData | null;
  reports: SalesAndPerformanceData | null;
  orders: OrderWithItems[];
  customers: AdminCustomerRecord[];
  products: Product[];
  categories: AdminCategoryRecord[];
  content: AdminSiteContentRecord[];
  pages: AdminPageRecord[];
  settings: AdminSettingRecord[];
};

export type NotifyFn = (type: "success" | "error", message: string) => void;
