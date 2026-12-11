"use client";

import { useState, type FormEvent } from "react";
import type { AuthUser } from "@/context/AuthContext";
import { Icon } from "./Icon";

type AuthView = "login" | "register" | "forgot" | "reset";

type AuthFormPanelProps = {
  role: "customer" | "admin";
  onSuccess: (user: AuthUser) => void;
};

const INPUT_CLASS =
  "min-h-12 w-full border border-ink bg-cream px-3.5 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green";

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        required
        minLength={6}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${INPUT_CLASS} pr-11`}
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border-0 bg-transparent text-muted transition-colors hover:text-ink"
      >
        {show ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-[18px] w-[18px]"
          >
            <path
              d="M3 3L21 21M10.6 10.6A2 2 0 0 0 13.4 13.4M9.9 5.1A10.4 10.4 0 0 1 12 4.9C16.5 4.9 20.1 7.9 21.5 12C20.9 13.8 19.8 15.4 18.4 16.6M14.1 18.8A10.5 10.5 0 0 1 12 19.1C7.5 19.1 3.9 16.1 2.5 12C3.3 9.7 4.9 7.8 6.9 6.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-[18px] w-[18px]"
          >
            <path
              d="M2.5 12C3.9 7.9 7.5 4.9 12 4.9C16.5 4.9 20.1 7.9 21.5 12C20.1 16.1 16.5 19.1 12 19.1C7.5 19.1 3.9 16.1 2.5 12Z"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="12"
              cy="12"
              r="3"
              stroke="currentColor"
              strokeWidth="1.9"
            />
          </svg>
        )}
      </button>
    </div>
  );
}

/**
 * Shared authentication panel for both customer (/account) and admin (/admin).
 * Supports login, customer signup, and Brevo OTP password reset.
 */
export function AuthFormPanel({ role, onSuccess }: AuthFormPanelProps) {
  const isAdmin = role === "admin";
  const [view, setView] = useState<AuthView>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const switchView = (next: AuthView) => {
    setView(next);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      if (view === "login") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, role }),
        });
        const data = (await res.json()) as { user?: AuthUser; error?: string };
        if (!res.ok || !data.user) {
          setError(data.error || "Unable to sign in.");
        } else {
          onSuccess(data.user);
        }
        return;
      }

      if (view === "register" && !isAdmin) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const data = (await res.json()) as { user?: AuthUser; error?: string };
        if (!res.ok || !data.user) {
          setError(data.error || "Unable to create account.");
        } else {
          onSuccess(data.user);
        }
        return;
      }

      if (view === "forgot") {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, role }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          setError(data.error || "Could not send OTP.");
        } else {
          setNotice(
            data.message || "A 6-digit OTP has been sent to your registered email.",
          );
          setView("reset");
        }
        return;
      }

      if (view === "reset") {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, newPassword, role }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          message?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          setError(data.error || "Could not reset password.");
        } else {
          setOtp("");
          setNewPassword("");
          setPassword("");
          setView("login");
          setNotice(
            data.message || "Password reset successful. Sign in with your new password.",
          );
        }
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-lg border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_var(--ink)] md:p-8">
      <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
        {isAdmin ? "Kerala Bites · Admin Portal" : "Kerala Bites · Customer Account"}
      </p>
      <h1 className="font-display text-4xl font-black uppercase leading-none text-ink md:text-5xl">
        {view === "login" && (isAdmin ? "Admin Sign In" : "Welcome Back")}
        {view === "register" && "Create Account"}
        {view === "forgot" && "Forgot Password"}
        {view === "reset" && "Verify OTP"}
      </h1>

      {!isAdmin && (view === "login" || view === "register") && (
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => switchView("login")}
            className={`min-h-11 border border-ink text-xs font-extrabold uppercase tracking-[0.08em] transition-all ${
              view === "login"
                ? "bg-green text-white shadow-[3px_3px_0_var(--ink)]"
                : "bg-cream text-ink hover:bg-yellow"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => switchView("register")}
            className={`min-h-11 border border-ink text-xs font-extrabold uppercase tracking-[0.08em] transition-all ${
              view === "register"
                ? "bg-green text-white shadow-[3px_3px_0_var(--ink)]"
                : "bg-cream text-ink hover:bg-yellow"
            }`}
          >
            Create account
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mt-5 border-2 border-green bg-light-green p-3.5 text-xs font-bold text-ink"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 border-2 border-[#9a1b1b] bg-[#fff0f0] p-3.5 text-xs font-bold text-[#9a1b1b]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {view === "register" && !isAdmin && (
          <div>
            <label
              htmlFor="auth-name"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
            >
              Full name *
            </label>
            <input
              id="auth-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className={INPUT_CLASS}
            />
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
          >
            Registered email *
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className={INPUT_CLASS}
          />
        </div>

        {view === "register" && !isAdmin && (
          <div>
            <label
              htmlFor="auth-phone"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
            >
              Phone number (optional)
            </label>
            <input
              id="auth-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone number"
              className={INPUT_CLASS}
            />
          </div>
        )}

        {(view === "login" || view === "register") && (
          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
            >
              Password *
            </label>
            <PasswordInput
              id="auth-password"
              value={password}
              onChange={setPassword}
              placeholder="Enter your password"
            />
          </div>
        )}

        {view === "reset" && (
          <>
            <div>
              <label
                htmlFor="auth-otp"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
              >
                6-digit OTP *
              </label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit OTP from email"
                className={`${INPUT_CLASS} tracking-[0.25em] font-bold`}
              />
            </div>
            <div>
              <label
                htmlFor="auth-new-password"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
              >
                New password *
              </label>
              <PasswordInput
                id="auth-new-password"
                value={newPassword}
                onChange={setNewPassword}
                placeholder="Enter new password (min 6 characters)"
              />
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-14 w-full items-center justify-center gap-3 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)] disabled:opacity-60"
        >
          {loading
            ? "Please wait..."
            : view === "login"
              ? isAdmin
                ? "Sign in to admin"
                : "Sign in"
              : view === "register"
                ? "Create account"
                : view === "forgot"
                  ? "Send OTP to email"
                  : "Verify OTP & reset password"}
          <Icon name="arrow" className="brightness-0 invert" />
        </button>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-4 border-t border-[rgba(21,59,39,0.18)] pt-4 text-center text-xs font-bold">
        {view === "login" ? (
          <button
            type="button"
            onClick={() => switchView("forgot")}
            className="text-green underline underline-offset-4 hover:text-ink"
          >
            Forgot password? Send OTP
          </button>
        ) : (
          <button
            type="button"
            onClick={() => switchView("login")}
            className="text-green underline underline-offset-4 hover:text-ink"
          >
            ← Back to sign in
          </button>
        )}

        {view === "reset" && (
          <button
            type="button"
            onClick={() => switchView("forgot")}
            className="text-muted underline underline-offset-4 hover:text-ink"
          >
            Resend OTP
          </button>
        )}
      </div>
    </section>
  );
}

