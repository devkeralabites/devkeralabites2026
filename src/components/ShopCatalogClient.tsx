"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { Product, ProductCategory } from "@/data/products";
import { ProductCard } from "./ProductCard";

type ShopCatalogClientProps = {
  products: Product[];
  initialCategory?: string;
  initialQuery?: string;
};

const CATEGORY_TABS: Array<{ key: "all" | ProductCategory; label: string }> = [
  { key: "all", label: "All snacks" },
  { key: "chips", label: "Banana chips" },
  { key: "jars", label: "Snack jars" },
  { key: "sweets", label: "Traditional sweets" },
];

type SortOrder = "featured" | "price-asc" | "price-desc";

const SORT_OPTIONS: Array<{ value: SortOrder; label: string }> = [
  { value: "featured", label: "Sort: Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function ShopCatalogClient({
  products,
  initialCategory = "all",
  initialQuery = "",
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
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [sort, setSort] = useState<SortOrder>("featured");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen && !sortOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (filterRef.current && !filterRef.current.contains(target)) {
        setFilterOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(target)) {
        setSortOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFilterOpen(false);
        setSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [filterOpen, sortOpen]);

  const activeCategoryLabel =
    category === "all"
      ? "Filter"
      : (CATEGORY_TABS.find((tab) => tab.key === category)?.label ?? "Filter");

  const activeSortLabel =
    SORT_OPTIONS.find((option) => option.value === sort)?.label ??
    "Sort: Featured";

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = products.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (q) {
        const hay = `${item.name} ${item.subtitle} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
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
  }, [products, category, searchTerm, sort]);

  return (
    <div className="overflow-x-hidden px-5 py-12 md:px-[5%] md:py-16">
      {searchTerm.trim() && (
        <div className="mb-6 flex items-center justify-between gap-3 border border-ink/20 bg-paper px-4 py-3 text-xs font-bold text-ink">
          <span>
            Showing results for &ldquo;{searchTerm.trim()}&rdquo; ({filtered.length})
          </span>
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="border-0 bg-transparent p-0 text-xs font-extrabold uppercase tracking-[0.06em] text-green underline"
          >
            Clear search
          </button>
        </div>
      )}
      <div className="mb-6 flex flex-col gap-6 sm:mb-10 sm:border-b sm:border-[rgba(21,59,39,0.22)] sm:pb-8">
        <div className="grid grid-cols-2 items-center gap-2.5 sm:flex sm:flex-wrap sm:justify-between sm:gap-4">
          <div className="hidden sm:flex sm:flex-wrap sm:gap-2">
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

          <div ref={filterRef} className="relative w-full sm:hidden">
            <button
              type="button"
              id="shop-filter"
              aria-haspopup="listbox"
              aria-expanded={filterOpen}
              onClick={() => {
                setFilterOpen((prev) => !prev);
                setSortOpen(false);
              }}
              className={`flex min-h-11 w-full items-center justify-between gap-2 border border-ink bg-paper px-3 py-2.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink transition-all duration-200 hover:bg-yellow ${
                filterOpen ? "shadow-[3px_3px_0_var(--ink)]" : ""
              }`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-3.5 w-3.5 shrink-0"
                >
                  <path
                    d="M3 5H17M6 10H14M9 15H11"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="square"
                  />
                </svg>
                <span className="truncate">{activeCategoryLabel}</span>
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  filterOpen ? "rotate-180" : ""
                }`}
              >
                <path
                  d="M5 7.5L10 12.5L15 7.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            </button>

            {filterOpen && (
              <ul
                role="listbox"
                aria-labelledby="shop-filter"
                className="absolute left-0 top-[calc(100%+6px)] z-20 w-full min-w-[200px] border border-ink bg-paper py-1 shadow-[4px_4px_0_var(--ink)]"
              >
                {CATEGORY_TABS.map((tab) => {
                  const selected = category === tab.key;
                  return (
                    <li key={tab.key} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => {
                          setCategory(tab.key);
                          setFilterOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-extrabold uppercase tracking-[0.08em] transition-colors duration-150 ${
                          selected
                            ? "bg-green text-white"
                            : "text-ink hover:bg-yellow"
                        }`}
                      >
                        <span>{tab.label}</span>
                        {selected && (
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="none"
                            className="h-3.5 w-3.5 shrink-0"
                          >
                            <path
                              d="M4.5 10.5L8.2 14.2L15.5 6.8"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="square"
                            />
                          </svg>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div ref={sortRef} className="relative w-full sm:w-56">
            <button
              type="button"
              id="shop-sort"
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              onClick={() => {
                setSortOpen((prev) => !prev);
                setFilterOpen(false);
              }}
              className={`flex min-h-11 w-full items-center justify-between gap-2 border border-ink bg-paper px-3 py-2.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink transition-all duration-200 hover:bg-yellow sm:gap-3 sm:px-4 sm:tracking-[0.08em] ${
                sortOpen ? "shadow-[3px_3px_0_var(--ink)]" : ""
              }`}
            >
              <span className="truncate">{activeSortLabel}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="none"
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  sortOpen ? "rotate-180" : ""
                }`}
              >
                <path
                  d="M5 7.5L10 12.5L15 7.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            </button>

            {sortOpen && (
              <ul
                role="listbox"
                aria-labelledby="shop-sort"
                className="absolute right-0 top-[calc(100%+6px)] z-20 w-full border border-ink bg-paper py-1 shadow-[4px_4px_0_var(--ink)]"
              >
                {SORT_OPTIONS.map((option) => {
                  const selected = sort === option.value;
                  return (
                    <li key={option.value} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onClick={() => {
                          setSort(option.value);
                          setSortOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-extrabold uppercase tracking-[0.08em] transition-colors duration-150 ${
                          selected
                            ? "bg-green text-white"
                            : "text-ink hover:bg-yellow"
                        }`}
                      >
                        <span>{option.label}</span>
                        {selected && (
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="none"
                            className="h-3.5 w-3.5 shrink-0"
                          >
                            <path
                              d="M4.5 10.5L8.2 14.2L15.5 6.8"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="square"
                            />
                          </svg>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-3 md:gap-x-[18px] md:gap-y-10 xl:grid-cols-4">
          {filtered.map((product, idx) => (
            <div
              key={`${category}-${sort}-${product.id}`}
              className="shop-card-rtl h-full"
              style={{ animationDelay: `${Math.min(idx, 12) * 75}ms` }}
            >
              <ProductCard
                product={product}
                jars={product.category === "jars"}
                onAdd={(item) => addToCart(item, 1, true)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="border-2 border-ink bg-paper p-10 text-center shadow-[6px_6px_0_var(--ink)]">
          <h2 className="font-display text-4xl font-black uppercase text-ink">
            No snacks match that filter.
          </h2>
          <p className="mt-2 text-sm text-muted">
            Try switching snack categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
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

