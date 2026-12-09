"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Order or Product Question");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
                    className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none focus:border-green"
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
                    className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none focus:border-green"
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
                    placeholder="+91 98765 43210"
                    className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none focus:border-green"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-1.5 block text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
                  >
                    Topic *
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="min-h-12 w-full border border-ink bg-cream px-3 text-sm text-ink outline-none focus:border-green"
                  >
                    <option value="Order or Product Question">
                      Order or Product Question
                    </option>
                    <option value="Wedding / Party Bulk Pack">
                      Wedding / Party Bulk Pack
                    </option>
                    <option value="Retail / Wholesale Inquiry">
                      Retail / Wholesale Inquiry
                    </option>
                    <option value="Payment or Delivery Help">
                      Payment or Delivery Help
                    </option>
                  </select>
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
                  placeholder="Tell us how we can help..."
                  className="w-full border border-ink bg-cream p-3 text-sm text-ink outline-none focus:border-green"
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

