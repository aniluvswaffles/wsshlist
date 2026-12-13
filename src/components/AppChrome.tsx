"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { NAV } from "@/lib/nav";
import { useAppearance } from "./ThemeProvider";
import { BrowserChrome } from "./BrowserChrome";

function useStatus(status?: string) {
  const pathname = usePathname();
  const active = NAV.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
  return status ?? active?.status ?? "Done";
}

function ThemeNav({
  linkClass,
  tagline,
  taglineClass,
}: {
  linkClass: (active: boolean) => string;
  tagline?: string;
  taglineClass?: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="wsshlist pages" className="flex items-stretch gap-1 overflow-x-auto px-3 py-2 select-none">
      {NAV.map((item) => {
        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={linkClass(isActive)}
            aria-current={isActive ? "page" : undefined}
          >
            <span
              className="mb-1 inline-block h-3 w-3 rounded-full"
              style={{ background: item.color }}
            />
            {item.label}
          </Link>
        );
      })}
      {tagline && <span className={`ml-auto shrink-0 self-center pl-3 ${taglineClass ?? ""}`}>{tagline}</span>}
    </nav>
  );
}

function BakeryChrome({ children, status }: { children: ReactNode; status?: string }) {
  const statusText = useStatus(status);
  return (
    <div className="bakery-shell mx-auto my-3 flex w-[min(1400px,calc(100vw-16px))] flex-1 flex-col overflow-hidden">
      <div className="bakery-awning" aria-hidden />
      <div className="bakery-sign px-4 py-3 text-center">
        <p className="text-[13px] tracking-[0.35em] uppercase text-[var(--welcome-text)]">today&apos;s case</p>
        <h1 className="font-[family-name:var(--font-script)] text-[44px] leading-none text-[var(--welcome-text)]">
          wsshlist pâtisserie
        </h1>
        <p className="mt-1 text-[16px] italic text-[var(--welcome-text)]">ribbons &amp; sweets</p>
      </div>
      <ThemeNav
        linkClass={(active) =>
          `chrome-nav flex min-w-[72px] flex-col items-center justify-center rounded-full px-3 py-1 text-[15px] no-underline ${
            active ? "chrome-nav-active" : ""
          }`
        }
        tagline="fresh daily"
        taglineClass="font-[family-name:var(--font-script)] text-[26px] text-[var(--welcome-text)]"
      />
      <div className="bakery-case relative flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="bakery-chalk px-4 py-2 text-[16px]">{statusText} · boxed with love</div>
    </div>
  );
}

function LibraryChrome({ children, status }: { children: ReactNode; status?: string }) {
  const statusText = useStatus(status);
  return (
    <div className="library-shell mx-auto my-3 flex w-[min(1400px,calc(100vw-16px))] flex-1 flex-col overflow-hidden">
      <header className="library-plate px-5 py-3 text-center">
        <p className="text-[12px] tracking-[0.4em] uppercase text-[var(--accent2)]">collections · reading room</p>
        <h1 className="font-serif text-[32px] italic tracking-wide text-[var(--gold)]">Museum of Wsshlist</h1>
        <p className="text-[15px] text-[var(--accent2)]">gallery &amp; library of wants</p>
      </header>
      <ThemeNav
        linkClass={(active) =>
          `chrome-nav library-drawer flex min-w-[78px] flex-col items-center justify-center px-2 py-2 text-[14px] no-underline ${
            active ? "chrome-nav-active" : ""
          }`
        }
        tagline="quiet, please"
        taglineClass="font-serif italic text-[16px] text-[var(--accent2)]"
      />
      <div className="library-well relative flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="library-brass px-4 py-2 text-[15px] tracking-wide">{statusText}</div>
    </div>
  );
}

function VinylChrome({ children, status }: { children: ReactNode; status?: string }) {
  const statusText = useStatus(status);
  return (
    <div className="vinyl-shell mx-auto my-3 flex w-[min(1400px,calc(100vw-16px))] flex-1 flex-col overflow-hidden">
      <header className="vinyl-marquee px-4 py-3">
        <p className="text-[12px] tracking-[0.3em] uppercase text-[var(--accent2)]">now spinning</p>
        <h1 className="font-[family-name:var(--font-condensed)] text-[36px] font-bold uppercase leading-none tracking-tight text-[var(--hot-pink)]">
          Wsshlist Records
        </h1>
        <p className="text-[15px] text-[var(--accent2)]">vinyl · posters · crates</p>
      </header>
      <ThemeNav
        linkClass={(active) =>
          `chrome-nav vinyl-sticker flex min-w-[72px] flex-col items-center justify-center px-2 py-1 text-[14px] uppercase no-underline ${
            active ? "chrome-nav-active" : ""
          }`
        }
        tagline="used & rare"
        taglineClass="font-[family-name:var(--font-condensed)] text-[14px] uppercase tracking-widest text-[var(--accent2)]"
      />
      <div className="vinyl-crate relative flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="vinyl-ticket px-4 py-2 text-[14px] uppercase tracking-wider">{statusText} · keep the stub</div>
    </div>
  );
}

