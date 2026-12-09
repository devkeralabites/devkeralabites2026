import Link from "next/link";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

export function HeroSection() {
  return (
    <section className="grid min-h-0 grid-cols-1 border-b border-[rgba(21,59,39,0.22)] bg-cream md:min-h-[680px] md:grid-cols-2 lg:grid-cols-[49%_51%]">
      <div className="relative z-2 flex flex-col items-start px-[22px] pt-16 pb-[58px] md:px-[5vw] md:pt-24 md:pb-[72px] lg:px-[7vw]">
        <p className="mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-green">
          The Friends’ Food Company
        </p>
        <h1 className="max-w-[680px] font-display text-[clamp(58px,17vw,86px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-ink md:text-[clamp(70px,7.3vw,112px)]">
          Pure crunch, <em className="italic text-green">the Kerala way.</em>
        </h1>
        <p className="my-6 max-w-[550px] text-[15px] leading-[1.65] text-ink md:my-[30px] md:text-[17px]">
          From golden banana chips to traditional maduraseva, discover Kerala
          favourites made for passing around—or keeping all to yourself.
        </p>
        <Link
          className="inline-flex min-h-14 items-center justify-center gap-[26px] bg-green px-6 font-sans text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-[5px_5px_0_var(--ink)] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--ink)]"
          href="/shop"
        >
          Shop all snacks{" "}
          <Icon name="arrow" className="brightness-0 invert" />
        </Link>
      </div>

      <div className="relative order-first min-h-[420px] overflow-hidden bg-light-green sm:min-h-[480px] md:order-none md:min-h-0">
        <SnackImage
          image="banana-hero"
          alt="Kerala Bites Traditional Style Banana Chips beside a bowl of golden chips"
          className="absolute inset-0 h-full w-full object-cover object-[center_56%]"
          eager
        />
        <div className="absolute right-[8%] top-[8%] z-3 grid h-[90px] w-[90px] rotate-9 place-content-center rounded-full bg-teal text-center font-display text-[25px] font-black uppercase leading-[0.65] text-white shadow-[4px_4px_0_var(--ink)] md:h-[112px] md:w-[112px] md:text-[31px]">
          Made
          <br />
          <small className="text-[12px] leading-[0.85] tracking-[0.04em] md:text-[14px]">
            in Kerala
          </small>
        </div>
      </div>
    </section>
  );
}
