"use client";

import { useMemo, useState, type FormEvent } from "react";
import { SnackImage } from "@/components/SnackImage";
import type { AdminSiteContentRecord } from "@/lib/db";
import { compressImageIfNeeded } from "@/lib/compress-image";
import { ContentSectionSkeleton } from "./skeletons";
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
  AdminTextarea,
} from "./ui";

type ContentSectionProps = {
  items: AdminSiteContentRecord[];
  allowedSections: string[];
  defaultSection?: string;
  loading: boolean;
  onChange: (next: AdminSiteContentRecord[]) => void;
  notify: NotifyFn;
};

type ContentDraft = {
  id?: number;
  section: string;
  contentKey: string;
  title: string;
  subtitle: string;
  body: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  sortOrder: number;
  isActive: boolean;
};

type SectionFieldConfig = {
  title: string;
  subtitle: string;
  titleLabel: string;
  subtitleLabel?: string;
  bodyLabel?: string;
  hasImage?: boolean;
  hasCta?: boolean;
  ctaLabelText?: string;
  ctaHrefText?: string;
};

const SECTION_CONFIG: Record<string, SectionFieldConfig> = {
  hero: {
    title: "Hero Banner",
    subtitle: "Main banner at the top of the homepage.",
    titleLabel: "Main Heading",
    subtitleLabel: "Top Eyebrow",
    bodyLabel: "Description",
    hasImage: true,
    hasCta: true,
  },
  banner: {
    title: "Promotional Banners",
    subtitle: "Featured highlight banners across the storefront.",
    titleLabel: "Banner Heading",
    subtitleLabel: "Eyebrow",
    bodyLabel: "Description",
    hasImage: true,
    hasCta: true,
  },
  newsletter: {
    title: "Newsletter Section",
    subtitle: "Email signup heading and description.",
    titleLabel: "Heading",
    subtitleLabel: "Eyebrow",
    bodyLabel: "Description",
  },
  announcement: {
    title: "Announcement Bar",
    subtitle: "Top green strip shown above the navigation bar.",
    titleLabel: "Primary Announcement Text",
    subtitleLabel: "Secondary Text (Desktop)",
  },
  brand: {
    title: "Brand Details & Contact",
    subtitle: "Store name, tagline, phone number, and footer note.",
    titleLabel: "Brand Name",
    subtitleLabel: "Tagline",
    bodyLabel: "Location / Footer Note",
    hasCta: true,
    ctaLabelText: "Contact Phone Display",
    ctaHrefText: "Phone Link (tel:...)",
  },
  marquee: {
    title: "Marquee Bar",
    subtitle: "Scrolling highlight items displayed in the yellow marquee strip.",
    titleLabel: "Marquee Text",
  },
  story: {
    title: "Homepage Story Section",
    subtitle: "Brand story block shown on the homepage.",
    titleLabel: "Story Heading",
    subtitleLabel: "Eyebrow",
    bodyLabel: "Story Description",
    hasImage: true,
    hasCta: true,
  },
  story_page: {
    title: "Story Page Hero",
    subtitle: "Top hero section on the /story page.",
    titleLabel: "Hero Heading",
    subtitleLabel: "Eyebrow",
    bodyLabel: "Description",
    hasImage: true,
    hasCta: true,
  },
  principles: {
    title: "Why Crunch Principles",
    subtitle: "Numbered core principles shown on the homepage and story page.",
    titleLabel: "Principle Title",
    subtitleLabel: "Number (e.g. 01)",
    bodyLabel: "Principle Description",
  },
  faq: {
    title: "Frequently Asked Questions (FAQs)",
    subtitle: "Expandable Q&A items on the story page.",
    titleLabel: "Question",
    bodyLabel: "Answer",
  },
};

function getConfig(section: string): SectionFieldConfig {
  return (
    SECTION_CONFIG[section] ?? {
      title: section,
      subtitle: "",
      titleLabel: "Title",
      subtitleLabel: "Subtitle",
      bodyLabel: "Description",
    }
  );
}

function toDraft(item: AdminSiteContentRecord): ContentDraft {
  return {
    id: item.id,
    section: item.section,
    contentKey: item.contentKey,
    title: item.title ?? "",
    subtitle: item.subtitle ?? "",
    body: item.body ?? "",
    image: item.image ?? "",
    ctaLabel: item.ctaLabel ?? "",
    ctaHref: item.ctaHref ?? "",
    sortOrder: item.sortOrder,
    isActive: item.isActive,
  };
}

