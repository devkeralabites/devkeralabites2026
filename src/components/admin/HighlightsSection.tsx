"use client";

import { useState, type FormEvent } from "react";
import { SnackImage } from "@/components/SnackImage";
import type { AdminHeroHighlightRecord } from "@/lib/admin-db";
import { compressImageIfNeeded } from "@/lib/compress-image";
import { CategoriesSkeleton } from "./skeletons";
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
} from "./ui";

type HighlightsSectionProps = {
  highlights: AdminHeroHighlightRecord[];
  loading: boolean;
  onChange: (next: AdminHeroHighlightRecord[]) => void;
  notify: NotifyFn;
};

type HighlightDraft = {
  id?: number;
  name: string;
  image: string;
  sortOrder: string;
  isActive: boolean;
};

export function HighlightsSection({
  highlights,
  loading,
  onChange,
  notify,
}: HighlightsSectionProps) {
  const [draft, setDraft] = useState<HighlightDraft | null>(null);
  const [confirmDelete, setConfirmDelete] =
    useState<AdminHeroHighlightRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleImageUpload = async (file: File) => {
    if (!draft) return;
    setUploading(true);
    try {
      const fileToUpload = await compressImageIfNeeded(file);
      const form = new FormData();
      form.append("file", fileToUpload);
      form.append("publicId", `hero_highlight_${Date.now()}`);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify("error", data.error || "Image upload failed.");
      } else {
        setDraft((prev) => (prev ? { ...prev, image: data.url! } : prev));
        notify("success", "Image uploaded.");
      }
    } catch {
      notify("error", "Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim() || !draft.image.trim()) {
      notify("error", "Name and image are required.");
      return;
    }
    setSaving(true);
    try {
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        isEdit ? `/api/admin/highlights/${draft.id}` : "/api/admin/highlights",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: draft.name.trim(),
            image: draft.image.trim(),
            sortOrder: Number(draft.sortOrder || 0),
            isActive: draft.isActive,
          }),
        },
      );
      const data = (await res.json()) as {
        highlight?: AdminHeroHighlightRecord;
        error?: string;
      };
      if (!res.ok || !data.highlight) {
        notify("error", data.error || "Failed to save highlight.");
      } else {
        const next = isEdit
          ? highlights.map((h) =>
              h.id === data.highlight!.id ? data.highlight! : h,
            )
          : [...highlights, data.highlight];
        onChange(next.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id));
        setDraft(null);
        notify(
          "success",
          `Highlight "${data.highlight.name}" ${isEdit ? "updated" : "created"}.`,
        );
      }
    } catch {
      notify("error", "Network error while saving highlight.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/highlights/${confirmDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Could not delete highlight.");
      } else {
        onChange(highlights.filter((h) => h.id !== confirmDelete.id));
        notify("success", `Deleted "${confirmDelete.name}".`);
        setConfirmDelete(null);
      }
    } catch {
      notify("error", "Network error while deleting highlight.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <AdminButton
          variant="primary"
          onClick={() =>
            setDraft({
              name: "",
              image: "",
              sortOrder: String(highlights.length + 1),
              isActive: true,
            })
          }
        >
          + Add Hero Highlight
        </AdminButton>
      </div>

      {loading && highlights.length === 0 ? (
        <CategoriesSkeleton />
      ) : highlights.length === 0 ? (
        <AdminEmptyState message="No hero highlights yet. Upload icon images and names here to display them horizontally below the hero section." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {highlights.map((item) => (
            <AdminCard
              key={item.id}
              className="flex flex-col justify-between p-5"
            >
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg bg-teal p-2">
                    <SnackImage
                      image={item.image}
                      alt={item.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <AdminBadge tone={item.isActive ? "green" : "neutral"}>
                    {item.isActive ? "Active" : "Hidden"}
                  </AdminBadge>
                </div>
                <p className="font-display text-lg font-extrabold uppercase text-ink">
                  {item.name}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Sort order: {item.sortOrder}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <AdminButton
                  variant="secondary"
                  onClick={() =>
                    setDraft({
                      id: item.id,
                      name: item.name,
                      image: item.image,
                      sortOrder: String(item.sortOrder),
                      isActive: item.isActive,
                    })
                  }
                >
                  Edit
                </AdminButton>
                <AdminButton
                  variant="danger"
                  onClick={() => setConfirmDelete(item)}
                >
                  Delete
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      <AdminModal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit Hero Highlight" : "Add Hero Highlight"}
        subtitle="Upload an icon image and enter the label shown below the hero banner."
      >
        {draft && (
          <form id="highlight-form" onSubmit={handleSave} className="space-y-4">
            <AdminField label="Highlight Name">
              <AdminInput
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Cooked in small batches"
                required
              />
            </AdminField>

            <AdminField label="Image">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  {draft.image && (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-teal p-2">
                      <SnackImage
                        image={draft.image}
                        alt={draft.name || "Preview"}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink/25 bg-cream px-3 py-2 text-xs font-bold uppercase tracking-[0.06em] text-ink hover:bg-yellow">
                    {uploading ? "Uploading..." : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleImageUpload(file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <AdminInput
                  value={draft.image}
                  onChange={(e) =>
                    setDraft({ ...draft, image: e.target.value })
                  }
                  placeholder="https://... or uploaded image URL"
                  required
                />
              </div>
            </AdminField>

            <AdminField label="Sort Order">
              <AdminInput
                type="number"
                value={draft.sortOrder}
                onChange={(e) =>
                  setDraft({ ...draft, sortOrder: e.target.value })
                }
              />
            </AdminField>

            <label className="flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={draft.isActive}
                onChange={(e) =>
                  setDraft({ ...draft, isActive: e.target.checked })
                }
              />
              Visible on storefront
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <AdminButton
                type="button"
                variant="secondary"
                onClick={() => setDraft(null)}
              >
                Cancel
              </AdminButton>
              <AdminButton
                type="submit"
                variant="primary"
                disabled={saving || uploading}
              >
                {saving
                  ? "Saving..."
                  : draft.id
                    ? "Save Changes"
                    : "Create Highlight"}
              </AdminButton>
            </div>
          </form>
        )}
      </AdminModal>

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDeleteConfirmed}
        loading={deleting}
        title="Delete Hero Highlight"
        message={
          confirmDelete
            ? `Delete "${confirmDelete.name}" from the hero highlights section?`
            : ""
        }
        confirmLabel="Delete"
      />
    </div>
  );
}
