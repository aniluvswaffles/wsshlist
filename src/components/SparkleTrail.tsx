"use client";

import { useEffect } from "react";

const COLORS = ["#ff4fb8", "#8fd3ff", "#c6ff5c", "#fff2b8", "#ffffff"];

/** The mandatory 1999 glitter cursor trail. */
export function SparkleTrail() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = 0;
    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - last < 40) return;
      last = now;
      const s = document.createElement("span");
      s.className = "sparkle";
      s.style.left = `${e.clientX + (Math.random() * 12 - 6)}px`;
      s.style.top = `${e.clientY + (Math.random() * 12 - 6)}px`;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      s.innerHTML = `<svg viewBox="0 0 10 10" width="10" height="10"><path d="M5 0 L6 4 L10 5 L6 6 L5 10 L4 6 L0 5 L4 4 Z" fill="${color}"/></svg>`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 750);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return null;
}
