"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthFormPanel } from "./AuthFormPanel";
import { Icon } from "./Icon";

/**
 * Centered popup modal for customer Sign In, Create Account, and Forgot Password (OTP).
 * Reuses AuthFormPanel so there is zero duplicated auth form code.
 */
export function AuthModal() {
  const { authModalOpen, closeAuthModal, setUser } = useAuth();

  useEffect(() => {
    if (!authModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAuthModal();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or create account"
    >
      <div
        className="fixed inset-0 bg-[#0d2321]/60 backdrop-blur-[3px]"
        onClick={closeAuthModal}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[94vh] w-full max-w-[420px] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close sign in popup"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center border border-ink bg-cream text-ink transition-colors hover:bg-yellow"
        >
          <Icon name="close" size={16} />
        </button>

        <AuthFormPanel
          role="customer"
          onSuccess={(u) => {
            setUser(u);
            closeAuthModal();
          }}
        />
      </div>
    </div>
  );
}

