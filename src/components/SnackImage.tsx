"use client";

import { useEffect, useRef, useState } from "react";

type SnackImageProps = {
  image: string;
  alt: string;
  className?: string;
  eager?: boolean;
};

function resolveImageUrl(image: string): string | null {
  const trimmed = image?.trim() || "";
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }
  return null;
}

function NoImagePoster({
  alt,
  className = "",
}: {
  alt: string;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[#ece7db] p-4 text-center text-[#163f3c] select-none ${className}`}
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0 opacity-55"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
        <line x1="2" y1="2" x2="22" y2="22" />
      </svg>
      <span className="border border-[#163f3c]/35 bg-[#f7f3e9] px-2.5 py-0.5 font-display text-xs font-extrabold uppercase tracking-[0.14em] text-[#163f3c]">
        No Image
      </span>
      <span className="line-clamp-2 max-w-[180px] text-[10px] font-semibold uppercase tracking-[0.06em] text-[#163f3c]/65">
        {alt}
      </span>
    </div>
  );
}

/**
 * Renders a remote/public image URL (e.g. Cloudinary URL or /logo/...) and
 * displays a clean "No Image" dummy poster when no image URL is available.
 */
export function SnackImage({
  image,
  alt,
  className = "",
  eager = false,
}: SnackImageProps) {
  const src = resolveImageUrl(image);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const failed = Boolean(src) && failedSrc === src;

  useEffect(() => {
    const img = imgRef.current;
    if (src && img && img.complete && img.naturalWidth === 0) {
      const id = window.setTimeout(() => setFailedSrc(src), 0);
      return () => window.clearTimeout(id);
    }
  }, [src]);

  if (!src || failed) {
    return <NoImagePoster alt={alt} className={className} />;
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
