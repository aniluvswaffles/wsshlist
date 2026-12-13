"use client";

import { useEffect, useState } from "react";
import type { Collection, Item } from "@/lib/db";
import { SmartImage } from "./SmartImage";

type Props = {
  item: Item;
  collections: Collection[];
  onClose: () => void;
  onSave: (patch: {
    title: string;
    store: string;
    price: number | null;
    image_url: string | null;
    collection_id: number;
  }) => Promise<void>;
};

/** A Win98 "Properties" dialog for fixing whatever the scraper got wrong. */
export function EditItemDialog({ item, collections, onClose, onSave }: Props) {
  const [title, setTitle] = useState(item.title);
  const [store, setStore] = useState(item.store);
  const [price, setPrice] = useState(item.price == null ? "" : (item.price / 100).toFixed(2));
  const [image, setImage] = useState(item.image_url ?? "");
  const [collectionId, setCollectionId] = useState(item.collection_id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function save() {
    setSaving(true);
    const cents = price.trim() === "" ? null : Math.round(Number(price.replace(/[^0-9.]/g, "")) * 100);
    await onSave({
      title: title.trim() || item.title,
      store: store.trim() || item.store,
      price: cents != null && Number.isFinite(cents) ? cents : null,
      image_url: image.trim() || null,
      collection_id: collectionId,
    });
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="bevel-out w-full max-w-[640px] text-black" onClick={(e) => e.stopPropagation()}>
        <div className="win-titlebar flex items-center px-2 py-1 text-[18px]">
          <span className="font-bold">{item.title.slice(0, 50)} Properties</span>
          <button className="bevel-out win-btn ml-auto font-bold" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <div className="grid gap-3 p-4 text-[18px] md:grid-cols-[180px_1fr]">
          <div className="bevel-in aspect-[3/4] overflow-hidden bg-[var(--night-2)]">
            <SmartImage src={image.trim() || null} alt="" className="h-full w-full object-cover object-top" />
          </div>
          <div className="grid gap-2 content-start">
            <label className="grid gap-1">
              Name
              <input className="bevel-in px-2 py-1 font-[inherit] outline-none" value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="grid gap-1">
              Store / brand
              <input
                className="bevel-in px-2 py-1 font-[inherit] outline-none"
                value={store}
                onChange={(e) => setStore(e.target.value)}
                placeholder="e.g. House of CB"
              />
            </label>
            <label className="grid gap-1">
              Price ({item.currency})
              <input
                className="bevel-in px-2 py-1 font-[inherit] outline-none"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 49.95"
                inputMode="decimal"
              />
            </label>
            <label className="grid gap-1">
              Photo URL
              <input
                className="bevel-in px-2 py-1 font-[inherit] text-[16px] outline-none"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="right-click a photo on the store → Copy Image Address → paste here"
              />
            </label>
            {item.image_candidates.length > 1 && (
              <div className="grid gap-1">
                <span>Other photos we found</span>
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {item.image_candidates.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setImage(c)}
                      className={`bevel-out h-16 w-12 shrink-0 overflow-hidden p-0 ${c === image ? "outline outline-2 outline-[var(--hot-pink)]" : ""}`}
                      title="Use this photo"
                    >
                      <SmartImage src={c} alt="" className="h-full w-full object-cover object-top" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            <label className="grid gap-1">
              Tab
              <select
                className="bevel-in px-2 py-1 font-[inherit] outline-none"
                value={collectionId}
                onChange={(e) => setCollectionId(Number(e.target.value))}
              >
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <a href={item.url} target="_blank" rel="noreferrer" className="text-[16px] text-[var(--win-blue)] underline truncate">
              {item.url}
            </a>
          </div>
        </div>
        <div className="flex justify-end gap-2 p-3 pt-0 text-[18px]">
          <button className="bevel-out px-5 py-1" onClick={onClose}>
            Cancel
          </button>
          <button className="bevel-out px-5 py-1 font-bold disabled:text-[#808080]" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "OK"}
          </button>
        </div>
      </div>
    </div>
  );
}
