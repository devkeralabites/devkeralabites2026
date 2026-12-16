"use client";

import { useState, type FormEvent } from "react";
import { formatRupees } from "@/data/products";
import type { AdminCustomerRecord } from "@/lib/admin-db";
import { TableRowsSkeleton } from "./skeletons";
import type { NotifyFn } from "./types";
import {
  AdminButton,
  AdminCard,
  AdminEmptyState,
  AdminField,
  AdminInput,
  AdminModal,
  AdminTextarea,
} from "./ui";

type CustomersSectionProps = {
  customers: AdminCustomerRecord[];
  loading: boolean;
  notify: NotifyFn;
};

export function CustomersSection({
  customers: rawCustomers,
  loading,
  notify,
}: CustomersSectionProps) {
  const customers = rawCustomers.filter((c) => c.role === "customer");
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [mailOpen, setMailOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [sending, setSending] = useState(false);

  const allSelected =
    customers.length > 0 && selectedEmails.length === customers.length;

  const toggleAll = () => {
    if (allSelected) {
      setSelectedEmails([]);
    } else {
      setSelectedEmails(customers.map((c) => c.email));
    }
  };

  const toggleOne = (email: string) => {
    setSelectedEmails((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email],
    );
  };

  const handleAddFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setFiles((prev) => [...prev, ...Array.from(fileList)]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSendBulkMail = async (e: FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !content.trim()) return;
    setSending(true);
    try {
      const form = new FormData();
      form.append("subject", subject.trim());
      form.append("content", content.trim());
      if (selectedEmails.length > 0) {
        form.append("emails", JSON.stringify(selectedEmails));
      }
      for (const file of files) {
        form.append("files", file);
      }

      const res = await fetch("/api/admin/customers/bulk-email", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as {
        sentCount?: number;
        failedCount?: number;
        total?: number;
        devMode?: boolean;
        error?: string;
      };

      if (!res.ok) {
        notify("error", data.error || "Failed to send bulk email.");
      } else {
        const suffix = data.devMode
          ? " (Brevo API key not set — logged in server console)."
          : ".";
        notify(
          "success",
          `Bulk email processed for ${data.sentCount ?? 0}/${data.total ?? 0} customers${suffix}`,
        );
        setMailOpen(false);
        setSubject("");
        setContent("");
        setFiles([]);
      }
    } catch {
      notify("error", "Network error while sending bulk email.");
    } finally {
      setSending(false);
    }
  };

  const targetCount =
    selectedEmails.length > 0 ? selectedEmails.length : customers.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted">
          {selectedEmails.length > 0
            ? `${selectedEmails.length} of ${customers.length} customers selected`
            : `${customers.length} registered customers`}
        </p>
        <AdminButton
          variant="primary"
          disabled={customers.length === 0}
          onClick={() => setMailOpen(true)}
        >
          Send Bulk Email ({targetCount})
        </AdminButton>
      </div>

      <AdminModal
        open={mailOpen}
        title="Send Bulk Email"
        subtitle={`Recipients: ${
          selectedEmails.length > 0
            ? `${selectedEmails.length} selected customer(s)`
            : `All ${customers.length} registered customer(s)`
        }`}
        maxWidth="max-w-2xl"
        onClose={() => !sending && setMailOpen(false)}
      >
        <form onSubmit={handleSendBulkMail} className="space-y-4">
          <AdminField label="Email Subject">
            <AdminInput
              required
              placeholder="Enter email subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </AdminField>

          <AdminField label="Email Content">
            <AdminTextarea
              required
              rows={7}
              placeholder="Write your message for customers..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </AdminField>

          <AdminField
            label="Attachments (optional)"
            hint="You can attach multiple files (max 10 MB each)."
          >
            <input
              type="file"
              multiple
              onChange={(e) => {
                handleAddFiles(e.target.files);
                e.target.value = "";
              }}
              className="block w-full cursor-pointer rounded-none border border-ink/20 bg-white px-3 py-2 text-xs text-ink file:mr-3 file:cursor-pointer file:rounded-none file:border-0 file:bg-cream file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink hover:file:bg-light-green"
            />
          </AdminField>

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {files.map((file, idx) => (
                <span
                  key={`${file.name}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-none border border-ink/15 bg-cream px-3 py-1 text-xs font-medium text-ink"
                >
                  <span>
                    {file.name} ({Math.max(1, Math.round(file.size / 1024))} KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    aria-label={`Remove ${file.name}`}
                    className="cursor-pointer border-0 bg-transparent text-xs text-muted hover:text-red-600"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-ink/10 pt-4">
            <AdminButton
              variant="secondary"
              disabled={sending}
              onClick={() => setMailOpen(false)}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" variant="primary" disabled={sending}>
              {sending ? "Sending..." : `Send to ${targetCount} Customer(s)`}
            </AdminButton>
          </div>
        </form>
      </AdminModal>

      {loading ? (
        <TableRowsSkeleton rows={5} />
      ) : customers.length === 0 ? (
        <AdminEmptyState message="No registered customers yet." />
      ) : (
        <AdminCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-ink/10 bg-cream/45 text-muted">
                <tr>
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Select all customers"
                    />
                  </th>
                  <th className="px-4 py-3 font-semibold">Name &amp; Email</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">Orders</th>
                  <th className="px-4 py-3 font-semibold">Total Spent</th>
                  <th className="px-4 py-3 font-semibold">Addresses</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {customers.map((user) => (
                  <tr key={user.id}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedEmails.includes(user.email)}
                        onChange={() => toggleOne(user.email)}
                        aria-label={`Select ${user.email}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{user.name}</p>
                      <p className="text-muted">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {user.phone || "—"}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">
                      {user.orderCount}
                    </td>
                    <td className="px-4 py-3 font-semibold text-green">
                      {formatRupees(user.totalSpentInr)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {user.addressCount}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
}
