"use client";

import { useMemo, useState, type FormEvent } from "react";
import { SnackImage } from "@/components/SnackImage";
import {
  formatRupees,
  type Product,
  type ProductCategory,
  type SpiceLevel,
} from "@/data/products";
import { AdminStatCard } from "./charts";
import type { NotifyFn } from "./types";
import {
  AdminBadge,
  AdminButton,
  AdminCard,
  AdminConfirmModal,
  AdminEmptyState,
  AdminField,
  AdminInput,
  AdminLoadingState,
  AdminModal,
  AdminSelect,
  AdminTextarea,
} from "./ui";

type ProductsSectionProps = {
  products: Product[];
  loading: boolean;
  onChange: (next: Product[]) => void;
  notify: NotifyFn;
};

type ProductDraft = {
  id?: number;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  spiceLevel: SpiceLevel;
  weightLabel: string;
  price: string;
  compareAtPrice: string;
  badge: string;
  accent: string;
  image: string;
  stock: string;
  isFeatured: boolean;
  ingredients: string;
};

const EMPTY_PRODUCT: ProductDraft = {
  slug: "",
  name: "",
  subtitle: "",
  description: "",
  category: "chips",
  spiceLevel: "mild",
  weightLabel: "",
  price: "",
  compareAtPrice: "",
  badge: "",
  accent: "",
  image: "",
  stock: "",
  isFeatured: false,
  ingredients: "",
};

function toDraft(p: Product): ProductDraft {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    description: p.description,
    category: p.category,
    spiceLevel: p.spiceLevel,
    weightLabel: p.weightLabel,
    price: String(p.price),
    compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
    badge: p.badge ?? "",
    accent: p.accent,
    image: p.image,
    stock: String(p.stock),
    isFeatured: p.isFeatured,
    ingredients: p.ingredients,
  };
}

