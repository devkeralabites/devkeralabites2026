"use client";

import Link from "next/link";
import { SnackImage } from "@/components/SnackImage";
import { ADMIN_NAV_GROUPS, type AdminSectionId } from "./types";

type AdminSidebarProps = {
  activeSection: AdminSectionId;
  brandName?: string | null;
  adminEmail: string;
  counts: Partial<Record<AdminSectionId, number>>;
  mobileOpen: boolean;
  onSelect: (id: AdminSectionId) => void;
  onCloseMobile: () => void;
  onLogout: () => void;
};

export function AdminSidebar({
  activeSection,
  brandName,
  counts,
  mobileOpen,
  onSelect,
  onCloseMobile,
  onLogout,
}: AdminSidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="flex h-[88px] shrink-0 items-center justify-center border-b border-white/10 px-5 text-center">
        <SnackImage
          image="/logo/Kerala%20Bites%20Friends%E2%80%99%20Food%20Logo.png"
          alt={brandName || "Kerala Bites"}
          className="h-auto w-20 object-contain"
          eager
        />
      </div>

      <nav
        className="flex-1 space-y-6 overflow-y-auto px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Admin sections"
      >
        {ADMIN_NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-footer-heading">
              {group.heading}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = activeSection === item.id;
                const count = counts[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.id);
                      onCloseMobile();
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-none px-3 py-2 text-left text-sm font-medium transition-colors ${
                      active
                        ? "bg-green text-white"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span>{item.label}</span>
                    {typeof count === "number" && (
                      <span
                        className={`rounded-none px-2 py-0.5 text-[11px] font-semibold ${
                          active
                            ? "bg-yellow text-ink"
                            : "bg-white/12 text-white/80"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-3">
        <Link
          href="/"
          className="block w-full rounded-none border border-white/20 px-3 py-2 text-center text-xs font-medium text-white/90 transition-colors hover:bg-white/10"
        >
          View Storefront ↗
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="block w-full cursor-pointer rounded-none border border-red-300/30 bg-red-500/15 px-3 py-2 text-center text-xs font-medium text-red-100 transition-colors hover:bg-red-600 hover:text-white"
        >
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-ink/15 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 max-w-[85vw]">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
