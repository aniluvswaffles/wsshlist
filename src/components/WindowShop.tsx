"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { Collection, Item } from "@/lib/db";
import { AolHeader } from "./AolHeader";
import { DisplayWindow } from "./DisplayWindow";
import { EditItemDialog } from "./EditItemDialog";
import { PasteBar } from "./PasteBar";
import { Tabs } from "./Tabs";
import { TotalsBar } from "./TotalsBar";

type Toast = { kind: "ok" | "warn" | "error"; text: string };

export function WindowShop() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [activeTab, setActive] = useState<number | "all">("all");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api<{ collections: Collection[] }>("/api/collections"), api<{ items: Item[] }>("/api/items")])
      .then(([c, i]) => {
        if (cancelled) return;
        setCollections(c.collections);
        setItems(i.items);
        setLoaded(true);
        // Land on the first real list so paste adds somewhere intentional — not the Everything view.
        if (c.collections[0]) setActive(c.collections[0].id);
      })
      .catch((e) => {
        if (!cancelled) setToast({ kind: "error", text: (e as Error).message });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.kind === "ok" ? 3500 : 9000);
    return () => clearTimeout(t);
  }, [toast]);

  const active: number | "all" =
    activeTab !== "all" && loaded && !collections.some((c) => c.id === activeTab) ? "all" : activeTab;

  const visible = useMemo(() => (active === "all" ? items : items.filter((i) => i.collection_id === active)), [items, active]);
  const counts = useMemo(() => {
    const out: Record<number, number> = {};
    for (const i of items) out[i.collection_id] = (out[i.collection_id] ?? 0) + 1;
    return out;
  }, [items]);
  const activeCollection = active === "all" ? null : collections.find((c) => c.id === active) ?? null;
  // Everything is view-only. Items only go into the list tab you're on.
  const targetCollectionId = activeCollection?.id;
  const tabName = activeCollection?.name ?? "Everything";
  const targetListName = activeCollection?.name ?? null;

  async function addLink(url: string) {
    if (!targetCollectionId || !targetListName) {
      setToast({ kind: "warn", text: "Select a list tab first — Everything is just a combined view." });
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ item: Item; warning?: string; via?: string }>("/api/items", {
        method: "POST",
        body: JSON.stringify({ url, collectionId: targetCollectionId }),
      });
      setItems((prev) => [res.item, ...prev]);
      if (res.warning) {
        setToast({ kind: "warn", text: res.warning });
        setEditing(res.item);
      } else {
        setToast({ kind: "ok", text: `Added "${res.item.title.slice(0, 60)}" to ${targetListName}.` });
      }
    } catch (e) {
      setToast({ kind: "error", text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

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
    const res = await api<{ item: Item }>(`/api/items/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ starred: item.starred ? 0 : 1 }),
    });
    setItems((prev) => prev.map((i) => (i.id === item.id ? res.item : i)));
  }

  async function removeItem(item: Item) {
    if (!window.confirm(`Take "${item.title.slice(0, 50)}" out of the window?`)) return;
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
    setItems((prev) => prev.map((i) => (i.id === editing.id ? res.item : i)));
    setEditing(null);
  }

  async function createTab(name: string) {
    const res = await api<{ collection: Collection }>("/api/collections", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    setCollections((prev) => [...prev, res.collection]);
    // Jump to the new (empty) list so adds don't land in another list by accident.
    setActive(res.collection.id);
  }

  async function renameTab(id: number, name: string) {
    const res = await api<{ collection: Collection }>(`/api/collections/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ name }),
    });
    setCollections((prev) => prev.map((c) => (c.id === id ? res.collection : c)));
  }

  async function deleteTab(id: number) {
    try {
      await api(`/api/collections/${id}`, { method: "DELETE" });
      setCollections((prev) => prev.filter((c) => c.id !== id));
      setItems((prev) => prev.filter((i) => i.collection_id !== id));
      setActive("all");
    } catch (e) {
      setToast({ kind: "error", text: (e as Error).message });
    }
  }

  return (
    <>
      <AolHeader />
      <PasteBar busy={busy} onSubmit={addLink} targetListName={targetListName} />
      <Tabs
        collections={collections}
        active={active}
        counts={counts}
        onSelect={setActive}
        onCreate={createTab}
        onRename={renameTab}
        onDelete={deleteTab}
      />

      <section className="min-h-[420px] flex-1 border-t-2 border-[var(--chrome-light)] bg-[#0a2a5a] p-4 md:p-6 overflow-auto">
        {!loaded ? (
          <p className="text-center text-white">Loading the window…</p>
        ) : visible.length === 0 ? (
          <EmptyWindow listName={targetListName} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map((item, idx) => (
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

      <TotalsBar items={visible} tabName={tabName} />

      {editing && (
        <EditItemDialog item={editing} collections={collections} onClose={() => setEditing(null)} onSave={saveEdit} />
      )}

      {toast && (
        <div
          role="status"
          className={`bevel-out fixed bottom-24 left-1/2 z-50 w-[min(560px,90vw)] -translate-x-1/2 px-4 py-3 text-[18px] shadow-xl ${
            toast.kind === "error" ? "text-[#800]" : toast.kind === "warn" ? "text-[#5a3a00]" : "text-black"
          }`}
        >
          <span className="mr-2 font-bold">{toast.kind === "error" ? "✖" : toast.kind === "warn" ? "⚠" : "✔"}</span>
          {toast.text}
        </div>
      )}
    </>
  );
}

function EmptyWindow({ listName }: { listName: string | null }) {
  return (
    <div className="mx-auto max-w-[560px] py-10 text-center">
      <div className="frame mx-auto w-[220px]">
        <div className="frame-inner glass spot relative aspect-[3/4] flex items-center justify-center">
          <span className="border border-black/40 bg-white px-2 py-1 font-serif text-[26px] italic text-[#222] shadow">
            coming soon
          </span>
        </div>
      </div>
      <p className="mt-6 text-[22px] text-white pixel-shadow">
        {listName ? `"${listName}" is empty.` : "Nothing in this window yet."}
      </p>
      <p className="mt-2 text-[18px] text-[#e8eef5]">
        {listName
          ? "Paste a product link in the Address bar above and it gets dressed automatically — photo, name, price."
          : "Pick a list tab to start adding, or open Everything to browse every list together."}
      </p>
    </div>
  );
}
