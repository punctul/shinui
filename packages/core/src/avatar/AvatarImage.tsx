"use client";

import { useEffect, useRef, useState } from "react";

export interface AvatarImageProps {
  src: string;
  alt?: string;
  className?: string | undefined;
  /** Called once when the image finishes loading. */
  onLoad?: (() => void) | undefined;
  /** Called once when the image fails to load. */
  onError?: (() => void) | undefined;
}

/**
 * Shared client image-status tracker used by `<AvatarImage>` and `<AvatarMedia>`.
 */
export function useAvatarImageStatus(src?: string) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">("loading");
  const prevSrcRef = useRef(src);
  if (src !== prevSrcRef.current) {
    prevSrcRef.current = src;
    if (status !== "loading") {
      setStatus("loading");
    }
  }
  return { status, setStatus };
}

/**
 * Client image island for `<Avatar>`. Fades in smoothly once loaded and hides
 * itself when loading fails so the server-rendered fallback stays crisp.
 */
export function AvatarImage({ src, alt = "", className, onLoad, onError }: AvatarImageProps) {
  const { status, setStatus } = useAvatarImageStatus(src);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (src && img?.complete && img.naturalWidth > 0) {
      setStatus("loaded");
    }
  }, [src, setStatus]);

  if (status === "error") return null;

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      data-loaded={status === "loaded" ? "true" : "false"}
      className={className}
      onLoad={() => {
        setStatus("loaded");
        onLoad?.();
      }}
      onError={() => {
        setStatus("error");
        onError?.();
      }}
    />
  );
}