export function ContentSection({
  items,
  allowedSections,
  loading,
  onChange,
  notify,
}: ContentSectionProps) {
  const [editing, setEditing] = useState<ContentDraft | null>(null);
  const [confirmDelete, setConfirmDelete] =
    useState<AdminSiteContentRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [modalUploading, setModalUploading] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const visibleItems = useMemo(
    () =>
      items.filter(
        (item) =>
          allowedSections.includes(item.section) &&
          item.contentKey !== "footer_logo",
      ),
    [items, allowedSections],
  );

  const groupedSections = useMemo(
    () =>
      allowedSections.map((sec) => ({
        section: sec,
        config: getConfig(sec),
        items: visibleItems.filter((item) => item.section === sec),
      })),
    [allowedSections, visibleItems],
  );

  const openAddModal = (section: string, nextOrder: number) => {
    setEditing({
      section,
      contentKey: "",
      title: "",
      subtitle: "",
      body: "",
      image: "",
      ctaLabel: "",
      ctaHref: "",
      sortOrder: nextOrder,
      isActive: true,
    });
  };

  const handleModalImageUpload = async (file: File) => {
    if (!editing) return;
    setModalUploading(true);
    try {
      const key = editing.contentKey || `${editing.section}_${Date.now()}`;
      const fileToUpload = await compressImageIfNeeded(file);
      const form = new FormData();
      form.append("file", fileToUpload);
      form.append("publicId", key);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify("error", data.error || "Cloudinary upload failed.");
      } else {
        setEditing((prev) => (prev ? { ...prev, image: data.url! } : prev));
        notify("success", "Image uploaded to Cloudinary.");
      }
    } catch {
      notify("error", "Network error while uploading image.");
    } finally {
      setModalUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const contentKey =
        editing.contentKey || `${editing.section}_${Date.now()}`;
      const res = await fetch("/api/admin/content", {
        method: editing.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          section: editing.section,
          contentKey,
          title: editing.title || null,
          subtitle: editing.subtitle || null,
          body: editing.body || null,
          image: editing.image || null,
          ctaLabel: editing.ctaLabel || null,
          ctaHref: editing.ctaHref || null,
          sortOrder: editing.sortOrder,
          isActive: editing.isActive,
        }),
      });
      const data = (await res.json()) as {
        item?: AdminSiteContentRecord;
        error?: string;
      };
      if (!res.ok || !data.item) {
        notify("error", data.error || "Failed to save content.");
      } else {
        const exists = items.some((i) => i.id === data.item!.id);
        onChange(
          exists
            ? items.map((i) => (i.id === data.item!.id ? data.item! : i))
            : [...items, data.item],
        );
        const cfg = getConfig(data.item.section);
        setEditing(null);
        notify("success", `Saved ${cfg.title}.`);
      }
    } catch {
      notify("error", "Network error while saving content.");
    } finally {
      setSaving(false);
    }
  };

  const handleCardImageUpload = async (
    item: AdminSiteContentRecord,
    file: File,
  ) => {
    setUploadingKey(item.contentKey);
    try {
      const fileToUpload = await compressImageIfNeeded(file);
      const form = new FormData();
      form.append("file", fileToUpload);
      form.append("contentKey", item.contentKey);
      form.append("publicId", item.contentKey);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify("error", data.error || "Cloudinary upload failed.");
      } else {
        onChange(
          items.map((i) =>
            i.id === item.id ? { ...i, image: data.url! } : i,
          ),
        );
        notify("success", "Image uploaded to Cloudinary.");
      }
    } catch {
      notify("error", "Network error while uploading image.");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/content/${confirmDelete.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        notify("error", "Could not delete content item.");
      } else {
        onChange(items.filter((i) => i.id !== confirmDelete.id));
        notify("success", "Content deleted.");
        setConfirmDelete(null);
      }
    } catch {
      notify("error", "Network error while deleting content.");
    } finally {
      setDeleting(false);
    }
  };

  const modalConfig = editing ? getConfig(editing.section) : null;

  return (
    <div className="space-y-6">
      <AdminModal
        open={Boolean(editing)}
        title={
          editing && modalConfig
            ? `${editing.id ? "Edit" : "Add"} ${modalConfig.title}`
            : ""
        }
        subtitle={modalConfig?.subtitle}
        maxWidth="max-w-2xl"
        onClose={() => !saving && !modalUploading && setEditing(null)}
      >
        {editing && modalConfig && (
          <form onSubmit={handleSave} className="space-y-4">
            <AdminField label={modalConfig.titleLabel}>
              <AdminInput
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing((d) => (d ? { ...d, title: e.target.value } : d))
                }
              />
            </AdminField>

            {modalConfig.subtitleLabel && (
              <AdminField label={modalConfig.subtitleLabel}>
                <AdminInput
                  value={editing.subtitle}
                  onChange={(e) =>
                    setEditing((d) =>
                      d ? { ...d, subtitle: e.target.value } : d,
                    )
                  }
                />
              </AdminField>
            )}

            {modalConfig.bodyLabel && (
              <AdminField label={modalConfig.bodyLabel}>
                <AdminTextarea
                  rows={4}
                  value={editing.body}
                  onChange={(e) =>
                    setEditing((d) => (d ? { ...d, body: e.target.value } : d))
                  }
                />
              </AdminField>
            )}

            {modalConfig.hasImage && (
              <AdminField label="Image">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="h-20 w-28 shrink-0 overflow-hidden rounded-none border border-ink/15 bg-cream/60">
                    <SnackImage
                      image={editing.image}
                      alt={editing.title || modalConfig.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="inline-flex cursor-pointer items-center rounded-none border border-green bg-green px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-teal">
                      {modalUploading ? "Uploading..." : "Upload Image"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={modalUploading}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) void handleModalImageUpload(file);
                        }}
                      />
                    </label>
                    <p className="text-[11px] text-muted">
                      Uploads directly to Cloudinary.
                    </p>
                  </div>
                </div>
              </AdminField>
            )}

            {modalConfig.hasCta && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <AdminField
                  label={modalConfig.ctaLabelText || "Button Label (optional)"}
                >
                  <AdminInput
                    value={editing.ctaLabel}
                    onChange={(e) =>
                      setEditing((d) =>
                        d ? { ...d, ctaLabel: e.target.value } : d,
                      )
                    }
                  />
                </AdminField>
                <AdminField
                  label={modalConfig.ctaHrefText || "Button Link (optional)"}
                >
                  <AdminInput
                    placeholder="/shop"
                    value={editing.ctaHref}
                    onChange={(e) =>
                      setEditing((d) =>
                        d ? { ...d, ctaHref: e.target.value } : d,
                      )
                    }
                  />
                </AdminField>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-ink/10 pt-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) =>
                    setEditing((d) =>
                      d ? { ...d, isActive: e.target.checked } : d,
                    )
                  }
                />
                Visible on Storefront
              </label>
              <div className="flex items-center gap-2">
                <AdminButton
                  variant="secondary"
                  disabled={saving || modalUploading}
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </AdminButton>
                <AdminButton
                  type="submit"
                  variant="primary"
                  disabled={saving || modalUploading}
                >
                  {saving ? "Saving..." : "Save"}
                </AdminButton>
              </div>
            </div>
          </form>
        )}
      </AdminModal>

      <AdminConfirmModal
        open={Boolean(confirmDelete)}
        title="Delete Content"
        message={`Are you sure you want to delete "${confirmDelete?.title || confirmDelete?.contentKey || ""}"?`}
        loading={deleting}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void handleDeleteConfirmed()}
      />

      {loading ? (
        <ContentSectionSkeleton />
      ) : (
        <div className="space-y-8">
          {groupedSections.map((group) => (
            <section key={group.section} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 pb-2.5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      {group.config.title}
                    </h2>
                    <AdminBadge>{group.items.length} item(s)</AdminBadge>
                  </div>
                  {group.config.subtitle && (
                    <p className="mt-0.5 text-xs text-muted">
                      {group.config.subtitle}
                    </p>
                  )}
                </div>
                <AdminButton
                  variant="primary"
                  onClick={() =>
                    openAddModal(group.section, group.items.length + 1)
                  }
                >
                  + Add
                </AdminButton>
              </div>

              {group.items.length === 0 ? (
                <AdminEmptyState
                  message={`No items in ${group.config.title} yet.`}
                />
              ) : (
                <div className="space-y-3">
                  {group.items.map((item) => {
                    const uploading = uploadingKey === item.contentKey;
                    const supportsImage = Boolean(group.config.hasImage);
                    return (
                      <AdminCard key={item.id}>
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div className="flex flex-1 gap-4">
                            {supportsImage && (
                              <div className="h-24 w-32 shrink-0 overflow-hidden rounded-none border border-ink/12 bg-cream/60">
                                <SnackImage
                                  image={item.image || ""}
                                  alt={item.title || group.config.title}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <AdminBadge
                                  tone={item.isActive ? "green" : "red"}
                                >
                                  {item.isActive ? "Visible" : "Hidden"}
                                </AdminBadge>
                              </div>
                              {item.title && (
                                <p className="mt-2 text-base font-semibold text-ink">
                                  {item.title}
                                </p>
                              )}
                              {item.subtitle && (
                                <p className="mt-0.5 text-xs font-medium text-green">
                                  {item.subtitle}
                                </p>
                              )}
                              {item.body && (
                                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                                  {item.body}
                                </p>
                              )}
                              {item.ctaLabel && (
                                <p className="mt-1.5 text-xs font-medium text-ink">
                                  CTA: {item.ctaLabel}{" "}
                                  {item.ctaHref ? `(${item.ctaHref})` : ""}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-wrap gap-2">
                            {supportsImage && (
                              <label className="inline-flex cursor-pointer items-center rounded-none border border-green bg-green px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-teal">
                                {uploading ? "Uploading..." : "Upload Image"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  disabled={uploading}
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = "";
                                    if (file)
                                      void handleCardImageUpload(item, file);
                                  }}
                                />
                              </label>
                            )}
                            <AdminButton
                              onClick={() => setEditing(toDraft(item))}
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
                        </div>
                      </AdminCard>
                    );
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
