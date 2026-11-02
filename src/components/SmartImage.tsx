"use client";

import { useState } from "react";
import { proxied } from "@/lib/format";

type Props = {
  src: string | null;
  alt: string;
  className?: string;
};

/**
 * Tries the CDN URL directly, then through our proxy (for hotlink-protected
 * CDNs), then shows a mannequin silhouette.
 */
export function SmartImage({ src, alt, className }: Props) {
  const [stage, setStage] = useState<0 | 1 | 2>(src ? 0 : 2);
  // Reset the fallback chain whenever the src prop changes (derived state).
  const [prevSrc, setPrevSrc] = useState(src);
  if (prevSrc !== src) {
    setPrevSrc(src);
    setStage(src ? 0 : 2);
  }

  if (stage === 2 || !src) {
    return (
      <div className={`flex items-center justify-center ${className ?? ""}`} aria-label="No photo yet">
        <svg viewBox="0 0 120 220" className="h-[70%] opacity-50" fill="url(#mq)">
          <defs>
            <linearGradient id="mq" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#8fd3ff" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="24" rx="16" ry="20" />
          <path d="M28 60 C 40 44, 80 44, 92 60 L 100 130 C 95 150, 25 150, 20 130 Z" />
          <rect x="54" y="150" width="12" height="40" />
          <rect x="30" y="190" width="60" height="8" rx="2" />
        </svg>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={stage === 0 ? src : proxied(src)}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setStage((s) => (s === 0 ? 1 : 2))}
    />
  );
}
