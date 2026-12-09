"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { Product, ProductCategory, SpiceLevel } from "@/data/products";
import { ProductCard } from "./ProductCard";

type ShopCatalogClientProps = {
  products: Product[];
  initialCategory?: string;
};

const CATEGORY_TABS: Array<{ key: "all" | ProductCategory; label: string }> = [
  { key: "all", label: "All snacks" },
  { key: "chips", label: "Banana chips" },
  { key: "jars", label: "Snack jars" },
  { key: "sweets", label: "Traditional sweets" },
];

const SPICE_TABS: Array<{ key: "all" | SpiceLevel; label: string }> = [
  { key: "all", label: "All flavors" },
  { key: "mild", label: "Classic & Mild" },
  { key: "medium", label: "Pepper & Tangy" },
  { key: "fiery", label: "Fiery Kanthari" },
  { key: "sweet", label: "Sweet & Jaggery" },
];

type SortOrder = "featured" | "price-asc" | "price-desc";

export function ShopCatalogClient({
  products,
  initialCategory = "all",
}: ShopCatalogClientProps) {
  const { addToCart } = useCart();

  const validInitialCategory: "all" | ProductCategory =
    initialCategory === "chips" ||
    initialCategory === "jars" ||
    initialCategory === "sweets"
      ? initialCategory
      : "all";

  const [category, setCategory] = useState<"all" | ProductCategory>(
    validInitialCategory,
  );
  const [spice, setSpice] = useState<"all" | SpiceLevel>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOrder>("featured");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (spice !== "all" && item.spiceLevel !== spice) return false;
      if (
        q &&
        !`${item.name} ${item.subtitle} ${item.ingredients}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sort === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sort === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, category, spice, query, sort]);

  return (
    <div className="px-5 py-12 md:px-[5%] md:py-16">
      <div className="mb-10 flex flex-col gap-6 border-b border-[rgba(21,59,39,0.22)] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setCategory(tab.key)}
                  className={`border px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] transition-all duration-200 ${
                    active
                      ? "border-ink bg-green text-white shadow-[3px_3px_0_var(--ink)]"
                      : "border-ink bg-paper text-ink hover:bg-yellow"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor="shop-search">
              Search snacks
            </label>
            <input
              id="shop-search"
              type="search"
              placeholder="Search chips, kanthari, sesame..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-h-11 border border-ink bg-paper px-3.5 text-sm text-ink outline-none placeholder:text-muted focus:border-green sm:w-64"
            />
            <label className="sr-only" htmlFor="shop-sort">
              Sort snacks
            </label>
            <select
              id="shop-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOrder)}
              className="min-h-11 border border-ink bg-paper px-3 text-xs font-bold uppercase tracking-[0.06em] text-ink outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
            Flavor profile:
          </span>
          {SPICE_TABS.map((tab) => {
            const active = spice === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSpice(tab.key)}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.07em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-[rgba(21,59,39,0.28)] bg-transparent text-ink hover:border-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <span className="ml-auto text-xs font-bold uppercase tracking-[0.08em] text-muted">
            {filtered.length} {filtered.length === 1 ? "snack" : "snacks"}
          </span>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-[18px] md:gap-y-10 xl:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              jars={product.category === "jars"}
              onAdd={(item) => addToCart(item, 1, true)}
            />
          ))}
        </div>
      ) : (
        <div className="border-2 border-ink bg-paper p-10 text-center shadow-[6px_6px_0_var(--ink)]">
          <h2 className="font-display text-4xl font-black uppercase text-ink">
            No snacks match that filter.
          </h2>
          <p className="mt-2 text-sm text-muted">
            Try clearing your search or switching flavor categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setSpice("all");
              setQuery("");
            }}
            className="mt-6 inline-flex min-h-12 items-center bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[4px_4px_0_var(--ink)]"
          >
            Reset all filters
          </button>
        </div>
      )}
    </div>
  );
}

