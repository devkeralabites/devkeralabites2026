"use client";

import { useState, type FormEvent } from "react";
import type { AdminWeightLabelRecord } from "@/lib/admin-db";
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

type WeightsSectionProps = {
  weights: AdminWeightLabelRecord[];
  loading: boolean;
  onChange: (next: AdminWeightLabelRecord[]) => void;
  notify: NotifyFn;
};

type WeightDraft = {
  id?: number;
  label: string;
  sortOrder: string;
  isActive: boolean;
};

export function WeightsSection({
  weights,
  loading,
  onChange,
  notify,
}: WeightsSectionProps) {
  const [draft, setDraft] = useState<WeightDraft | null>(null);
  const [confirmDelete, setConfirmDelete] =
    useState<AdminWeightLabelRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        isEdit ? `/api/admin/weights/${draft.id}` : "/api/admin/weights",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: draft.label.trim(),
            sortOrder: Number(draft.sortOrder || 0),
            isActive: draft.isActive,
          }),
        },
      );
      const data = (await res.json()) as {
        weight?: AdminWeightLabelRecord;
        error?: string;
      };
      if (!res.ok || !data.weight) {
        notify("error", data.error || "Failed to save weight label.");
      } else {
        onChange(
          isEdit
            ? weights.map((w) => (w.id === data.weight!.id ? data.weight! : w))
            : [...weights, data.weight],
        );
        setDraft(null);
        notify(
          "success",
          `Weight label "${data.weight.label}" ${isEdit ? "updated" : "created"}.`,
        );
      }
    } catch {
      notify("error", "Network error while saving weight label.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/weights/${confirmDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Could not delete weight label.");
      } else {
        onChange(weights.filter((w) => w.id !== confirmDelete.id));
        notify("success", `Deleted weight label "${confirmDelete.label}".`);
        setConfirmDelete(null);
      }
    } catch {
      notify("error", "Network error while deleting weight label.");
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
              label: "",
              sortOrder: String(weights.length + 1),
              isActive: true,
            })
          }
        >
          + Add Weight Label
        </AdminButton>
      </div>

      <AdminModal
        open={Boolean(draft)}
        title={draft?.id ? `Edit Weight — ${draft.label}` : "Add Weight Label"}
        maxWidth="max-w-md"
        onClose={() => !saving && setDraft(null)}
      >
        {draft && (
          <form onSubmit={handleSave} className="space-y-4">
            <AdminField label="Weight Label">
              <AdminInput
                required
                placeholder="e.g. 250 g"
                value={draft.label}
                onChange={(e) =>
                  setDraft((d) => (d ? { ...d, label: e.target.value } : d))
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
                  {saving ? "Saving..." : "Save"}
                </AdminButton>
              </div>
            </div>
          </form>
        )}
      </AdminModal>

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Weight Label"
        message={`Are you sure you want to delete "${confirmDelete?.label ?? ""}"?`}
        loading={deleting}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void handleDeleteConfirmed()}
      />

      {loading ? (
        <CategoriesSkeleton />
      ) : weights.length === 0 ? (
        <AdminEmptyState message="No weight labels added yet." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {weights.map((w) => (
            <AdminCard
              key={w.id}
              className="flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-base font-semibold text-ink">{w.label}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    Order #{w.sortOrder}
                  </p>
                </div>
                <AdminBadge tone={w.isActive ? "green" : "red"}>
                  {w.isActive ? "Active" : "Hidden"}
                </AdminBadge>
              </div>
              <div className="flex gap-2 border-t border-ink/10 pt-3">
                <AdminButton
                  onClick={() =>
                    setDraft({
                      id: w.id,
                      label: w.label,
                      sortOrder: String(w.sortOrder),
                      isActive: w.isActive,
                    })
                  }
                >
                  Edit
                </AdminButton>
                <AdminButton
                  variant="danger"
                  onClick={() => setConfirmDelete(w)}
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

