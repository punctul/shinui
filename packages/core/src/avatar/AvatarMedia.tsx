"use client";

import type { ReactNode } from "react";
import { AvatarImage, useAvatarImageStatus } from "./AvatarImage";

export interface AvatarMediaProps {
  src?: string | undefined;
  alt?: string | undefined;
  fallback?: ReactNode | undefined;
  className?: string | undefined;
}

/**
 * Client image island for Avatar. Keeps the fallback in the server-rendered
 * markup, hides it while the image is loading/visible, and reveals it
 * (including to assistive technology) when the image fails.
 */
export function AvatarMedia({ src, alt = "", fallback, className }: AvatarMediaProps) {
  const { status, setStatus } = useAvatarImageStatus(src);
  const failed = status === "error";

  return (
    <>
      <span className="shin-avatar-fallback" aria-hidden={src && !failed ? "true" : undefined}>
        {fallback}
      </span>
      {src && (
        <AvatarImage
          src={src}
          alt={alt}
          className={className}
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
    </>
  );
}
