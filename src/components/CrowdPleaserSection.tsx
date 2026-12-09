import Link from "next/link";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

export function CrowdPleaserSection() {
  return (
    <section className="grid min-h-[650px] grid-cols-1 items-center justify-between gap-[60px] border-t-4 border-brand-green bg-light-green px-5 py-[75px] md:grid-cols-[40%_58%] md:px-[5%] md:py-20 lg:grid-cols-[42%_55%]">
      <div className="max-w-[510px] text-ink">
        <p className="mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          The crowd pleaser
        </p>
        <h2 className="font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink">
          Can’t pick one?
          <br />
          Don’t.
        </h2>
        <p className="my-[25px] max-w-[460px] text-base leading-[1.65] text-ink">
          Start with the original, try the heat of green kanthari, or go for
          sweet ripened banana chips.
        </p>
        <Link
          className="inline-flex min-h-14 items-center justify-center gap-[26px] bg-ink px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--color-warm-shadow)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--color-warm-shadow)]"
          href="/shop"
        >
          Explore the flavours{" "}
          <Icon name="arrow" className="brightness-0 invert" />
        </Link>
      </div>

      <div className="relative grid h-[420px] place-items-center overflow-hidden border-2 border-ink bg-[#f5d06c] shadow-[9px_9px_0_var(--ink)] md:h-[500px]">
        <SnackImage
          image="chilli-potato-stick"
          alt="Kerala Bites Chilli Potato Stick jar"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </div>
    </section>
  );
}
