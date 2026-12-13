"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { NAV } from "@/lib/nav";
import { PageHeader } from "./PageHeader";

export function HelpPage() {
  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader title="Help" subtitle="You've got style. Here's how to use wsshlist." />
      <div className="flex-1 overflow-auto p-4 md:p-6 space-y-4 text-[18px] text-[var(--cream)] max-w-3xl">
        <Panel title="The one-step wishlist">
          <ol className="list-decimal pl-5 space-y-1">
            <li>
              Browse any store (start from <Link href="/stores" className="underline text-[var(--baby-blue)]">Stores</Link>
              ).
            </li>
            <li>Copy a product page URL.</li>
            <li>
              Paste it into the Address bar on{" "}
              <Link href="/" className="underline text-[var(--hot-pink)]">
                Window
              </Link>{" "}
              — it dresses itself with a photo, name, and price.
            </li>
          </ol>
        </Panel>

        <Panel title="Toolbar pages">
          <ul className="space-y-2">
            {NAV.map((n) => (
              <li key={n.href} className="flex items-start gap-3">
                <span
                  className="mt-1 inline-block h-4 w-4 shrink-0 rounded-sm"
                  style={{ background: n.color, boxShadow: "inset -1px -1px 0 rgba(0,0,0,.4)" }}
                />
                <span>
                  <Link href={n.href} className="font-bold underline text-[var(--gold-light)]">
                    {n.label}
                  </Link>
                  {" — "}
                  {blurb(n.label)}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="When a photo is wrong">
          Hover a card → <strong>↻ photo</strong> cycles the other shots we found. Or <strong>✎ edit</strong> and paste
          any image URL (right-click a photo on the store → Copy Image Address).
        </Panel>

        <Panel title="Stores that fight back">
          Urban Outfitters and Walmart use CAPTCHA walls that block automated visitors. The link still saves — open{" "}
          <strong>✎ edit</strong> and fill in the photo + price by hand. Most Shopify stores (Princess Polly, Oh Polly,
          Edikted…) and Amazon / Target / Hollister scrape automatically.
        </Panel>

        <Panel title="Tips">
          <ul className="list-disc pl-5 space-y-1">
            <li>Double-click a collection tab to rename it.</li>
            <li>Wrong store name? Open <strong>✎ edit</strong> and fix <strong>Store / brand</strong> (we skip junk subdomains like <code>app.</code> on new links).</li>
            <li>Star items (☆) for a shortlist, then use Surprise → Stars only.</li>
            <li>Set a Budget so the totals bar actually means something.</li>
            <li>Your data lives in a local SQLite file at <code className="text-[var(--lime)]">data/window-shop.db</code>.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="bevel-out bg-[var(--win-gray)] text-black p-4">
      <h2 className="font-serif italic text-[22px] text-[var(--win-blue)] mb-2">{title}</h2>
      <div className="text-[17px] leading-snug">{children}</div>
    </section>
  );
}

function blurb(label: string): string {
  switch (label) {
    case "Window":
      return "paste product links into your display window.";
    case "Stores":
      return "save store homepages and click to open them.";
    case "Notes":
      return "sizes, coupons, reminders.";
    case "Budget":
      return "set a spending cap and see totals by store.";
    case "Stars":
      return "your shortlist of must-haves.";
    case "Surprise":
      return "random pick when you can't decide.";
    case "Look":
      return "preset palettes (Y2K, coquette, academia…) and item display styles.";
    case "Export":
      return "copy, CSV, or print your list.";
    case "Help":
      return "you're here.";
    default:
      return "";
  }
}
