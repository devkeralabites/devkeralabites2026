"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { AdminPageRecord } from "@/lib/admin-db";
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

type PagesSectionProps = {
  pages: AdminPageRecord[];
  loading: boolean;
  onChange: (next: AdminPageRecord[]) => void;
  notify: NotifyFn;
};

type PageDraft = {
  id?: number;
  slug: string;
  title: string;
  pageType: "blog" | "page";
  excerpt: string;
  content: string;
  coverImage: string;
  author: string;
  status: "draft" | "published";
};

const EMPTY_PAGE: PageDraft = {
  slug: "",
  title: "",
  pageType: "blog",
  excerpt: "",
  content: "",
  coverImage: "",
  author: "",
  status: "draft",
};

export function PagesSection({
  pages,
  loading,
  onChange,
  notify,
}: PagesSectionProps) {
  const [typeFilter, setTypeFilter] = useState<"all" | "blog" | "page">("all");
  const [draft, setDraft] = useState<PageDraft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<AdminPageRecord | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(
    () =>
      typeFilter === "all"
        ? pages
        : pages.filter((p) => p.pageType === typeFilter),
    [pages, typeFilter],
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const isEdit = Boolean(draft.id);
      const res = await fetch(
        isEdit ? `/api/admin/pages/${draft.id}` : "/api/admin/pages",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: draft.slug,
            title: draft.title,
            pageType: draft.pageType,
            excerpt: draft.excerpt || null,
            content: draft.content,
            coverImage: draft.coverImage || null,
            author: draft.author || null,
            status: draft.status,
          }),
        },
      );
      const data = (await res.json()) as {
        page?: AdminPageRecord;
        error?: string;
      };
      if (!res.ok || !data.page) {
        notify("error", data.error || "Failed to save entry.");
      } else {
        onChange(
          isEdit
            ? pages.map((p) => (p.id === data.page!.id ? data.page! : p))
            : [data.page, ...pages],
        );
        setDraft(null);
        notify(
          "success",
          `${data.page.pageType === "blog" ? "Blog post" : "Page"} "${data.page.title}" ${isEdit ? "updated" : "created"}.`,
        );
      }
    } catch {
      notify("error", "Network error while saving entry.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/pages/${confirmDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Could not delete entry.");
      } else {
        onChange(pages.filter((p) => p.id !== confirmDelete.id));
        notify("success", `Deleted "${confirmDelete.title}".`);
        setConfirmDelete(null);
      }
    } catch {
      notify("error", "Network error while deleting entry.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["all", "blog", "page"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                typeFilter === t
                  ? "border-green bg-green text-white"
                  : "border-ink/15 bg-white text-ink hover:bg-cream"
              }`}
            >
              {t === "all" ? `All (${pages.length})` : `${t}s`}
            </button>
          ))}
        </div>
        <AdminButton variant="primary" onClick={() => setDraft(EMPTY_PAGE)}>
          + New Blog / Page
        </AdminButton>
      </div>

      <AdminModal
        open={Boolean(draft)}
        title={draft?.id ? `Edit — ${draft.title}` : "Create Blog Post / Page"}
        maxWidth="max-w-3xl"
        onClose={() => !saving && setDraft(null)}
      >
        {draft && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="Title">
                <AdminInput
                  required
                  value={draft.title}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, title: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="URL Slug">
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
              <AdminField label="Type">
                <AdminSelect
                  value={draft.pageType}
                  onChange={(e) =>
                    setDraft((d) =>
                      d
                        ? {
                            ...d,
                            pageType:
                              e.target.value === "page" ? "page" : "blog",
                          }
                        : d,
                    )
                  }
                >
                  <option value="blog">Blog Post</option>
                  <option value="page">Static Page</option>
                </AdminSelect>
              </AdminField>
              <AdminField label="Status">
                <AdminSelect
                  value={draft.status}
                  onChange={(e) =>
                    setDraft((d) =>
                      d
                        ? {
                            ...d,
                            status:
                              e.target.value === "published"
                                ? "published"
                                : "draft",
                          }
                        : d,
                    )
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </AdminSelect>
              </AdminField>
              <AdminField label="Author (optional)">
                <AdminInput
                  value={draft.author}
                  onChange={(e) =>
                    setDraft((d) => (d ? { ...d, author: e.target.value } : d))
                  }
                />
              </AdminField>
              <AdminField label="Cover Image URL (optional)">
                <AdminInput
                  value={draft.coverImage}
                  onChange={(e) =>
                    setDraft((d) =>
                      d ? { ...d, coverImage: e.target.value } : d,
                    )
                  }
                />
              </AdminField>
            </div>
            <AdminField label="Short Excerpt (optional)">
              <AdminInput
                value={draft.excerpt}
                onChange={(e) =>
                  setDraft((d) => (d ? { ...d, excerpt: e.target.value } : d))
                }
              />
            </AdminField>
            <AdminField label="Content">
              <AdminTextarea
                rows={8}
                required
                value={draft.content}
                onChange={(e) =>
                  setDraft((d) => (d ? { ...d, content: e.target.value } : d))
                }
              />
            </AdminField>
            <div className="flex justify-end gap-2 border-t border-ink/10 pt-4">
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
          </form>
        )}
      </AdminModal>

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Entry"
        message={`Are you sure you want to delete "${confirmDelete?.title ?? ""}"?`}
        loading={deleting}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void handleDeleteConfirmed()}
      />

      {loading ? (
        <AdminLoadingState label="Loading blog posts & pages..." />
      ) : filtered.length === 0 ? (
        <AdminEmptyState message="No blog posts or custom pages created yet." />
      ) : (
        <div className="space-y-4">
          {filtered.map((page) => (
            <AdminCard key={page.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <AdminBadge tone="yellow">{page.pageType}</AdminBadge>
                    <AdminBadge
                      tone={page.status === "published" ? "green" : "neutral"}
                    >
                      {page.status}
                    </AdminBadge>
                    <span className="text-xs text-muted">/{page.slug}</span>
                  </div>
                  <p className="mt-2 text-base font-semibold text-ink">
                    {page.title}
                  </p>
                  {page.excerpt && (
                    <p className="mt-1 text-xs text-muted">{page.excerpt}</p>
                  )}
                  <p className="mt-2 text-[11px] text-muted">
                    Updated{" "}
                    {new Date(page.updatedAt).toLocaleDateString("en-IN")}
                    {page.author ? ` · By ${page.author}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <AdminButton
                    onClick={() =>
                      setDraft({
                        id: page.id,
                        slug: page.slug,
                        title: page.title,
                        pageType: page.pageType,
                        excerpt: page.excerpt ?? "",
                        content: page.content,
                        coverImage: page.coverImage ?? "",
                        author: page.author ?? "",
                        status: page.status,
                      })
                    }
                  >
                    Edit
                  </AdminButton>
                  <AdminButton
                    variant="danger"
                    onClick={() => setConfirmDelete(page)}
                  >
                    Delete
                  </AdminButton>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </div>
  );
}

