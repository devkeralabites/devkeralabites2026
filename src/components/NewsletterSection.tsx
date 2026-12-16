"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";

export function NewsletterSection({
  content,
}: {
  content?: SiteContentItem;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fullTitle = content?.title ?? "";

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!fullTitle) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      const id = window.setTimeout(() => setTypedCount(fullTitle.length), 0);
      return () => window.clearTimeout(id);
    }

    if (!inView) {
      const id = window.setTimeout(() => setTypedCount(0), 0);
      return () => window.clearTimeout(id);
    }

    let current = 0;
    const resetId = window.setTimeout(() => setTypedCount(0), 0);
    const timer = window.setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= fullTitle.length) {
        window.clearInterval(timer);
      }
    }, 65);

    return () => {
      window.clearTimeout(resetId);
      window.clearInterval(timer);
    };
  }, [inView, fullTitle]);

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
    <section
      ref={sectionRef}
      data-no-reveal="true"
      className="grid grid-cols-1 items-end gap-[35px] overflow-x-hidden bg-yellow px-5 py-[75px] md:grid-cols-2 md:gap-[8%] md:px-[5%]"
    >
      <div>
        {content?.subtitle && (
          <p
            style={{ transitionDelay: inView ? "0ms" : "0ms" }}
            className={`mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-green transition-all duration-600 ease-out ${
              inView
                ? "translate-x-0 opacity-100"
                : "-translate-x-4 opacity-0"
            }`}
          >
            {content.subtitle}
          </p>
        )}
        {fullTitle && (
          <h2
            aria-label={fullTitle}
            className="relative font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink"
          >
            <span className="invisible select-none" aria-hidden="true">
              {fullTitle}
            </span>
            <span className="absolute inset-0" aria-hidden="true">
              {fullTitle.slice(0, typedCount)}
              <span className="ml-1 inline-block h-[0.82em] w-[4px] animate-pulse bg-ink align-baseline" />
            </span>
          </h2>
        )}
        {content?.body && (
          <p
            style={{ transitionDelay: inView ? "320ms" : "0ms" }}
            className={`mt-[18px] text-sm text-ink transition-all duration-700 ease-out ${
              inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            {content.body}
          </p>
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
        <div
          style={{ transitionDelay: inView ? "460ms" : "0ms" }}
          className={`transition-all duration-700 ease-out ${
            inView
              ? "translate-x-0 opacity-100"
              : "translate-x-8 opacity-0"
          }`}
        >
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
