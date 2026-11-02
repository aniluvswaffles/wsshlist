"use client";

import { useEffect, useMemo, useState } from "react";
import type { Collection, Item } from "@/lib/db";
import { BrowserChrome } from "./BrowserChrome";
import { CurtainHeader } from "./CurtainHeader";
import { DisplayWindow } from "./DisplayWindow";
import { EditItemDialog } from "./EditItemDialog";
import { PasteBar } from "./PasteBar";
import { SparkleTrail } from "./SparkleTrail";
import { Tabs } from "./Tabs";
import { TotalsBar } from "./TotalsBar";

type Toast = { kind: "ok" | "warn" | "error"; text: string };

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function WindowShop() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [activeTab, setActive] = useState<number | "all">("all");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState<Item | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [status, setStatus] = useState("Done");

  useEffect(() => {
    let cancelled = false;
    Promise.all([api<{ collections: Collection[] }>("/api/collections"), api<{ items: Item[] }>("/api/items")])
      .then(([c, i]) => {
        if (cancelled) return;
        setCollections(c.collections);
        setItems(i.items);
        setLoaded(true);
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

  // If the selected tab was deleted, fall back to "Everything".
  const active: number | "all" =
    activeTab !== "all" && loaded && !collections.some((c) => c.id === activeTab) ? "all" : activeTab;

  const visible = useMemo(() => (active === "all" ? items : items.filter((i) => i.collection_id === active)), [items, active]);
  const counts = useMemo(() => {
    const out: Record<number, number> = {};
    for (const i of items) out[i.collection_id] = (out[i.collection_id] ?? 0) + 1;
    return out;
  }, [items]);
  const activeCollection = active === "all" ? null : collections.find((c) => c.id === active) ?? null;
  const targetCollectionId = activeCollection?.id ?? collections[0]?.id;
  const tabName = activeCollection?.name ?? "Everything";
  const addTabName = activeCollection?.name ?? collections[0]?.name ?? "Wishlist";

  async function addLink(url: string) {
    if (!targetCollectionId) return;
    setBusy(true);
    setStatus(`Opening ${url.replace(/^https?:\/\//, "").split("/")[0]}…`);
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
        setToast({ kind: "ok", text: `Added "${res.item.title.slice(0, 60)}" to ${addTabName}.` });
      }
      setStatus("Done");
    } catch (e) {
      setToast({ kind: "error", text: (e as Error).message });
      setStatus("Error on page.");
    } finally {
      setBusy(false);
    }
  }

  async function swapPhoto(item: Item) {
    const list = item.image_candidates;
    if (list.length < 2) return;
    const idx = item.image_url ? list.indexOf(item.image_url) : -1;
    const next = list[(idx + 1) % list.length];
    const res = await api<{ item: Item }>(`/api/items/${item.id}`, { method: "PATCH", body: JSON.stringify({ image_url: next }) });
    setItems((prev) => prev.map((i) => (i.id === item.id ? res.item : i)));
  }

  async function removeItem(item: Item) {
    if (!window.confirm(`Take "${item.title.slice(0, 50)}" out of the window?`)) return;
    await api(`/api/items/${item.id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  async function saveEdit(patch: { title: string; price: number | null; image_url: string | null; collection_id: number }) {
    if (!editing) return;
    const res = await api<{ item: Item }>(`/api/items/${editing.id}`, { method: "PATCH", body: JSON.stringify(patch) });
    setItems((prev) => prev.map((i) => (i.id === editing.id ? res.item : i)));
    setEditing(null);
  }

  async function createTab(name: string) {
    const res = await api<{ collection: Collection }>("/api/collections", { method: "POST", body: JSON.stringify({ name }) });
    setCollections((prev) => [...prev, res.collection]);
    setActive(res.collection.id);
  }

  async function renameTab(id: number, name: string) {
    const res = await api<{ collection: Collection }>(`/api/collections/${id}`, { method: "PATCH", body: JSON.stringify({ name }) });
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
      <SparkleTrail />
      <BrowserChrome status={status}>
        <CurtainHeader />
        <PasteBar busy={busy} onSubmit={addLink} tabName={addTabName} />
        <Tabs
          collections={collections}
          active={active}
          counts={counts}
          onSelect={setActive}
          onCreate={createTab}
          onRename={renameTab}
          onDelete={deleteTab}
        />

        <section className="min-h-[420px] border-t-2 border-[var(--chrome-light)] bg-[linear-gradient(180deg,rgba(220,220,220,0.08),transparent_120px)] p-4 md:p-6">
          {!loaded ? (
            <p className="text-center text-[var(--baby-blue)]">Loading the window…</p>
          ) : visible.length === 0 ? (
            <EmptyWindow />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5">
              {visible.map((item, idx) => (
                <DisplayWindow key={item.id} item={item} index={idx} onSwapPhoto={swapPhoto} onEdit={setEditing} onRemove={removeItem} />
              ))}
            </div>
          )}
        </section>

        <TotalsBar items={visible} tabName={tabName} />
      </BrowserChrome>

      {editing && <EditItemDialog item={editing} collections={collections} onClose={() => setEditing(null)} onSave={saveEdit} />}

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

function EmptyWindow() {
  return (
    <div className="mx-auto max-w-[560px] py-10 text-center">
      <div className="frame mx-auto w-[220px]">
        <div className="frame-inner glass spot relative aspect-[3/4] flex items-center justify-center">
          <span className="font-serif italic text-[26px] text-[var(--gold-light)] opacity-80">coming soon</span>
        </div>
      </div>
      <p className="mt-6 text-[22px] text-[var(--cream)] pixel-shadow">Nothing in this window yet.</p>
      <p className="mt-2 text-[18px] text-[var(--baby-blue)]">
        Copy a product link from any store, paste it in the address bar above, and it gets dressed automatically — photo, name, price.
      </p>
    </div>
  );
}
