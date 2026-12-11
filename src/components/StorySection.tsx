import Link from "next/link";
import type { SiteContentItem } from "@/lib/db";
import { Icon } from "./Icon";
import { SnackImage } from "./SnackImage";

type StorySectionProps = {
  content?: SiteContentItem;
  principles: SiteContentItem[];
};

export function StorySection({ content, principles }: StorySectionProps) {
  if (!content) return null;

  return (
    <section
      id="story"
      className="grid grid-cols-1 items-center justify-between gap-[55px] bg-teal px-5 py-[75px] text-white md:grid-cols-2 md:px-[5%] md:py-[130px] lg:grid-cols-[46%_46%]"
    >
      <div className="relative grid min-h-[360px] place-items-center md:min-h-[450px] lg:min-h-[570px]">
        {content.image && (
          <div className="relative h-[min(88vw,390px)] w-[min(88vw,390px)] overflow-hidden md:h-[min(39vw,500px)] md:w-[min(39vw,500px)]">
            <SnackImage
              image={content.image}
              alt={content.title || "Story image"}
              className="h-full w-full object-contain"
            />
          </div>
        )}
        <div className="absolute bottom-[4%] left-0 hidden -rotate-7 font-sans text-base font-bold italic leading-[1.2] text-note-lime md:block">
          Born from a<br />
          serious snack
          <br />
          obsession →
        </div>
      </div>

      <div className="max-w-[610px]">
        {content.subtitle && (
          <p className="mb-[18px] text-[11px] font-extrabold uppercase tracking-[0.18em] text-yellow">
            {content.subtitle}
          </p>
        )}
        {content.title && (
          <h2 className="font-display text-[clamp(52px,6vw,84px)] font-black uppercase leading-[0.91] tracking-[-0.045em] text-white">
            {content.title}
          </h2>
        )}
        {content.body && (
          <p className="my-[30px] max-w-[565px] text-sm leading-[1.75] text-white/78 md:text-base">
            {content.body}
          </p>
        )}

        {principles.length > 0 && (
          <div id="why" className="mb-[35px] border-t border-white/25">
            {principles.map((item) => (
              <div
                key={item.contentKey}
                className="flex gap-7 border-b border-white/25 py-[17px] text-xs font-bold uppercase tracking-[0.1em]"
              >
                <strong className="text-yellow">{item.subtitle}</strong>
                <span>{item.title}</span>
              </div>
            ))}
          </div>
        )}

        {content.ctaLabel && content.ctaHref && (
          <Link
            className="group inline-flex min-h-[53px] items-center gap-[30px] border border-white bg-transparent px-[22px] font-sans text-[11px] font-extrabold uppercase tracking-[0.08em] text-white transition-colors duration-200 hover:bg-white hover:text-ink"
            href={content.ctaHref}
          >
            {content.ctaLabel}{" "}
            <Icon
              name="arrow"
              className="brightness-0 invert group-hover:brightness-100 group-hover:invert-0"
            />
          </Link>
        )}
      </div>
    </section>
  );
}
