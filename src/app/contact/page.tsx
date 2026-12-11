"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";

const TOPIC_OPTIONS = [
  "Order or Product Question",
  "Wedding / Party Bulk Pack",
  "Retail / Wholesale Inquiry",
  "Payment or Delivery Help",
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState(TOPIC_OPTIONS[0]);
  const [topicOpen, setTopicOpen] = useState(false);
  const topicRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!topicOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (topicRef.current && !topicRef.current.contains(event.target as Node)) {
        setTopicOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTopicOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [topicOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not send message.");
      } else {
        setSuccess(data.message || "Message received!");
        setMessage("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-cream px-5 py-12 md:px-[5%] md:py-16">
      <div className="mb-10 border-b border-[rgba(21,59,39,0.22)] pb-6">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          Say hey · Kollam, Kerala
        </p>
        <h1 className="font-display text-[clamp(48px,8vw,86px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
          Contact &amp; bulk orders.
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_400px]">
        <section className="border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_var(--ink)] md:p-8">
          <h2 className="mb-6 font-display text-3xl font-black uppercase text-ink">
            Drop us a line
          </h2>

          {success ? (
            <div
              role="status"
              className="border-2 border-green bg-light-green p-6 font-bold text-ink"
            >
              {success}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                  >
                    Your name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                  >
                    Phone (optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                  />
                </div>
                <div ref={topicRef} className="relative">
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                  >
                    Topic *
                  </label>
                  <button
                    id="contact-subject"
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={topicOpen}
                    onClick={() => setTopicOpen((prev) => !prev)}
                    className={`flex min-h-12 w-full items-center justify-between gap-3 border border-ink bg-cream px-3 text-left text-sm text-ink outline-none transition-all duration-200 hover:bg-yellow/35 focus:border-green ${
                      topicOpen ? "border-green shadow-[3px_3px_0_var(--ink)]" : ""
                    }`}
                  >
                    <span className="truncate">{subject}</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="none"
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        topicOpen ? "rotate-180" : ""
                      }`}
                    >
                      <path
                        d="M5 7.5L10 12.5L15 7.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="square"
                      />
                    </svg>
                  </button>

                  {topicOpen && (
                    <ul
                      role="listbox"
                      aria-labelledby="contact-subject"
                      className="absolute left-0 top-[calc(100%+6px)] z-20 w-full border border-ink bg-paper py-1 shadow-[4px_4px_0_var(--ink)]"
                    >
                      {TOPIC_OPTIONS.map((option) => {
                        const selected = subject === option;
                        return (
                          <li
                            key={option}
                            role="option"
                            aria-selected={selected}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSubject(option);
                                setTopicOpen(false);
                              }}
                              className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm font-semibold transition-colors duration-150 ${
                                selected
                                  ? "bg-green text-white"
                                  : "text-ink hover:bg-yellow"
                              }`}
                            >
                              <span>{option}</span>
                              {selected && (
                                <svg
                                  aria-hidden="true"
                                  viewBox="0 0 20 20"
                                  fill="none"
                                  className="h-3.5 w-3.5 shrink-0"
                                >
                                  <path
                                    d="M4.5 10.5L8.2 14.2L15.5 6.8"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="square"
                                  />
                                </svg>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter your message"
                  className="w-full border border-ink bg-cream p-3 text-sm text-ink outline-none placeholder:text-xs placeholder:text-muted/70 focus:border-green"
                />
              </div>

              {error && (
                <p className="text-xs font-bold text-[#9a1b1b]">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-14 items-center gap-4 bg-green px-7 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] disabled:opacity-50"
              >
                {submitting ? "Sending..." : "Send message"}
                <Icon name="arrow" className="brightness-0 invert" />
              </button>
            </form>
          )}
        </section>

        <aside className="space-y-6">
          <div className="border-2 border-ink bg-yellow p-6 shadow-[6px_6px_0_var(--ink)]">
            <h2 className="font-display text-3xl font-black uppercase text-ink">
              Kitchen &amp; Dispatch
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              Kerala Bites — The Friends’ Food Company
              <br />
              Chathannoor, Kollam, Kerala 691572, India
            </p>
            <div className="mt-5 border-t border-ink/25 pt-4 text-sm">
              <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-green">
                Call / WhatsApp
              </span>
              <a
                href="tel:+919995799177"
                className="mt-1 inline-block font-display text-2xl font-black text-ink underline"
              >
                +91 99957 99177
              </a>
              <p className="mt-1 text-xs text-ink/80">
                Mon–Sat, 9:00 AM – 6:30 PM IST
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

