"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Collection, Item } from "@/lib/db";
import { DisplayWindow } from "./DisplayWindow";
import { EditItemDialog } from "./EditItemDialog";
import { PageHeader } from "./PageHeader";

export function StarsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [editing, setEditing] = useState<Item | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([api<{ items: Item[] }>("/api/items"), api<{ collections: Collection[] }>("/api/collections")]).then(
      ([i, c]) => {
        setItems(i.items.filter((x) => x.starred));
        setCollections(c.collections);
        setLoaded(true);
      },
    );
  }, []);

  async function swapPhoto(item: Item) {
    const list = item.image_candidates;
    if (list.length < 2) return;
    const idx = item.image_url ? list.indexOf(item.image_url) : -1;
    const next = list[(idx + 1) % list.length];
    const res = await api<{ item: Item }>(`/api/items/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ image_url: next }),
    });
    setItems((prev) => prev.map((i) => (i.id === item.id ? res.item : i)));
  }

  async function toggleStar(item: Item) {
    await api<{ item: Item }>(`/api/items/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ starred: 0 }),
    });
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  async function removeItem(item: Item) {
    if (!window.confirm(`Remove "${item.title.slice(0, 50)}"?`)) return;
    await api(`/api/items/${item.id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  async function saveEdit(patch: {
    title: string;
    store: string;
    price: number | null;
    image_url: string | null;
    collection_id: number;
  }) {
    if (!editing) return;
    const res = await api<{ item: Item }>(`/api/items/${editing.id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    setItems((prev) => prev.map((i) => (i.id === editing.id ? res.item : i)).filter((i) => i.starred));
    setEditing(null);
  }

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader title="Stars" subtitle="Your shortlist — star items from the Window with the ☆ button." />
      <section className="flex-1 overflow-auto p-4 md:p-6">
        {!loaded ? (
          <p className="text-center text-[var(--baby-blue)]">Loading stars…</p>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[22px] text-[var(--cream)]">No stars yet.</p>
            <p className="mt-2 text-[18px] text-[var(--baby-blue)]">
              Open the <Link href="/" className="underline text-[var(--hot-pink)]">Window</Link> and tap ☆ on anything you
              really want.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
            {items.map((item, idx) => (
              <DisplayWindow
                key={item.id}
                item={item}
                index={idx}
                onSwapPhoto={swapPhoto}
                onEdit={setEditing}
                onRemove={removeItem}
                onToggleStar={toggleStar}
              />
            ))}
          </div>
        )}
      </section>
      {editing && (
        <EditItemDialog item={editing} collections={collections} onClose={() => setEditing(null)} onSave={saveEdit} />
      )}
    </div>
  );
}
