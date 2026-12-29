"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { SnackImage } from "@/components/SnackImage";
import {
  formatRupees,
  type Product,
  type ProductCategory,
  type SpiceLevel,
} from "@/data/products";
import type {
  AdminCategoryRecord,
  AdminWeightLabelRecord,
} from "@/lib/admin-db";
import { compressProductImageIfNeeded } from "@/lib/image-compress";
import { AdminStatCard } from "./charts";
import { TableRowsSkeleton } from "./skeletons";
import type { NotifyFn } from "./types";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminConfirmModal,
  AdminEmptyState,
  AdminField,
  AdminInput,
  AdminModal,
  AdminSelect,
  AdminTextarea,
} from "./ui";

type ProductsSectionProps = {
  products: Product[];
  weights: AdminWeightLabelRecord[];
  categories: AdminCategoryRecord[];
  loading: boolean;
  onChange: (next: Product[]) => void;
  notify: NotifyFn;
};

type VariantDraft = {
  weightLabel: string;
  originalPrice: string;
  salePrice: string;
  stock: string;
};

type ProductDraft = {
  id?: number;
  productCode?: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  spiceLevel: SpiceLevel;
  variants: VariantDraft[];
  images: [string, string, string];
  isFeatured: boolean;
  isDraft: boolean;
  ingredients: string;
};

function makeEmptyDraft(
  defaultWeight: string,
  defaultCategory: string,
): ProductDraft {
  return {
    name: "",
    subtitle: "",
    description: "",
    category: defaultCategory,
    spiceLevel: "mild",
    variants: [
      {
        weightLabel: defaultWeight,
        originalPrice: "",
        salePrice: "",
        stock: "",
      },
    ],
    images: ["", "", ""],
    isFeatured: false,
    isDraft: false,
    ingredients: "",
  };
}

