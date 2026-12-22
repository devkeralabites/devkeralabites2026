import type { Product } from "@/data/products";
import type {
  AdminCategoryRecord,
  AdminCustomerRecord,
  AdminHeroHighlightRecord,
  AdminSettingRecord,
  AdminWeightLabelRecord,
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
  | "weights"
  | "banners"
  | "highlights"
  | "homepage"
  | "story"
  | "settings";

export type AdminCacheKey =
  | "overview"
  | "reports"
  | "orders"
  | "customers"
  | "products"
  | "categories"
  | "weights"
  | "highlights"
  | "content"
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
      {
        id: "weights",
        label: "Weight Labels",
        description: "Manage pack weight options shown in the product form.",
        cacheKey: "weights",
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
        id: "highlights",
        label: "Hero Highlights",
        description: "Upload icon images and names shown horizontally below the hero.",
        cacheKey: "highlights",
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
  weights: AdminWeightLabelRecord[];
  highlights: AdminHeroHighlightRecord[];
  content: AdminSiteContentRecord[];
  settings: AdminSettingRecord[];
};

export type NotifyFn = (type: "success" | "error", message: string) => void;
