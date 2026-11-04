"use client";

import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Item } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "./PageHeader";
import { SmartImage } from "./SmartImage";

export function SurprisePage() {
  const [item, setItem] = useState<Item | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [starredOnly, setStarredOnly] = useState(false);
  const [spinning, setSpinning] = useState(false);

  async function pick() {
    setBusy(true);
    setError(null);
    setSpinning(true);
    try {
      // A little drama.
      await new Promise((r) => setTimeout(r, 600));
      const res = await api<{ item: Item }>(`/api/surprise${starredOnly ? "?starred=1" : ""}`);
      setItem(res.item);
    } catch (e) {
      setItem(null);
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setSpinning(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader
        title="Surprise"
        subtitle="Can't decide? Let the window pick something for you. Treat yourself (or don't)."
      />
      <div className="flex-1 overflow-auto p-4 md:p-6 flex flex-col items-center gap-6">
        <div className="bevel-out bg-[var(--win-gray)] text-black p-4 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[18px]">
            <input type="checkbox" checked={starredOnly} onChange={(e) => setStarredOnly(e.target.checked)} />
            Stars only
          </label>
          <button type="button" className="bevel-out px-6 py-2 text-[22px] font-bold" onClick={pick} disabled={busy}>
            {busy ? "Spinning…" : "✦ Pick for me"}
          </button>
        </div>

        {error && (
          <p className="text-[18px] text-[var(--lime)]">
            {error}{" "}
            <Link href="/" className="underline text-[var(--hot-pink)]">
              Go to Window
            </Link>
          </p>
        )}

        {item && (
          <div className={`frame w-[min(320px,90vw)] ${spinning ? "animate-pulse" : ""}`}>
            <div className="frame-inner overflow-hidden">
              <div className="glass spot relative aspect-[3/4]">
                <a href={item.url} target="_blank" rel="noreferrer" className="absolute inset-0 block">
                  <SmartImage src={item.image_url} alt={item.title} className="h-full w-full object-cover object-top" />
                </a>
                <div className="price-tag absolute right-2 top-3 pl-5 pr-3 py-1 text-[22px] font-bold leading-none">
                  {formatMoney(item.price, item.currency)}
                </div>
              </div>
              <div className="plaque m-2 px-3 py-2 text-center">
                <div className="font-serif text-[18px] leading-tight">{item.title}</div>
                <div className="mt-1 text-[15px] uppercase tracking-[0.2em] opacity-80">{item.store}</div>
              </div>
            </div>
          </div>
        )}

        {!item && !error && (
          <p className="text-[18px] text-[var(--baby-blue)] max-w-md text-center">
            Hit the button and we&apos;ll pull a random item from your wishlist. Perfect for “what should I buy this
            paycheck?”
          </p>
        )}
      </div>
    </div>
  );
}
