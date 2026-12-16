import type { SiteContentItem } from "@/lib/db";

export function AnnouncementBar({ content }: { content?: SiteContentItem }) {
  if (!content?.title) return null;

  return (
    <div className="flex min-h-[35px] items-center justify-center gap-0 bg-green px-[5%] py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white md:gap-3">
      <span>{content.title}</span>
      {content.subtitle && (
        <>
          <span className="hidden text-white/50 md:inline" aria-hidden="true">
            |
          </span>
          <span className="hidden md:inline">{content.subtitle}</span>
        </>
      )}
    </div>
  );
}
