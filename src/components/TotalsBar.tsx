"use client";

import type { Item } from "@/lib/db";
import { formatMoney } from "@/lib/format";

type Props = { items: Item[]; tabName: string };

export function TotalsBar({ items, tabName }: Props) {
  const priced = items.filter((i) => i.price != null);
  const byCurrency = new Map<string, number>();
  for (const i of priced) byCurrency.set(i.currency, (byCurrency.get(i.currency) ?? 0) + (i.price ?? 0));
  const totals = [...byCurrency.entries()].map(([cur, cents]) => formatMoney(cents, cur));
  const missing = items.length - priced.length;
  const stores = [...new Set(items.map((i) => i.store))];

  const ticker = items.length
    ? `★ ${tabName.toUpperCase()} ★ ${items.length} item${items.length === 1 ? "" : "s"} in the window ★ ${
        stores.length ? `from ${stores.join(", ")}` : ""
      } ★ grand total ${totals.join(" + ") || "$0.00"} ★ ${missing ? `${missing} still need a price ★ ` : ""}you've got style ★`
    : "★ the window is empty ★ paste a product link up top and watch it get dressed ★ you've got style ★";

  return (
    <footer className="sticky bottom-0 z-40 bg-[var(--win-gray)] p-[3px] text-black shadow-[0_-6px_20px_rgba(0,0,0,0.5)]">
      <div className="status-cell marquee mb-[3px] px-2 py-[2px] text-[17px] text-[var(--win-blue)]">
        <span>{ticker}</span>
      </div>
      <div className="flex flex-wrap gap-[3px] text-[18px]">
        <div className="status-cell px-3 py-[2px]">
          <span className="opacity-60">Window:</span> {tabName}
        </div>
        <div className="status-cell px-3 py-[2px]">
          <span className="opacity-60">Items:</span> {items.length}
        </div>
        {missing > 0 && (
          <div className="status-cell px-3 py-[2px] text-[#800]">
            {missing} unpriced
          </div>
        )}
        <div className="status-cell ml-auto flex items-center gap-2 px-3 py-[2px] font-bold">
          <span className="opacity-60 font-normal">Total:</span>
          <span className="text-[24px] leading-none">{totals.length ? totals.join(" + ") : "$0.00"}</span>
        </div>
      </div>
    </footer>
  );
}
