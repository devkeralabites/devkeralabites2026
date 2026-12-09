"use client";

import { useState } from "react";

type SnackImageProps = {
  image: string;
  alt: string;
  className?: string;
  eager?: boolean;
};

/** Renders a product or brand WebP asset from /public/images/ with graceful fallback. */
export function SnackImage({
  image,
  alt,
  className = "",
  eager = false,
}: SnackImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="grid h-full w-full place-items-center bg-paper p-2 text-center text-sm text-[#163f3c]">
        {alt}
      </span>
    );
  }

  return (
    <img
      src={`/images/${image}.webp`}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

