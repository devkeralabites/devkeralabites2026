"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { AdminCategoryRecord } from "@/lib/admin-db";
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
  AdminTextarea,
} from "./ui";

type CategoriesSectionProps = {
  categories: AdminCategoryRecord[];
  loading: boolean;
  onChange: (next: AdminCategoryRecord[]) => void;
  notify: NotifyFn;
};

type CategoryDraft = {
  id?: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
};

const EMPTY_CATEGORY: CategoryDraft = {
  slug: "",
  name: "",
  description: "",
  sortOrder: "0",
  isActive: true,
};

export function CategoriesSection({
  categories,
  loading,
  onChange,
  notify,
}: CategoriesSectionProps) {
  const [draft, setDraft] = useState<CategoryDraft | null>(null);
  const [confirmDelete, setConfirmDelete] =
    useState<AdminCategoryRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const stats = useMemo(() => {
    const total = categories.length;
    const active = categories.filter((c) => c.isActive).length;
    const hidden = total - active;
    const totalProducts = categories.reduce((sum, c) => sum + c.productCount, 0);
    const top = categories.reduce<AdminCategoryRecord | null>(
      (best, curr) => (!best || curr.productCount > best.productCount ? curr : best),
      null,
    );
    return { total, active, hidden, totalProducts, top };
  }, [categories]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        isEdit
          ? `/api/admin/categories/${draft.id}`
          : "/api/admin/categories",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: draft.slug,
            name: draft.name,
            description: draft.description || null,
            sortOrder: Number(draft.sortOrder || 0),
            isActive: draft.isActive,
          }),
        },
      );
      const data = (await res.json()) as {
        category?: AdminCategoryRecord;
        error?: string;
      };
      if (!res.ok || !data.category) {
        notify("error", data.error || "Failed to save category.");
      } else {
        onChange(
          isEdit
            ? categories.map((c) =>
                c.id === data.category!.id ? data.category! : c,
              )
            : [...categories, data.category],
        );
        setDraft(null);
        notify(
          "success",
          `Category "${data.category.name}" ${isEdit ? "updated" : "created"}.`,
        );
      }
    } catch {
      notify("error", "Network error while saving category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/categories/${confirmDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Could not delete category.");
      } else {
        onChange(categories.filter((c) => c.id !== confirmDelete.id));
        notify("success", `Deleted category "${confirmDelete.name}".`);
        setConfirmDelete(null);
      }
    } catch {
      notify("error", "Network error while deleting category.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Categories"
          value={stats.total}
          sublabel={`Active: ${stats.active} · Hidden: ${stats.hidden}`}
        />
        <AdminStatCard
          label="Active Categories"
          value={stats.active}
          sublabel="Visible on storefront"
          accent="green"
        />
        <AdminStatCard
          label="Products Categorized"
          value={stats.totalProducts}
          sublabel="Total products across categories"
        />
        <AdminStatCard
          label="Top Category"
          value={stats.top ? stats.top.name : "—"}
          sublabel={
            stats.top ? `${stats.top.productCount} products` : "No categories yet"
          }
          accent="green"
        />
      </div>

      <div className="flex justify-end">
        <AdminButton
          variant="primary"
          onClick={() =>
            setDraft({
              ...EMPTY_CATEGORY,
              sortOrder: String(categories.length + 1),
            })
          }
        >
          + Add Category
        </AdminButton>
      </div>

      <AdminModal
        open={Boolean(draft)}
        title={
          draft?.id ? `Edit Category — ${draft.name}` : "Add New Category"
        }
        maxWidth="max-w-lg"
        onClose={() => !saving && setDraft(null)}
      >
        {draft && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="Category Name">
                <AdminInput
                  required
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, name: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Slug">
                <AdminInput
                  required
                  value={draft.slug}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, slug: e.target.value.toLowerCase() } : d,
                    )
                  }
                />
              </AdminField>
            </div>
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
            <AdminField label="Sort Order">
              <AdminInput
                type="number"
                min={0}
                value={draft.sortOrder}
                onChange={(e) =>
                  setDraft((d) =>
                    d ? { ...d, sortOrder: e.target.value } : d,
                  )
                }
              />
            </AdminField>
            <div className="flex items-center justify-between border-t border-ink/10 pt-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, isActive: e.target.checked } : d,
                    )
                  }
                />
                Active
              </label>
              <div className="flex gap-2">
                <AdminButton
                  variant="secondary"
                  disabled={saving}
                  onClick={() => setDraft(null)}
                >
                  Cancel
                </AdminButton>
                <AdminButton type="submit" variant="primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Category"}
                </AdminButton>
              </div>
            </div>
          </form>
        )}
      </AdminModal>

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Category"
        message={`Are you sure you want to delete "${confirmDelete?.name ?? ""}"?`}
        loading={deleting}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void handleDeleteConfirmed()}
      />

      {loading ? (
        <AdminLoadingState label="Loading categories..." />
      ) : categories.length === 0 ? (
        <AdminEmptyState message="No categories found in MySQL." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((cat) => (
            <AdminCard
              key={cat.id}
              className="flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-base font-semibold text-ink">
                      {cat.name}
                    </p>
                    <p className="text-xs text-muted">/{cat.slug}</p>
                  </div>
                  <AdminBadge tone={cat.isActive ? "green" : "red"}>
                    {cat.isActive ? "Active" : "Hidden"}
                  </AdminBadge>
                </div>
                {cat.description && (
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {cat.description}
                  </p>
                )}
                <p className="mt-3 text-xs font-medium text-green">
                  {cat.productCount} products · Order #{cat.sortOrder}
                </p>
              </div>
              <div className="flex gap-2 border-t border-ink/10 pt-3">
                <AdminButton
                  onClick={() =>
                    setDraft({
                      id: cat.id,
                      slug: cat.slug,
                      name: cat.name,
                      description: cat.description ?? "",
                      sortOrder: String(cat.sortOrder),
                      isActive: cat.isActive,
                    })
                  }
                >
                  Edit
                </AdminButton>
                <AdminButton
                  variant="danger"
                  onClick={() => setConfirmDelete(cat)}
                >
                  Delete
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </div>
  );
}