function BoutiqueChrome({ children, status }: { children: ReactNode; status?: string }) {
  const statusText = useStatus(status);
  return (
    <div className="boutique-shell mx-auto my-3 flex w-[min(1400px,calc(100vw-16px))] flex-1 flex-col overflow-hidden">
      <header className="px-6 py-4">
        <h1 className="text-[28px] font-medium tracking-tight text-[var(--welcome-text)]">Wsshlist Boutique</h1>
        <p className="text-[15px] text-[var(--welcome-text)] opacity-70">a quiet place for things you want</p>
      </header>
      <ThemeNav
        linkClass={(active) =>
          `chrome-nav flex min-w-[70px] flex-col items-center justify-center rounded-lg px-3 py-1 text-[14px] no-underline ${
            active ? "chrome-nav-active" : ""
          }`
        }
      />
      <div className="boutique-well relative flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="px-6 py-2 text-[14px] text-[var(--welcome-text)] opacity-70">{statusText}</div>
    </div>
  );
}

function CardsChrome({ children, status }: { children: ReactNode; status?: string }) {
  const statusText = useStatus(status);
  return (
    <div className="cards-shell mx-auto my-3 flex w-[min(1400px,calc(100vw-16px))] flex-1 flex-col overflow-hidden">
      <header className="cards-sign px-4 py-3 text-center">
        <p className="text-[12px] tracking-[0.4em] uppercase text-[var(--accent2)]">hobby shop · raw &amp; graded</p>
        <h1 className="font-[family-name:var(--font-condensed)] text-[36px] font-bold uppercase leading-none tracking-wide text-[var(--gold)]">
          Wsshlist Cards
        </h1>
        <p className="mt-1 text-[15px] text-[var(--accent2)]">singles · packs · top loaders</p>
      </header>
      <ThemeNav
        linkClass={(active) =>
          `chrome-nav cards-tab flex min-w-[72px] flex-col items-center justify-center px-2 py-1 text-[13px] uppercase no-underline ${
            active ? "chrome-nav-active" : ""
          }`
        }
        tagline="checklists in back"
        taglineClass="font-[family-name:var(--font-condensed)] text-[13px] uppercase tracking-widest text-[var(--accent2)]"
      />
      <div className="cards-felt relative flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="cards-guide px-4 py-2 text-[14px] uppercase tracking-wider">{statusText} · Beckett in the drawer</div>
    </div>
  );
}

function GarageChrome({ children, status }: { children: ReactNode; status?: string }) {
  const statusText = useStatus(status);
  return (
    <div className="garage-shell mx-auto my-3 flex w-[min(1400px,calc(100vw-16px))] flex-1 flex-col overflow-hidden">
      <header className="garage-peg px-4 py-3">
        <p className="text-[12px] tracking-[0.35em] uppercase text-[var(--accent2)]">bay 2 · after hours</p>
        <h1 className="font-[family-name:var(--font-condensed)] text-[34px] font-bold uppercase leading-none tracking-[0.12em] text-[var(--welcome-text)]">
          Wsshlist Garage
        </h1>
        <p className="mt-1 text-[15px] text-[var(--accent)]">parts · posters · projects</p>
      </header>
      <ThemeNav
        linkClass={(active) =>
          `chrome-nav garage-tag flex min-w-[72px] flex-col items-center justify-center px-2 py-1 text-[13px] uppercase no-underline ${
            active ? "chrome-nav-active" : ""
          }`
        }
        tagline="wipe your boots"
        taglineClass="font-[family-name:var(--font-condensed)] text-[13px] uppercase tracking-widest text-[var(--accent2)]"
      />
      <div className="garage-bench relative flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      <div className="garage-stamp px-4 py-2 text-[14px] uppercase tracking-wider">{statusText} · work order</div>
    </div>
  );
}

/** Outer venue chrome — AOL only when display is the Y2K shop window. */
export function AppChrome({ children, status }: { children: ReactNode; status?: string }) {
  const { appearance } = useAppearance();
  switch (appearance.display) {
    case "bakery":
      return <BakeryChrome status={status}>{children}</BakeryChrome>;
    case "museum":
      return <LibraryChrome status={status}>{children}</LibraryChrome>;
    case "alt":
      return <VinylChrome status={status}>{children}</VinylChrome>;
    case "minimal":
      return <BoutiqueChrome status={status}>{children}</BoutiqueChrome>;
    case "cards":
      return <CardsChrome status={status}>{children}</CardsChrome>;
    case "garage":
      return <GarageChrome status={status}>{children}</GarageChrome>;
    default:
      return <BrowserChrome status={status}>{children}</BrowserChrome>;
  }
}
