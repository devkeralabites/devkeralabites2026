"use client";

import {
  useEffect,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

export function AdminCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-none border border-ink/12 bg-white p-5 shadow-xs ${className}`}
    >
      {children}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "dark" | "danger" | "danger-solid";

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary: "border border-green bg-green text-white hover:bg-teal",
  secondary: "border border-ink/20 bg-white text-ink hover:bg-cream",
  dark: "border border-ink bg-ink text-white hover:bg-teal",
  danger:
    "border border-red-200 bg-white text-red-600 hover:border-red-300 hover:bg-red-50",
  "danger-solid":
    "border border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700",
};

export function AdminButton({
  variant = "secondary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-none px-3.5 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_STYLES[variant]} ${className}`}
      {...props}
    />
  );
}

export function AdminBadge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "green" | "yellow" | "red";
}) {
  const styles = {
    neutral: "bg-cream text-muted border-ink/15",
    green: "bg-light-green text-ink border-green/25",
    yellow: "bg-yellow/35 text-ink border-yellow/70",
    red: "bg-red-50 text-red-700 border-red-200",
  }[tone];

  return (
    <span
      className={`inline-flex items-center rounded-none border px-2.5 py-0.5 text-[11px] font-medium ${styles}`}
    >
      {children}
    </span>
  );
}

export function AdminField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

const INPUT_BASE =
  "w-full rounded-none border border-ink/20 bg-white px-3 py-2 text-sm text-ink placeholder:text-muted/60 outline-none transition-colors focus:border-green focus:ring-2 focus:ring-green/15 disabled:bg-cream/60 disabled:text-muted";

export function AdminInput({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${INPUT_BASE} ${className}`} {...props} />;
}

export function AdminTextarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${INPUT_BASE} ${className}`} {...props} />;
}

export function AdminSelect({
  className = "",
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${INPUT_BASE} ${className}`} {...props} />;
}

export function AdminEmptyState({ message }: { message: string }) {
  return (
    <AdminCard className="py-12 text-center">
      <p className="text-sm text-muted">{message}</p>
    </AdminCard>
  );
}

export function AdminLoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <AdminCard className="py-12 text-center">
      <p className="text-sm font-medium text-muted">{label}</p>
    </AdminCard>
  );
}

export function AdminToastBanner({
  toast,
  onDismiss,
}: {
  toast: { type: "success" | "error"; message: string } | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isError = toast.type === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-5 flex items-center justify-between gap-4 rounded-none border px-4 py-3 text-sm font-medium ${
        isError
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-green/30 bg-light-green text-ink"
      }`}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="cursor-pointer border-0 bg-transparent px-1 text-xs opacity-70 hover:opacity-100"
        aria-label="Dismiss message"
      >
        ✕
      </button>
    </div>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  maxWidth = "max-w-2xl",
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-none border border-ink/15 bg-white shadow-xl ${maxWidth}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-ink">{title}</h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            className="cursor-pointer rounded-none p-1.5 text-xs text-muted transition-colors hover:bg-cream hover:text-ink"
          >
            ✕
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      </div>
    </div>
  );
}

export function AdminConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Delete",
  loading = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AdminModal
      open={open}
      title={title}
      maxWidth="max-w-md"
      onClose={loading ? () => {} : onCancel}
    >
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-6 flex items-center justify-end gap-2">
        <AdminButton variant="secondary" disabled={loading} onClick={onCancel}>
          Cancel
        </AdminButton>
        <AdminButton
          variant="danger-solid"
          disabled={loading}
          onClick={onConfirm}
        >
          {loading ? "Deleting..." : confirmLabel}
        </AdminButton>
      </div>
    </AdminModal>
  );
}
