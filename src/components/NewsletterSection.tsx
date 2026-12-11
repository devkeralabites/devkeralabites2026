"use client";

import { useState, type FormEvent } from "react";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";

export function NewsletterSection({
  content,
}: {
  content?: SiteContentItem;
}) {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || submitting) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setErrorMessage(data.error || "Could not subscribe right now.");
      } else {
        setStatusMessage(
          data.message || "Welcome to the Kerala Bites snack pack!",
        );
      }
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="grid grid-cols-1 items-end gap-[35px] bg-yellow px-5 py-[75px] md:grid-cols-2 md:gap-[8%] md:px-[5%]">
      <div>
        {content?.subtitle && (
          <p className="mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
            {content.subtitle}
          </p>
        )}
        {content?.title && (
          <h2 className="font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
            {content.title}
          </h2>
        )}
        {content?.body && (
          <p className="mt-[18px] text-sm text-ink">{content.body}</p>
        )}
      </div>

      {statusMessage ? (
        <div
          role="status"
          className="border-2 border-ink bg-paper p-5 font-bold text-ink shadow-[4px_4px_0_var(--ink)]"
        >
          {statusMessage}
        </div>
      ) : (
        <div>
          <form
            onSubmit={handleSubmit}
            className="flex border-b-2 border-ink"
          >
            <label className="sr-only" htmlFor="newsletter-email">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Your email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={submitting}
              className="flex-1 border-0 bg-transparent px-1 py-[18px] text-[15px] text-ink outline-none placeholder:text-[#163f3c]/65"
            />
            <button
              type="submit"
              aria-label="Join newsletter"
              disabled={submitting}
              className="border-0 bg-transparent p-[15px] text-ink transition-transform duration-200 hover:translate-x-1 disabled:opacity-50"
            >
              <Icon name="arrow" />
            </button>
          </form>
          {errorMessage && (
            <p className="mt-2 text-xs font-bold text-[#9a1b1b]">
              {errorMessage}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
