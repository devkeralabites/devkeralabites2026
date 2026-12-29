"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthFormPanel } from "@/components/AuthFormPanel";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { CategoriesSection } from "@/components/admin/CategoriesSection";
import { ContentSection } from "@/components/admin/ContentSection";
import { CustomersSection } from "@/components/admin/CustomersSection";
import { HighlightsSection } from "@/components/admin/HighlightsSection";
import { InventorySection } from "@/components/admin/InventorySection";
import { OrdersSection } from "@/components/admin/OrdersSection";
import { OverviewSection } from "@/components/admin/OverviewSection";
import { ProductsSection } from "@/components/admin/ProductsSection";
import { SalesRevenueSection } from "@/components/admin/SalesRevenueSection";
import { SettingsSection } from "@/components/admin/SettingsSection";
import { WeightsSection } from "@/components/admin/WeightsSection";
import {
  ALL_ADMIN_NAV_ITEMS,
  type AdminCacheKey,
  type AdminDataCache,
  type AdminSectionId,
  type NotifyFn,
} from "@/components/admin/types";
import { AdminAppSkeleton } from "@/components/admin/skeletons";
import { AdminButton, AdminToastBanner } from "@/components/admin/ui";
import type { AuthUser } from "@/context/AuthContext";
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

const EMPTY_CACHE: AdminDataCache = {
  overview: null,
  reports: null,
  orders: [],
  customers: [],
  products: [],
  categories: [],
  weights: [],
  highlights: [],
  content: [],
  settings: [],
};

const INITIAL_LOADING: Record<AdminCacheKey, boolean> = {
  overview: false,
  reports: false,
  orders: false,
  customers: false,
  products: false,
  categories: false,
  weights: false,
  highlights: false,
  content: false,
  settings: false,
};

