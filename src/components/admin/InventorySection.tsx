"use client";

import { useMemo, useState } from "react";
import { SnackImage } from "@/components/SnackImage";
import { formatRupees, type Product } from "@/data/products";
import { AdminStatCard } from "./charts";
import { StatCardsSkeleton, TableRowsSkeleton } from "./skeletons";
import type { NotifyFn } from "./types";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminEmptyState,
  AdminInput,
} from "./ui";

type InventorySectionProps = {
  products: Product[];
  loading: boolean;
  onChange: (next: Product[]) => void;
  notify: NotifyFn;
};

const LOW_STOCK_LIMIT = 15;

export function InventorySection({
  products,
  loading,
  onChange,
  notify,
}: InventorySectionProps) {
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const [query, setQuery] = useState("");
  const [draftStocks, setDraftStocks] = useState<Record<number, string>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  const stats = useMemo(() => {
    const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
    const totalValue = products.reduce((sum, p) => sum + p.stock * p.price, 0);
    const lowCount = products.filter(
      (p) => p.stock > 0 && p.stock <= LOW_STOCK_LIMIT,
    ).length;
    const outCount = products.filter((p) => p.stock === 0).length;
    return { totalUnits, totalValue, lowCount, outCount };
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === "out" && p.stock !== 0) return false;
      if (filter === "low" && !(p.stock > 0 && p.stock <= LOW_STOCK_LIMIT)) {
        return false;
      }
      if (!q) return true;
      const code = p.productCode.toLowerCase();
      return (
        String(p.id) === q ||
        `#${p.id}` === q ||
        code.includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
      );
    });
  }, [products, filter, query]);

  const handleSaveStock = async (product: Product, nextStock: number) => {
    setSavingId(product.id);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, stock: nextStock }),
      });
      const data = (await res.json()) as { stock?: number; error?: string };
      if (!res.ok) {
        notify("error", data.error || "Could not update stock.");
      } else {
        const updatedStock = data.stock ?? nextStock;
        onChange(
          products.map((p) =>
            p.id === product.id ? { ...p, stock: updatedStock } : p,
          ),
        );
        setDraftStocks((prev) => {
          const copy = { ...prev };
          delete copy[product.id];
          return copy;
        });
        notify("success", `Updated "${product.name}" stock to ${updatedStock}.`);
      }
    } catch {
      notify("error", "Network error while updating stock.");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <StatCardsSkeleton count={4} />
        <TableRowsSkeleton rows={6} withThumb />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Units in Stock"
          value={stats.totalUnits.toLocaleString("en-IN")}
          accent="green"
        />
        <AdminStatCard
          label="Inventory Retail Value"
          value={formatRupees(stats.totalValue)}
        />
        <AdminStatCard
          label={`Low Stock (≤${LOW_STOCK_LIMIT})`}
          value={stats.lowCount}
          accent={stats.lowCount > 0 ? "yellow" : "default"}
        />
        <AdminStatCard
          label="Out of Stock"
          value={stats.outCount}
          accent={stats.outCount > 0 ? "red" : "green"}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: `All Products (${products.length})` },
              { id: "low", label: `Low Stock (${stats.lowCount})` },
              { id: "out", label: `Out of Stock (${stats.outCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`cursor-pointer rounded-none border px-3.5 py-2 text-xs font-medium transition-colors ${
                filter === tab.id
                  ? "border-green bg-green text-white"
                  : "border-ink/15 bg-white text-ink hover:bg-cream"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-72">
          <AdminInput
            placeholder="Search by product code (e.g. KB-001) or name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState message="No products match this inventory filter." />
      ) : (
        <AdminCard className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-ink/10 bg-cream/45 text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Unit Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Stock Qty</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {filtered.map((product) => {
                  const rawVal =
                    draftStocks[product.id] ?? String(product.stock);
                  const numericVal = Math.max(0, Number(rawVal) || 0);
                  const isDirty = rawVal !== String(product.stock);
                  return (
                    <tr key={product.id}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">
                        {product.productCode}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-none border border-ink/12 bg-cream/60">
                            <SnackImage
                              image={product.image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-ink">
                              {product.name}
                            </p>
                            <p className="truncate text-muted">
                              {product.subtitle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 capitalize text-muted">
                        {product.category}
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">
                        {formatRupees(product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <AdminBadge
                          tone={
                            product.stock === 0
                              ? "red"
                              : product.stock <= LOW_STOCK_LIMIT
                                ? "yellow"
                                : "green"
                          }
                        >
                          {product.stock === 0
                            ? "Out of stock"
                            : product.stock <= LOW_STOCK_LIMIT
                              ? "Low stock"
                              : "In stock"}
                        </AdminBadge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-28">
                          <AdminInput
                            type="number"
                            min={0}
                            value={rawVal}
                            onChange={(e) =>
                              setDraftStocks((prev) => ({
                                ...prev,
                                [product.id]: e.target.value,
                              }))
                            }
                            className="py-1 text-xs"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <AdminButton
                          variant="primary"
                          disabled={!isDirty || savingId === product.id}
                          onClick={() =>
                            void handleSaveStock(product, numericVal)
                          }
                        >
                          {savingId === product.id ? "Saving..." : "Update"}
                        </AdminButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
}

