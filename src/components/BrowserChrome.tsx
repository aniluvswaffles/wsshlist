"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NAV } from "@/lib/nav";

/** The whole app lives inside a fake 1999 browser window. */
export function BrowserChrome({ children, status }: { children: ReactNode; status?: string }) {
  const pathname = usePathname();
  const active = NAV.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
  const statusText = status ?? active?.status ?? "Done";

  return (
    <div className="bevel-out mx-auto my-3 w-[min(1400px,calc(100vw-16px))] flex-1 flex flex-col">
      <div className="win-titlebar flex items-center gap-2 px-2 py-1 select-none">
        <span className="inline-block h-4 w-4 bg-[conic-gradient(from_45deg,#ffd1ec,#8fd3ff,#c6ff5c,#ffd1ec)] [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]" />
        <span className="font-bold text-[18px] tracking-wide">
          wsshlist™ — Microsoft Internet Explorer provided by America Online
        </span>
        <span className="ml-auto flex gap-[2px]">
          <button type="button" className="bevel-out win-btn" aria-label="Minimize">
            _
          </button>
          <button type="button" className="bevel-out win-btn" aria-label="Maximize">
            ▫
          </button>
          <button type="button" className="bevel-out win-btn font-bold" aria-label="Close">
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

      <nav
        aria-label="wsshlist pages"
        className="flex items-stretch gap-1 border-b border-[var(--win-dark)] bg-[var(--win-gray)] px-2 py-1 text-black text-[16px] select-none overflow-x-auto"
      >
        {NAV.map((item) => {
          const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-w-[78px] flex-col items-center justify-center px-2 py-1 leading-none no-underline text-black ${
                isActive ? "bevel-in bg-[#dcdcdc]" : "bevel-out hover:brightness-105"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <span
                className="mb-1 inline-block h-5 w-5 rounded-sm"
                style={{
                  background: item.color,
                  boxShadow: "inset -2px -2px 0 rgba(0,0,0,.35), inset 2px 2px 0 rgba(255,255,255,.6)",
                }}
              />
              {item.label}
            </Link>
          );
        })}
        <span className="ml-auto flex items-center gap-2 pl-4 shrink-0">
          <span className="holo font-serif italic text-[22px]">You&apos;ve got style.</span>
        </span>
      </nav>

      <div className="flex-1 bg-[#0a2a5a] relative overflow-hidden flex flex-col min-h-0">{children}</div>

      <div className="flex gap-1 bg-[var(--win-gray)] p-[2px] text-[16px]">
        <div className="status-cell flex-1 px-2 py-[1px] truncate">{statusText}</div>
        <div className="status-cell w-24 px-2 py-[1px] text-center">Internet</div>
        <div className="status-cell w-8" />
      </div>
    </div>
  );
}
