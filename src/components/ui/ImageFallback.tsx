import { useState } from "react";
import { clsx } from "clsx";

interface ImageFallbackProps {
  src: string;
  alt: string;
  className?: string;
  placeholderClassName?: string;
}

export function ImageFallback({
  src,
  alt,
  className = "",
  placeholderClassName = "",
}: ImageFallbackProps) {
  const [broken, setBroken] = useState(!src);

  return (
    <span
      className={clsx("inline-block relative overflow-hidden", className)}
      aria-label={alt || undefined}
    >
      {!broken && (
        <img
          src={src}
          alt={alt}
          className="block w-full h-full object-cover"
          onError={() => setBroken(true)}
          loading="lazy"
          decoding="async"
        />
      )}
      {broken && (
        <span className={clsx("flex flex-col items-center justify-center", placeholderClassName)} aria-hidden="true">
          <svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg" className="w-10 h-12 mb-2 opacity-40">
            <rect width="200" height="280" fill="#e7e1d4" rx="16" />
            <path
              d="M90 36h20v66l-6 62h-8l-6-62zM80 172h40v44h-40z"
              fill="#d4a856"
            />
            <circle cx="100" cy="72" r="16" fill="#b89b5d" />
          </svg>
          <span className="font-mono text-[var(--text-mono-small)] text-ash-600">Image unavailable</span>
        </span>
      )}
    </span>
  );
}