function toDraft(p: Product): ProductDraft {
  const remoteImages = p.images
    .filter((u) => /^https?:\/\//i.test(u) || u.startsWith("/"))
    .slice(0, 3);
  const imageSlots: [string, string, string] = [
    remoteImages[0] ?? "",
    remoteImages[1] ?? "",
    remoteImages[2] ?? "",
  ];
  const variantList: VariantDraft[] =
    p.variants && p.variants.length > 0
      ? p.variants.map((v) => ({
          weightLabel: v.weightLabel,
          originalPrice: v.compareAtPrice ? String(v.compareAtPrice) : "",
          salePrice: String(v.price),
          stock: String(v.stock),
        }))
      : [
          {
            weightLabel: p.weightLabel,
            originalPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
            salePrice: String(p.price),
            stock: String(p.stock),
          },
        ];

  return {
    id: p.id,
    productCode: p.productCode,
    name: p.name,
    subtitle: p.subtitle,
    description: p.description,
    category: p.category,
    spiceLevel: p.spiceLevel,
    variants: variantList,
    images: imageSlots,
    isFeatured: p.isFeatured,
    isDraft: Boolean(p.isDraft),
    ingredients: p.ingredients,
  };
}

export function ProductsSection({
  products,
  weights,
  categories,
  loading,
  onChange,
  notify,
}: ProductsSectionProps) {
  const categoryOptions = useMemo(() => {
    const active = categories.filter((c) => c.isActive);
    if (active.length > 0) {
      return active.map((c) => ({ slug: c.slug, name: c.name }));
    }
    return [
      { slug: "chips", name: "Chips" },
      { slug: "jars", name: "Jars" },
      { slug: "sweets", name: "Sweets" },
    ];
  }, [categories]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingSlot, setUploadingSlot] = useState<number | null>(null);
  const modalUploading = uploadingSlot !== null;
  const [deleting, setDeleting] = useState(false);
  const sessionUploadsRef = useRef<Set<string>>(new Set());

  const activeWeights = useMemo(
    () => weights.filter((w) => w.isActive),
    [weights],
  );

  const stats = useMemo(() => {
    const total = products.length;
    const featured = products.filter((p) => p.isFeatured).length;
    const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 15).length;
    const outOfStock = products.filter((p) => p.stock === 0).length;
    return { total, featured, totalStock, lowStock, outOfStock };
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.productCode.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [products, query, categoryFilter]);

  const handleSlotImageUpload = async (
    slotIndex: number,
    file: File | null,
  ) => {
    if (!file || !draft) return;
    setUploadingSlot(slotIndex);
    try {
      const { file: uploadFile, compressed } =
        await compressProductImageIfNeeded(file);
      const form = new FormData();
      form.append("file", uploadFile);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify("error", data.error || `Failed to upload "${file.name}".`);
      } else {
        sessionUploadsRef.current.add(data.url);
        setDraft((prev) => {
          if (!prev) return prev;
          const next: [string, string, string] = [...prev.images];
          next[slotIndex] = data.url!;
          return { ...prev, images: next };
        });
        if (compressed) {
          const beforeMb = (file.size / (1024 * 1024)).toFixed(2);
          const afterMb = (uploadFile.size / (1024 * 1024)).toFixed(2);
          notify(
            "success",
            `Compressed (${beforeMb} MB → ${afterMb} MB) and uploaded to Cloudinary.`,
          );
        } else {
          notify("success", "Image uploaded to Cloudinary.");
        }
      }
    } catch {
      notify("error", "Network error while uploading image.");
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleRemoveSlotImage = async (slotIndex: number, url: string) => {
    setDraft((d) => {
      if (!d) return d;
      const next: [string, string, string] = [...d.images];
      next[slotIndex] = "";
      return { ...d, images: next };
    });
    if (sessionUploadsRef.current.has(url)) {
      sessionUploadsRef.current.delete(url);
      await fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      }).catch(() => {});
    }
  };

  const addVariantRow = () => {
    if (!draft) return;
    const used = new Set(draft.variants.map((v) => v.weightLabel));
    const nextWeight =
      activeWeights.find((w) => !used.has(w.label))?.label ?? "";
    setDraft({
      ...draft,
      variants: [
        ...draft.variants,
        {
          weightLabel: nextWeight,
          originalPrice: "",
          salePrice: "",
          stock: "",
        },
      ],
    });
  };

  const updateVariantRow = (
    idx: number,
    patch: Partial<VariantDraft>,
  ) => {
    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        variants: prev.variants.map((row, i) =>
          i === idx ? { ...row, ...patch } : row,
        ),
      };
    });
  };

  const removeVariantRow = (idx: number) => {
    setDraft((prev) => {
      if (!prev || prev.variants.length <= 1) return prev;
      return {
        ...prev,
        variants: prev.variants.filter((_, i) => i !== idx),
      };
    });
  };

  const submitProduct = async (asDraft: boolean) => {
    if (!draft) return;
    if (!draft.name.trim()) {
      notify("error", "Product name is required.");
      return;
    }

    const validVariants = draft.variants
      .filter((v) => v.weightLabel.trim() && Number(v.salePrice) > 0)
      .map((v) => ({
        weightLabel: v.weightLabel.trim(),
        price: Number(v.salePrice),
        compareAtPrice: v.originalPrice ? Number(v.originalPrice) : undefined,
        stock: Math.max(0, Number(v.stock || 0)),
      }));

    if (validVariants.length === 0) {
      notify("error", "Please add at least one weight with a valid sale price.");
      return;
    }

    setSaving(true);
    try {
      const first = validVariants[0];
      const totalStock = validVariants.reduce((sum, v) => sum + v.stock, 0);
      const cleanedImages = draft.images.map((u) => u.trim()).filter(Boolean);
      const payload = {
        name: draft.name.trim(),
        subtitle: draft.subtitle.trim() || "Traditional Kerala Snack",
        description: draft.description.trim(),
        category: draft.category,
        spiceLevel: draft.spiceLevel,
        weightLabel: first.weightLabel,
        price: first.price,
        compareAtPrice: first.compareAtPrice ?? null,
        image: cleanedImages[0] || "",
        images: cleanedImages,
        variants: validVariants,
        stock: totalStock,
        isFeatured: draft.isFeatured,
        isDraft: asDraft,
        ingredients: draft.ingredients.trim(),
      };
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        isEdit ? `/api/admin/products/${draft.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        notify("error", data.error || "Failed to save product.");
      } else {
        onChange(
          isEdit
            ? products.map((p) =>
                p.id === data.product!.id ? data.product! : p,
              )
            : [...products, data.product],
        );
        setDraft(null);
        notify(
          "success",
          asDraft
            ? `Saved "${data.product.name}" (${data.product.productCode}) as Draft.`
            : `Product "${data.product.name}" (${data.product.productCode}) ${isEdit ? "updated" : "created"}.`,
        );
      }
    } catch {
      notify("error", "Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    void submitProduct(false);
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${confirmDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Could not delete product.");
      } else {
        onChange(products.filter((p) => p.id !== confirmDelete.id));
        notify("success", `Deleted "${confirmDelete.name}".`);
        setConfirmDelete(null);
      }
    } catch {
      notify("error", "Network error while deleting product.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminStatCard
          label="Total Products"
          value={stats.total}
          sublabel={`Featured: ${stats.featured}`}
        />
        <AdminStatCard
          label="Total Stock Units"
          value={stats.totalStock.toLocaleString("en-IN")}
          sublabel="Across all weights & products"
          accent="green"
        />
        <AdminStatCard
          label="Low / Out of Stock"
          value={stats.lowStock + stats.outOfStock}
          sublabel={`Low (≤15): ${stats.lowStock} · Out: ${stats.outOfStock}`}
          accent={
            stats.outOfStock > 0
              ? "red"
              : stats.lowStock > 0
                ? "yellow"
                : "green"
          }
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-row items-center gap-3">
          <div className="flex-1 sm:max-w-xs">
            <AdminInput
              placeholder="Search by code or name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="w-44 shrink-0">
            <AdminSelect
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </AdminSelect>
          </div>
        </div>
        <AdminButton
          variant="primary"
          className="shrink-0"
          onClick={() =>
            setDraft(
              makeEmptyDraft(
                activeWeights[0]?.label ?? "",
                categoryOptions[0]?.slug ?? "chips",
              ),
            )
          }
        >
          + Add Product
        </AdminButton>
      </div>

      <AdminModal
        open={Boolean(draft)}
        title={
          draft?.id
            ? `Edit Product — ${draft.productCode || draft.name}`
            : "Add New Product"
        }
        maxWidth="max-w-3xl"
        onClose={() => !saving && !modalUploading && setDraft(null)}
      >
        {draft && (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <AdminField label="Product Name">
                  <AdminInput
                    required
                    placeholder="Enter product name"
                    value={draft.name}
                    onChange={(e) =>
                      setDraft((d) => (d ? { ...d, name: e.target.value } : d))
                    }
                  />
                </AdminField>
              </div>
              <AdminField label="Category">
                <AdminSelect
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((d) =>
                      d
                        ? { ...d, category: e.target.value as ProductCategory }
                        : d,
                    )
                  }
                >
                  {categoryOptions.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                  {!categoryOptions.some((c) => c.slug === draft.category) && (
                    <option value={draft.category}>{draft.category}</option>
                  )}
                </AdminSelect>
              </AdminField>
              <AdminField label="Spice Level">
                <AdminSelect
                  value={draft.spiceLevel}
                  onChange={(e) =>
                    setDraft((d) =>
                      d
                        ? { ...d, spiceLevel: e.target.value as SpiceLevel }
                        : d,
                    )
                  }
                >
                  <option value="mild">Mild</option>
                  <option value="medium">Medium</option>
                  <option value="fiery">Fiery</option>
                  <option value="sweet">Sweet</option>
                </AdminSelect>
              </AdminField>
            </div>

            {/* Weight-wise Variants (Price & Stock per Weight) */}
            <div className="space-y-3 rounded-none border border-ink/15 bg-cream/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Weight Variants (Price &amp; Stock per Weight)
                  </p>
                  <p className="text-[11px] text-muted">
                    Add multiple pack weights (e.g. 150 g, 250 g, 500 g) with
                    separate prices and stock.
                  </p>
                </div>
                <AdminButton variant="secondary" onClick={addVariantRow}>
                  + Add Weight
                </AdminButton>
              </div>

              <div className="space-y-2.5">
                {draft.variants.map((variant, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 items-end gap-2.5 rounded-none border border-ink/10 bg-white p-3 sm:grid-cols-[1.2fr_1fr_1fr_0.9fr_auto]"
                  >
                    <AdminField label="Weight">
                      <AdminSelect
                        required
                        value={variant.weightLabel}
                        onChange={(e) =>
                          updateVariantRow(idx, { weightLabel: e.target.value })
                        }
                      >
                        <option value="">Select</option>
                        {activeWeights.map((w) => (
                          <option key={w.id} value={w.label}>
                            {w.label}
                          </option>
                        ))}
                        {variant.weightLabel &&
                          !activeWeights.some(
                            (w) => w.label === variant.weightLabel,
                          ) && (
                            <option value={variant.weightLabel}>
                              {variant.weightLabel}
                            </option>
                          )}
                      </AdminSelect>
                    </AdminField>

                    <AdminField label="Original Price (₹)">
                      <AdminInput
                        type="number"
                        min={0}
                        placeholder="MRP"
                        value={variant.originalPrice}
                        onChange={(e) =>
                          updateVariantRow(idx, {
                            originalPrice: e.target.value,
                          })
                        }
                      />
                    </AdminField>

                    <AdminField label="Sale Price (₹)">
                      <AdminInput
                        type="number"
                        min={1}
                        required
                        placeholder="Price"
                        value={variant.salePrice}
                        onChange={(e) =>
                          updateVariantRow(idx, { salePrice: e.target.value })
                        }
                      />
                    </AdminField>

                    <AdminField label="Stock">
                      <AdminInput
                        type="number"
                        min={0}
                        required
                        placeholder="Qty"
                        value={variant.stock}
                        onChange={(e) =>
                          updateVariantRow(idx, { stock: e.target.value })
                        }
                      />
                    </AdminField>

                    <AdminButton
                      variant="danger"
                      disabled={draft.variants.length <= 1}
                      onClick={() => removeVariantRow(idx)}
                      aria-label="Remove weight variant"
                      className="px-2.5 py-2"
                    >
                      ✕
                    </AdminButton>
                  </div>
                ))}
              </div>
            </div>

            <AdminField
              label="Product Images (Main + 2 Additional Images)"
              hint="Upload up to 3 images. The first image is the main product image."
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { index: 0, label: "Main Image" },
                  { index: 1, label: "Image 2 (Optional)" },
                  { index: 2, label: "Image 3 (Optional)" },
                ].map((slot) => {
                  const url = draft.images[slot.index];
                  const isSlotUploading = uploadingSlot === slot.index;
                  return (
                    <div
                      key={slot.index}
                      className="flex flex-col gap-2 rounded-none border border-ink/15 bg-cream/40 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-ink">
                          {slot.label}
                        </span>
                        {url && (
                          <button
                            type="button"
                            disabled={modalUploading}
                            onClick={() =>
                              void handleRemoveSlotImage(slot.index, url)
                            }
                            aria-label={`Remove ${slot.label}`}
                            className="cursor-pointer rounded-none px-1.5 py-0.5 text-[10px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                          >
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-none border border-dashed border-ink/20 bg-white">
                        {url ? (
                          <>
                            <SnackImage
                              image={url}
                              alt={`${draft.name || "Product"} ${slot.label}`}
                              className="h-full w-full object-contain p-1"
                            />
                            {slot.index === 0 && (
                              <span className="absolute bottom-1.5 left-1.5 rounded-none bg-green px-1.5 py-0.5 text-[9px] font-bold text-white">
                                Main
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-[11px] text-muted">
                            No image
                          </span>
                        )}
                      </div>

                      <label
                        className={`inline-flex cursor-pointer items-center justify-center rounded-none border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                          slot.index === 0
                            ? "border-green bg-green text-white hover:bg-teal"
                            : "border-ink/20 bg-white text-ink hover:bg-cream"
                        } ${modalUploading ? "pointer-events-none opacity-60" : ""}`}
                      >
                        {isSlotUploading
                          ? "Uploading..."
                          : url
                            ? "Replace Image"
                            : "+ Upload Image"}
                        <input
                          type="file"
                          accept="image/*"
                          disabled={modalUploading}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0] ?? null;
                            void handleSlotImageUpload(slot.index, file);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </AdminField>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <AdminField label="Description">
                <AdminTextarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, description: e.target.value } : d,
                    )
                  }
                />
              </AdminField>
              <AdminField label="Ingredients">
                <AdminTextarea
                  rows={3}
                  value={draft.ingredients}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, ingredients: e.target.value } : d,
                    )
                  }
                />
              </AdminField>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={draft.isFeatured}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, isFeatured: e.target.checked } : d,
                    )
                  }
                />
                Featured on Homepage (Signature section)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <AdminButton
                  variant="secondary"
                  disabled={saving || modalUploading}
                  onClick={() => setDraft(null)}
                >
                  Cancel
                </AdminButton>
                <AdminButton
                  type="button"
                  variant="secondary"
                  disabled={saving || modalUploading}
                  onClick={() => void submitProduct(true)}
                >
                  {saving ? "Saving..." : "Save as Draft"}
                </AdminButton>
                <AdminButton
                  type="submit"
                  variant="primary"
                  disabled={saving || modalUploading}
                >
                  {saving
                    ? "Saving..."
                    : draft.id
                      ? draft.isDraft
                        ? "Publish Product"
                        : "Save Changes"
                      : "Create Product"}
                </AdminButton>
              </div>
            </div>
          </form>
        )}
      </AdminModal>

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Product"
        message={`Are you sure you want to delete "${confirmDelete?.name ?? ""}"? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void handleDeleteConfirmed()}
      />

      {loading ? (
        <TableRowsSkeleton rows={6} withThumb />
      ) : filtered.length === 0 ? (
        <AdminEmptyState message="No products match your filter." />
      ) : (
        <AdminCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-ink/10 bg-cream/45 text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Code</th>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Weights &amp; Prices</th>
                  <th className="px-4 py-3 font-semibold">Total Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {filtered.map((product) => {
                  const hasRemote = /^https?:\/\//i.test(product.image);
                  return (
                    <tr key={product.id} className="hover:bg-cream/25">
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
                            {product.isDraft && (
                              <AdminBadge tone="yellow">Draft</AdminBadge>
                            )}
                            <p className="truncate text-muted">
                              {product.subtitle}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 capitalize text-muted">
                        {product.category}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {product.variants.map((v) => (
                            <span
                              key={v.weightLabel}
                              className="inline-flex items-center gap-1 rounded-none border border-ink/12 bg-cream/60 px-2 py-0.5 text-[11px] font-medium text-ink"
                            >
                              <span>{v.weightLabel}</span>
                              <span className="font-semibold text-green">
                                {formatRupees(v.price)}
                              </span>
                              <span className="text-muted">({v.stock})</span>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">
                        {product.stock}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <AdminBadge tone={hasRemote ? "green" : "neutral"}>
                            {hasRemote
                              ? `${product.images.length} img`
                              : "No Image"}
                          </AdminBadge>
                          {product.isFeatured && (
                            <AdminBadge tone="yellow">Featured</AdminBadge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <AdminButton
                            className="py-1.5"
                            onClick={() => setDraft(toDraft(product))}
                          >
                            Edit
                          </AdminButton>
                          <AdminButton
                            variant="danger"
                            className="py-1.5"
                            onClick={() => setConfirmDelete(product)}
                          >
                            Delete
                          </AdminButton>
                        </div>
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
