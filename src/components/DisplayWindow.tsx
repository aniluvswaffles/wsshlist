"use client";

import type { Item } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { SmartImage } from "./SmartImage";

type Props = {
  item: Item;
  index: number;
  onSwapPhoto: (item: Item) => void;
  onEdit: (item: Item) => void;
  onRemove: (item: Item) => void;
  onToggleStar?: (item: Item) => void;
};

export function DisplayWindow({ item, index, onSwapPhoto, onEdit, onRemove, onToggleStar }: Props) {
  const needsAttention = !item.image_url || item.price == null;
  const canSwap = item.image_candidates.length > 1;
  const tilt = ((index % 5) - 2) * 0.6;

  return (
    <article className="frame group relative transition-transform duration-200 hover:-translate-y-1 hover:scale-[1.01]">
      <div className="frame-inner relative overflow-hidden">
        <div className="glass spot relative aspect-[3/4]">
          <a href={item.url} target="_blank" rel="noreferrer" className="absolute inset-0 block" title={`Open at ${item.store}`}>
            <SmartImage
              src={item.image_url}
              alt={item.title}
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          </a>
          <div className="mannequin-shadow pointer-events-none absolute inset-x-0 bottom-0 h-16" />

          <div
            className="price-tag absolute right-2 top-3 pl-5 pr-3 py-1 text-[22px] font-bold leading-none"
            style={{ transform: `rotate(${tilt}deg)` }}
          >
            {formatMoney(item.price, item.currency)}
          </div>

          {onToggleStar && (
            <button
              type="button"
              className="absolute left-2 bottom-10 z-10 bevel-out px-2 py-[1px] text-[18px] leading-none text-black"
              onClick={(e) => {
                e.preventDefault();
                onToggleStar(item);
              }}
              title={item.starred ? "Unstar" : "Star this"}
              aria-label={item.starred ? "Unstar" : "Star"}
            >
              {item.starred ? "★" : "☆"}
            </button>
          )}

          {needsAttention && (
            <div className="absolute left-2 top-3 bg-[var(--lime)] px-2 py-[2px] text-[15px] font-bold text-black shadow-[2px_2px_0_#000]">
              needs a touch-up
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 flex translate-y-full justify-center gap-1 bg-[var(--win-gray)] p-1 text-[15px] text-black opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <button
              type="button"
              className="bevel-out px-2 disabled:text-[#808080]"
              onClick={() => onSwapPhoto(item)}
              disabled={!canSwap}
              title="Cycle to the next product photo"
            >
              ↻ photo
            </button>
            <button type="button" className="bevel-out px-2" onClick={() => onEdit(item)}>
              ✎ edit
            </button>
            <button type="button" className="bevel-out px-2 text-[#800]" onClick={() => onRemove(item)}>
              × remove
            </button>
          </div>
        </div>

        <div className="plaque m-2 px-3 py-2 text-center">
          <div className="font-serif text-[17px] leading-tight line-clamp-2" title={item.title}>
            {item.starred ? "★ " : ""}
            {item.title}
          </div>
          <div className="mt-1 text-[15px] uppercase tracking-[0.2em] opacity-80">{item.store}</div>
        </div>
      </div>
    </article>
  );
}
