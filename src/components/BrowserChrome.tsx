"use client";

import type { ReactNode } from "react";

const AOL_BUTTONS = ["Read", "Write", "Mail Center", "Favorites", "Shopping", "People", "Quotes", "Perks"];

/** The whole app lives inside a fake 1999 browser window. */
export function BrowserChrome({ children, status }: { children: ReactNode; status: string }) {
  return (
    <div className="bevel-out mx-auto my-3 w-[min(1400px,calc(100vw-16px))] flex-1 flex flex-col">
      <div className="win-titlebar flex items-center gap-2 px-2 py-1 select-none">
        <span className="inline-block h-4 w-4 bg-[conic-gradient(from_45deg,#ffd1ec,#8fd3ff,#c6ff5c,#ffd1ec)] [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]" />
        <span className="font-bold text-[18px] tracking-wide">
          Window Shop™ — Microsoft Internet Explorer provided by America Online
        </span>
        <span className="ml-auto flex gap-[2px]">
          <button className="bevel-out win-btn" aria-label="Minimize">
            _
          </button>
          <button className="bevel-out win-btn" aria-label="Maximize">
            ▫
          </button>
          <button className="bevel-out win-btn font-bold" aria-label="Close">
            ×
          </button>
        </span>
      </div>

      <div className="flex items-center gap-1 border-b border-[var(--win-dark)] bg-[var(--win-gray)] px-2 py-[2px] text-black text-[18px] select-none">
        {["File", "Edit", "View", "Favorites", "Tools", "Help"].map((m) => (
          <span key={m} className="px-2 hover:bg-[var(--win-blue)] hover:text-white">
            <u>{m[0]}</u>
            {m.slice(1)}
          </span>
        ))}
      </div>

      <div className="hidden md:flex items-stretch gap-1 border-b border-[var(--win-dark)] bg-[var(--win-gray)] px-2 py-1 text-black text-[16px] select-none overflow-x-auto">
        {AOL_BUTTONS.map((b, i) => (
          <span
            key={b}
            className="bevel-out flex min-w-[78px] flex-col items-center justify-center px-2 py-1 leading-none"
          >
            <span
              className="mb-1 inline-block h-5 w-5 rounded-sm"
              style={{
                background: ["#ff4fb8", "#8fd3ff", "#c6ff5c", "#e8c76a", "#b88bff", "#ff9a5c", "#5cffd9", "#ff5c5c"][i % 8],
                boxShadow: "inset -2px -2px 0 rgba(0,0,0,.35), inset 2px 2px 0 rgba(255,255,255,.6)",
              }}
            />
            {b}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-2 pl-4">
          <span className="holo font-serif italic text-[22px]">You&apos;ve got style.</span>
        </span>
      </div>

      <div className="flex-1 bg-[var(--night)] relative overflow-hidden">{children}</div>

      <div className="flex gap-1 bg-[var(--win-gray)] p-[2px] text-[16px]">
        <div className="status-cell flex-1 px-2 py-[1px] truncate">{status}</div>
        <div className="status-cell w-24 px-2 py-[1px] text-center">Internet</div>
        <div className="status-cell w-8" />
      </div>
    </div>
  );
}
