import Link from "next/link";
import { Icon } from "@/components/Icon";

export default function NotFound() {
  return (
    <main className="bg-cream px-5 py-20 text-center md:px-[5%]">
      <div className="mx-auto max-w-xl border-2 border-ink bg-paper p-8 shadow-[7px_7px_0_var(--ink)] md:p-12">
        <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          404 · Empty shelf
        </p>
        <h1 className="font-display text-[clamp(48px,8vw,80px)] font-black uppercase leading-[0.91] text-ink">
          Snack not found.
        </h1>
        <p className="mt-4 text-sm text-muted">
          Looks like someone finished this jar already. Head back to the shelf
          to pick another crunch.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-13 items-center gap-3 bg-green px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)]"
          >
            Back home
            <Icon name="arrow" className="brightness-0 invert" />
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-13 items-center border border-ink bg-transparent px-6 text-xs font-extrabold uppercase tracking-[0.08em] text-ink hover:bg-cream"
          >
            Shop all snacks
          </Link>
        </div>
      </div>
    </main>
  );
}