export function ProductsSection({
  products,
  loading,
  onChange,
  notify,
}: ProductsSectionProps) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [draft, setDraft] = useState<ProductDraft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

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
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [products, query, categoryFilter]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const payload = {
        slug: draft.slug.trim().toLowerCase(),
        name: draft.name.trim(),
        subtitle: draft.subtitle.trim(),
        description: draft.description.trim(),
        category: draft.category,
        spiceLevel: draft.spiceLevel,
        weightLabel: draft.weightLabel.trim(),
        price: Number(draft.price),
        compareAtPrice: draft.compareAtPrice
          ? Number(draft.compareAtPrice)
          : null,
        badge: draft.badge.trim() || null,
        accent: draft.accent.trim(),
        image: draft.image.trim(),
        stock: Number(draft.stock || 0),
        isFeatured: draft.isFeatured,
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
          `Product "${data.product.name}" ${isEdit ? "updated" : "created"}.`,
        );
      }
    } catch {
      notify("error", "Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (product: Product, file: File) => {
    setUploadingId(product.id);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("productId", String(product.id));
      form.append("publicId", product.slug);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify("error", data.error || "Cloudinary upload failed.");
      } else {
        onChange(
          products.map((p) =>
            p.id === product.id ? { ...p, image: data.url! } : p,
          ),
        );
        notify("success", `Uploaded "${product.name}" image to Cloudinary.`);
      }
    } catch {
      notify("error", "Network error while uploading image.");
    } finally {
      setUploadingId(null);
    }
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
          sublabel="Across all catalog products"
          accent="green"
        />
        <AdminStatCard
          label="Low / Out of Stock"
          value={stats.lowStock + stats.outOfStock}
          sublabel={`Low (≤15): ${stats.lowStock} · Out: ${stats.outOfStock}`}
          accent={stats.outOfStock > 0 ? "red" : stats.lowStock > 0 ? "yellow" : "green"}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-row items-center gap-3">
          <div className="flex-1 sm:max-w-xs">
            <AdminInput
              placeholder="Search products..."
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
              <option value="chips">Chips</option>
              <option value="jars">Jars</option>
              <option value="sweets">Sweets</option>
            </AdminSelect>
          </div>
        </div>
        <AdminButton
          variant="primary"
          className="shrink-0"
          onClick={() => setDraft(EMPTY_PRODUCT)}
        >
          + Add Product
        </AdminButton>
      </div>

      <AdminModal
        open={Boolean(draft)}
        title={
          draft?.id ? `Edit Product — ${draft.name}` : "Add New Product"
        }
        subtitle="Changes are saved directly to MySQL."
        maxWidth="max-w-3xl"
        onClose={() => !saving && setDraft(null)}
      >
        {draft && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <AdminField label="Product Name">
                <AdminInput
                  required
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, name: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Slug (URL)">
                <AdminInput
                  required
                  value={draft.slug}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, slug: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Subtitle">
                <AdminInput
                  required
                  placeholder="Subtitle"
                  value={draft.subtitle}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, subtitle: e.target.value } : d,
                    )
                  }
                />
              </AdminField>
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
                  <option value="chips">Chips</option>
                  <option value="jars">Jars</option>
                  <option value="sweets">Sweets</option>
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
              <AdminField label="Weight Label">
                <AdminInput
                  required
                  value={draft.weightLabel}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, weightLabel: e.target.value } : d,
                    )
                  }
                />
              </AdminField>
              <AdminField label="Price (₹)">
                <AdminInput
                  type="number"
                  min={1}
                  required
                  value={draft.price}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, price: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Compare At Price (₹, optional)">
                <AdminInput
                  type="number"
                  min={0}
                  value={draft.compareAtPrice}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, compareAtPrice: e.target.value } : d,
                    )
                  }
                />
              </AdminField>
              <AdminField label="Stock">
                <AdminInput
                  type="number"
                  min={0}
                  required
                  value={draft.stock}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, stock: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Badge (optional)">
                <AdminInput
                  placeholder="Optional badge"
                  value={draft.badge}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, badge: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Card Accent Hex">
                <AdminInput
                  value={draft.accent}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, accent: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Image URL">
                <AdminInput
                  placeholder="Image URL"
                  value={draft.image}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, image: e.target.value } : d))
                  }
                />
              </AdminField>
            </div>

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
              <div className="flex items-center gap-2">
                <AdminButton
                  variant="secondary"
                  disabled={saving}
                  onClick={() => setDraft(null)}
                >
                  Cancel
                </AdminButton>
                <AdminButton type="submit" variant="primary" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : draft.id
                      ? "Save Changes"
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
        <AdminLoadingState label="Loading products..." />
      ) : filtered.length === 0 ? (
        <AdminEmptyState message="No products match your filter." />
      ) : (
        <AdminCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-ink/10 bg-cream/45 text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {filtered.map((product) => {
                  const hasRemote = /^https?:\/\//i.test(product.image);
                  const uploading = uploadingId === product.id;
                  return (
                    <tr key={product.id} className="hover:bg-cream/25">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-ink/12 bg-cream/60">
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
                      <td className="px-4 py-3">
                        <span className="font-semibold text-green">
                          {formatRupees(product.price)}
                        </span>
                        {product.compareAtPrice && (
                          <span className="ml-1.5 text-[11px] text-muted line-through">
                            {formatRupees(product.compareAtPrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">
                        {product.stock}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <AdminBadge tone={hasRemote ? "green" : "neutral"}>
                            {hasRemote ? "Cloudinary" : "No Image"}
                          </AdminBadge>
                          {product.isFeatured && (
                            <AdminBadge tone="yellow">Featured</AdminBadge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <label className="inline-flex cursor-pointer items-center rounded-lg border border-green bg-green px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal">
                            {uploading ? "Uploading..." : "Upload"}
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploading}
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = "";
                                if (file) void handleUpload(product, file);
                              }}
                            />
                          </label>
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

