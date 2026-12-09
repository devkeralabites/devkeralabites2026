import Link from "next/link";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

const PRINCIPLES = [
  { number: "01", label: "Traditional recipes" },
  { number: "02", label: "No weird stuff" },
  { number: "03", label: "Maximum crunch" },
];

export function StorySection() {
  return (
    <section
      id="story"
      className="grid grid-cols-1 items-center justify-between gap-[55px] bg-teal px-5 py-[75px] text-white md:grid-cols-2 md:px-[5%] md:py-[130px] lg:grid-cols-[46%_46%]"
    >
      <div className="relative grid min-h-[360px] place-items-center md:min-h-[450px] lg:min-h-[570px]">
        <div className="relative h-[min(88vw,390px)] w-[min(88vw,390px)] overflow-hidden md:h-[min(39vw,500px)] md:w-[min(39vw,500px)]">
          <SnackImage
            image="banana-story"
            alt="Bowl of golden banana chips"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="absolute bottom-[4%] left-0 hidden -rotate-7 font-sans text-base font-bold italic leading-[1.2] text-note-lime md:block">
          Born from a<br />
          serious snack
          <br />
          obsession →
        </div>
      </div>

      <div className="max-w-[610px]">
        <p className="mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-yellow">
          A better kind of crunch
        </p>
        <h2 className="font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-white">
          We take snacks seriously. Ourselves? Not so much.
        </h2>
        <p className="my-[30px] max-w-[565px] text-sm leading-[1.75] text-white/78 md:text-base">
          Kerala Bites brings familiar Kerala recipes to the snack shelf. Find
          traditional banana chips, fiery green kanthari, and sweet favourites
          like maduraseva and pepper peanut candy.
        </p>

        <div id="why" className="mb-[35px] border-t border-white/25">
          {PRINCIPLES.map((item) => (
            <div
              key={item.number}
              className="flex gap-7 border-b border-white/25 py-[17px] text-xs font-bold uppercase tracking-[0.1em]"
            >
              <strong className="text-yellow">{item.number}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <Link
          className="group inline-flex min-h-[53px] items-center gap-[30px] border border-white bg-transparent px-[22px] font-sans text-[11px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors duration-200 hover:bg-white hover:text-ink"
          href="/story"
        >
          Read our story{" "}
          <Icon
            name="arrow"
            className="brightness-0 invert group-hover:brightness-100 group-hover:invert-0"
          />
        </Link>
      </div>
    </section>
  );
}