export default function AdminPage() {
  const [admin, setAdmin] = useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeSection, setActiveSection] =
    useState<AdminSectionId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cache, setCache] = useState<AdminDataCache>(EMPTY_CACHE);
  const [loadingKeys, setLoadingKeys] =
    useState<Record<AdminCacheKey, boolean>>(INITIAL_LOADING);
  const [loadedKeys, setLoadedKeys] = useState<Set<AdminCacheKey>>(
    () => new Set(),
  );
  const loadedKeysRef = useRef<Set<AdminCacheKey>>(new Set());

  const markKeyLoaded = useCallback((key: AdminCacheKey) => {
    loadedKeysRef.current.add(key);
    setLoadedKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  }, []);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const notify: NotifyFn = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me?role=admin", {
          cache: "no-store",
        });
        const data = (await res.json()) as { user?: AuthUser | null };
        setAdmin(data.user ?? null);
      } finally {
        setCheckingAuth(false);
      }
    })();
  }, []);

  const activeNav = useMemo(
    () =>
      ALL_ADMIN_NAV_ITEMS.find((item) => item.id === activeSection) ??
      ALL_ADMIN_NAV_ITEMS[0],
    [activeSection],
  );

  /** Fetches each section's API once and caches it; only re-fetches on Refresh. */
  const fetchSectionData = useCallback(
    async (key: AdminCacheKey, force = false) => {
      if (!force && loadedKeysRef.current.has(key)) {
        return;
      }
      setLoadingKeys((prev) => ({ ...prev, [key]: true }));
      try {
        if (key === "overview") {
          const res = await fetch("/api/admin/overview", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as {
              overview?: OverviewDashboardData;
            };
            setCache((prev) => ({ ...prev, overview: data.overview ?? null }));
            markKeyLoaded(key);
          }
        } else if (key === "reports") {
          const res = await fetch("/api/admin/reports", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as {
              reports?: SalesAndPerformanceData;
            };
            setCache((prev) => ({ ...prev, reports: data.reports ?? null }));
            markKeyLoaded(key);
          }
        } else if (key === "orders") {
          const res = await fetch("/api/admin/orders", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as { orders?: OrderWithItems[] };
            setCache((prev) => ({ ...prev, orders: data.orders ?? [] }));
            markKeyLoaded(key);
          }
        } else if (key === "customers") {
          const res = await fetch("/api/admin/customers", {
            cache: "no-store",
          });
          if (res.ok) {
            const data = (await res.json()) as {
              customers?: AdminCustomerRecord[];
            };
            setCache((prev) => ({ ...prev, customers: data.customers ?? [] }));
            markKeyLoaded(key);
          }
        } else if (key === "products") {
          const res = await fetch("/api/admin/products", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as {
              products?: Product[];
              weights?: AdminWeightLabelRecord[];
              categories?: AdminCategoryRecord[];
            };
            setCache((prev) => ({
              ...prev,
              products: data.products ?? [],
              weights: data.weights ?? prev.weights,
              categories: data.categories ?? prev.categories,
            }));
            markKeyLoaded(key);
            if (data.weights) markKeyLoaded("weights");
            if (data.categories) markKeyLoaded("categories");
          }
        } else if (key === "weights") {
          const res = await fetch("/api/admin/weights", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as {
              weights?: AdminWeightLabelRecord[];
            };
            setCache((prev) => ({ ...prev, weights: data.weights ?? [] }));
            markKeyLoaded(key);
          }
        } else if (key === "categories") {
          const res = await fetch("/api/admin/categories", {
            cache: "no-store",
          });
          if (res.ok) {
            const data = (await res.json()) as {
              categories?: AdminCategoryRecord[];
            };
            setCache((prev) => ({
              ...prev,
              categories: data.categories ?? [],
            }));
            markKeyLoaded(key);
          }
        } else if (key === "highlights") {
          const res = await fetch("/api/admin/highlights", {
            cache: "no-store",
          });
          if (res.ok) {
            const data = (await res.json()) as {
              highlights?: AdminHeroHighlightRecord[];
            };
            setCache((prev) => ({
              ...prev,
              highlights: data.highlights ?? [],
            }));
            markKeyLoaded(key);
          }
        } else if (key === "content") {
          const res = await fetch("/api/admin/content", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as {
              items?: AdminSiteContentRecord[];
            };
            setCache((prev) => ({ ...prev, content: data.items ?? [] }));
            markKeyLoaded(key);
          }
        } else if (key === "settings") {
          const res = await fetch("/api/admin/settings", { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as {
              settings?: AdminSettingRecord[];
            };
            setCache((prev) => ({ ...prev, settings: data.settings ?? [] }));
            markKeyLoaded(key);
          }
        }
      } catch {
        notify("error", "Unable to load data from server.");
      } finally {
        setLoadingKeys((prev) => ({ ...prev, [key]: false }));
      }
    },
    [notify, markKeyLoaded],
  );

  // Fetch active tab only when not yet cached
  useEffect(() => {
    if (!admin) return;
    let active = true;
    queueMicrotask(() => {
      if (active) {
        void fetchSectionData(activeNav.cacheKey, false);
      }
    });
    return () => {
      active = false;
    };
  }, [admin, activeNav.cacheKey, fetchSectionData]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "admin" }),
    });
    loadedKeysRef.current.clear();
    setLoadedKeys(new Set());
    setCache(EMPTY_CACHE);
    setAdmin(null);
    setToast(null);
  };

  const sidebarCounts = useMemo<Partial<Record<AdminSectionId, number>>>(
    () => ({
      orders: loadedKeys.has("orders")
        ? cache.orders.length
        : cache.overview?.kpis.totalOrders,
      customers: loadedKeys.has("customers")
        ? cache.customers.length
        : cache.overview?.kpis.totalCustomers,
      products: loadedKeys.has("products")
        ? cache.products.length
        : cache.overview?.kpis.totalProducts,
      categories: loadedKeys.has("categories")
        ? cache.categories.length
        : undefined,
    }),
    [cache, loadedKeys],
  );

  if (checkingAuth) {
    return <AdminAppSkeleton />;
  }

  if (!admin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream/60 px-5 py-16">
        <div className="w-full max-w-lg">
          <AuthFormPanel role="admin" onSuccess={(user) => setAdmin(user)} />
        </div>
      </main>
    );
  }

  const isRefreshing = loadingKeys[activeNav.cacheKey];
  const brandName =
    cache.settings.find((s) => s.settingKey === "store_name")?.settingValue ??
    cache.content.find((item) => item.contentKey === "brand_identity")?.title ??
    null;

  return (
    <div className="flex min-h-screen bg-cream/55 text-ink">
      <AdminSidebar
        activeSection={activeSection}
        brandName={brandName}
        adminEmail={admin.email}
        counts={sidebarCounts}
        mobileOpen={mobileMenuOpen}
        onSelect={(id) => {
          setToast(null);
          setActiveSection(id);
        }}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={() => void handleLogout()}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-[88px] flex-wrap items-center justify-between gap-4 border-b border-ink/20 bg-[#bce0ae] px-5 py-3 md:px-8 lg:h-[88px]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex cursor-pointer rounded-none border border-ink/20 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-cream lg:hidden"
              aria-label="Open admin sidebar"
            >
              ☰ Menu
            </button>
            <div>
              <h1 className="text-lg font-semibold text-ink md:text-xl">
                {activeNav.label}
              </h1>
              <p className="text-xs text-ink/75">{activeNav.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AdminButton
              variant="secondary"
              disabled={isRefreshing}
              onClick={() => void fetchSectionData(activeNav.cacheKey, true)}
            >
              {isRefreshing ? "Refreshing..." : "↻ Refresh"}
            </AdminButton>
            <AdminButton variant="dark" onClick={() => void handleLogout()}>
              Logout
            </AdminButton>
          </div>
        </header>

        <main className="w-full flex-1 px-5 py-6 md:px-8">
          <AdminToastBanner toast={toast} onDismiss={() => setToast(null)} />

          {activeSection === "overview" && (
            <OverviewSection
              data={cache.overview}
              loading={loadingKeys.overview}
              onNavigate={(section) => setActiveSection(section)}
            />
          )}

          {activeSection === "sales" && (
            <SalesRevenueSection
              data={cache.reports}
              loading={loadingKeys.reports}
              onChange={(reports) => setCache((prev) => ({ ...prev, reports }))}
              notify={notify}
            />
          )}

          {activeSection === "orders" && (
            <OrdersSection
              orders={cache.orders}
              loading={loadingKeys.orders}
              onOrderUpdated={(updated) =>
                setCache((prev) => ({
                  ...prev,
                  orders: prev.orders.map((o) =>
                    o.orderNumber === updated.orderNumber ? updated : o,
                  ),
                }))
              }
              notify={notify}
            />
          )}

          {activeSection === "customers" && (
            <CustomersSection
              customers={cache.customers}
              loading={loadingKeys.customers}
              notify={notify}
            />
          )}

          {activeSection === "products" && (
            <ProductsSection
              products={cache.products}
              weights={cache.weights}
              categories={cache.categories}
              loading={loadingKeys.products}
              onChange={(products) =>
                setCache((prev) => ({ ...prev, products }))
              }
              notify={notify}
            />
          )}

          {activeSection === "inventory" && (
            <InventorySection
              products={cache.products}
              loading={loadingKeys.products}
              onChange={(products) =>
                setCache((prev) => ({ ...prev, products }))
              }
              notify={notify}
            />
          )}

          {activeSection === "categories" && (
            <CategoriesSection
              categories={cache.categories}
              loading={loadingKeys.categories}
              onChange={(categories) =>
                setCache((prev) => ({ ...prev, categories }))
              }
              notify={notify}
            />
          )}

          {activeSection === "weights" && (
            <WeightsSection
              weights={cache.weights}
              loading={loadingKeys.weights}
              onChange={(weights) => setCache((prev) => ({ ...prev, weights }))}
              notify={notify}
            />
          )}

          {activeSection === "banners" && (
            <ContentSection
              items={cache.content}
              allowedSections={["hero", "banner", "newsletter"]}
              defaultSection="banner"
              loading={loadingKeys.content}
              onChange={(content) => setCache((prev) => ({ ...prev, content }))}
              notify={notify}
            />
          )}

          {activeSection === "highlights" && (
            <HighlightsSection
              highlights={cache.highlights}
              loading={loadingKeys.highlights}
              onChange={(highlights) =>
                setCache((prev) => ({ ...prev, highlights }))
              }
              notify={notify}
            />
          )}

          {activeSection === "homepage" && (
            <ContentSection
              items={cache.content}
              allowedSections={["brand", "announcement", "marquee", "story"]}
              defaultSection="marquee"
              loading={loadingKeys.content}
              onChange={(content) => setCache((prev) => ({ ...prev, content }))}
              notify={notify}
            />
          )}

          {activeSection === "story" && (
            <ContentSection
              items={cache.content}
              allowedSections={["story_page", "principles", "faq"]}
              defaultSection="faq"
              loading={loadingKeys.content}
              onChange={(content) => setCache((prev) => ({ ...prev, content }))}
              notify={notify}
            />
          )}

          {activeSection === "settings" && (
            <SettingsSection
              settings={cache.settings}
              loading={loadingKeys.settings}
              onChange={(settings) =>
                setCache((prev) => ({ ...prev, settings }))
              }
              notify={notify}
            />
          )}
        </main>
      </div>
    </div>
  );
}
