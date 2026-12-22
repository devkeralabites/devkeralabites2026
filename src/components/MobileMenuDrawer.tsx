"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";
import { openTrackOrderModal } from "./TrackOrderModal";

type MobileMenuDrawerProps = {
  open: boolean;
  brand?: SiteContentItem;
  onClose: () => void;
};

const MOBILE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop all" },
  { href: "/story", label: "Our story" },
  { href: "/account", label: "My account" },
  { href: "/contact", label: "Contact" },
  { href: "/cart", label: "Your bag" },
];

export function MobileMenuDrawer({
  open,
  brand,
  onClose,
}: MobileMenuDrawerProps) {
  const { user, openAuthModal } = useAuth();
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-50 bg-[#0d2321]/58 backdrop-blur-[3px]"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`fixed bottom-0 left-0 top-0 z-51 flex w-[min(470px,100vw)] flex-col overflow-y-auto bg-paper p-[30px] shadow-[-12px_0_40px_rgba(0,0,0,0.15)] transition-transform duration-320 ease-out ${
          open ? "translate-x-0" : "-translate-x-[105%]"
        }`}
      >
        <div className="flex items-start justify-between border-b border-[rgba(21,59,39,0.22)] pb-6">
          <SnackImage
            image="/logo/logo.webp"
            alt={brand?.title || "Brand logo"}
            className="h-16 w-auto object-contain"
          />
          <button
            type="button"
            className="border-0 bg-transparent p-2 text-ink"
            onClick={onClose}
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
        </div>

        <nav className="flex flex-col">
          {MOBILE_LINKS.map((link) =>
            link.href === "/account" && !user ? (
              <button
                key={link.href}
                type="button"
                onClick={() => {
                  onClose();
                  openAuthModal();
                }}
                className="border-0 border-b border-[rgba(21,59,39,0.22)] bg-transparent py-[16px] text-left font-display text-[36px] font-extrabold uppercase leading-none text-ink transition-opacity duration-200 hover:opacity-65"
              >
                Sign in / Register
              </button>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className="border-b border-[rgba(21,59,39,0.22)] py-[16px] font-display text-[36px] font-extrabold uppercase leading-none text-ink transition-opacity duration-200 hover:opacity-65"
              >
                {link.label}
              </Link>
            ),
          )}
          <button
            type="button"
            onClick={() => {
              onClose();
              openTrackOrderModal();
            }}
            className="border-0 border-b border-[rgba(21,59,39,0.22)] bg-transparent py-[16px] text-left font-display text-[36px] font-extrabold uppercase leading-none text-ink transition-opacity duration-200 hover:opacity-65"
          >
            Track order
          </button>
        </nav>
      </aside>
    </>
  );
}
