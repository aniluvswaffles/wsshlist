"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { Store } from "@/lib/db";
import { PageHeader } from "./PageHeader";

export function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    api<{ stores: Store[] }>("/api/stores")
      .then((r) => {
        setStores(r.stores);
        setLoaded(true);
      })
      .catch((e) => setError((e as Error).message));
  }, []);

  async function addStore(e: FormEvent) {
    e.preventDefault();
    if (!url.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ store: Store }>("/api/stores", {
        method: "POST",
        body: JSON.stringify({ url: url.trim(), name: name.trim() || undefined }),
      });
      setStores((prev) => [...prev, res.store]);
      setUrl("");
      setName("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function removeStore(store: Store) {
    if (!window.confirm(`Remove ${store.name} from your directory?`)) return;
    await api(`/api/stores/${store.id}`, { method: "DELETE" });
    setStores((prev) => prev.filter((s) => s.id !== store.id));
  }

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader
        title="Stores"
        subtitle="Save the shops you love. Click a tile to open the store — then paste product links back into Window."
      />

      <form onSubmit={addStore} className="bg-[var(--win-gray)] text-black px-3 py-3 border-b border-[var(--win-dark)]">
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 flex-1 min-w-[200px]">
            <span className="text-[16px]">Store link</span>
            <input
              className="bevel-in px-2 py-1 font-[inherit] text-[18px] outline-none"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.urbanoutfitters.com/"
              disabled={busy}
            />
          </label>
          <label className="grid gap-1 w-[180px]">
            <span className="text-[16px]">Name (optional)</span>
            <input
              className="bevel-in px-2 py-1 font-[inherit] text-[18px] outline-none"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="auto from URL"
              disabled={busy}
            />
          </label>
          <button type="submit" disabled={busy || !url.trim()} className="bevel-out px-4 py-1 text-[18px] disabled:text-[#808080]">
            {busy ? "…" : "Add store"}
          </button>
        </div>
        {error && <p className="mt-2 text-[16px] text-[#800]">{error}</p>}
      </form>

      <div className="flex-1 overflow-auto p-4 md:p-6">
        {!loaded ? (
          <p className="text-center text-[var(--baby-blue)]">Loading stores…</p>
        ) : stores.length === 0 ? (
          <p className="text-center text-[var(--baby-blue)]">No stores yet — paste a homepage link above.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {stores.map((store) => (
              <div key={store.id} className="bevel-out group relative flex flex-col bg-[var(--win-gray)] text-black">
                <a
                  href={store.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-1 flex-col items-center gap-2 p-4 text-center no-underline text-black hover:bg-[#d8d8d8]"
                  title={`Open ${store.name}`}
                >
                  <span
                    className="inline-flex h-12 w-12 items-center justify-center rounded-sm text-[22px] font-bold text-black"
                    style={{
                      background: store.color,
                      boxShadow: "inset -2px -2px 0 rgba(0,0,0,.35), inset 2px 2px 0 rgba(255,255,255,.6)",
                    }}
                  >
                    {store.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="font-bold text-[18px] leading-tight line-clamp-2">{store.name}</span>
                  <span className="text-[14px] text-[#404040] break-all line-clamp-1">
                    {store.url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}
                  </span>
                  {store.note && <span className="text-[14px] opacity-70 line-clamp-2">{store.note}</span>}
                  <span className="mt-auto text-[15px] text-[var(--win-blue)] underline">open store →</span>
                </a>
                <button
                  type="button"
                  className="absolute right-1 top-1 bevel-out px-1 text-[14px] leading-none text-[#800] opacity-0 group-hover:opacity-100"
                  onClick={() => removeStore(store)}
                  aria-label={`Remove ${store.name}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
