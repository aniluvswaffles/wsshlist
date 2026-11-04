"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { Collection, Item } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "./PageHeader";

export function ExportPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [filter, setFilter] = useState<"all" | "starred" | number>("all");
  const [copied, setCopied] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([api<{ items: Item[] }>("/api/items"), api<{ collections: Collection[] }>("/api/collections")]).then(
      ([i, c]) => {
        setItems(i.items);
        setCollections(c.collections);
        setLoaded(true);
      },
    );
  }, []);

  const visible = useMemo(() => {
    if (filter === "all") return items;
    if (filter === "starred") return items.filter((i) => i.starred);
    return items.filter((i) => i.collection_id === filter);
  }, [items, filter]);

  const namesById = useMemo(() => {
    const map = new Map<number, string>();
    for (const c of collections) map.set(c.id, c.name);
    return map;
  }, [collections]);

  const textList = useMemo(() => {
    return visible
      .map((i, n) => {
        const price = i.price != null ? formatMoney(i.price, i.currency) : "—";
        return `${n + 1}. ${i.title} — ${price} @ ${i.store}\n   ${i.url}`;
      })
      .join("\n\n");
  }, [visible]);

  const csv = useMemo(() => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const header = ["title", "store", "price", "currency", "url", "collection", "starred"].join(",");
    const rows = visible.map((i) =>
      [
        esc(i.title),
        esc(i.store),
        i.price == null ? "" : (i.price / 100).toFixed(2),
        i.currency,
        esc(i.url),
        esc(namesById.get(i.collection_id) ?? "Wishlist"),
        i.starred ? "1" : "0",
      ].join(","),
    );
    return [header, ...rows].join("\n");
  }, [visible, namesById]);

  async function copyText() {
    await navigator.clipboard.writeText(textList || "(empty)");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadCsv() {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wsshlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function printList() {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>wsshlist</title>
      <style>body{font:16px/1.4 Georgia,serif;padding:24px;color:#111}
      h1{font-style:italic} li{margin:12px 0} a{color:#00c}</style></head><body>
      <h1>wsshlist</h1><ol>
      ${visible
        .map(
          (i) =>
            `<li><strong>${escapeHtml(i.title)}</strong> — ${
              i.price != null ? formatMoney(i.price, i.currency) : "—"
            } @ ${escapeHtml(i.store)}<br/><a href="${escapeHtml(i.url)}">${escapeHtml(i.url)}</a></li>`,
        )
        .join("")}
      </ol></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  }

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader title="Export" subtitle="Copy a list, download a CSV, or print — send your haul to a friend." />
      <div className="flex-1 overflow-auto p-4 md:p-6 space-y-4">
        <div className="bevel-out bg-[var(--win-gray)] text-black p-3 flex flex-wrap items-center gap-2">
          <label className="text-[17px]">
            Export{" "}
            <select
              className="bevel-in ml-1 px-2 py-1 font-[inherit]"
              value={String(filter)}
              onChange={(e) => {
                const v = e.target.value;
                setFilter(v === "all" || v === "starred" ? v : Number(v));
              }}
            >
              <option value="all">Everything ({items.length})</option>
              <option value="starred">Stars only ({items.filter((i) => i.starred).length})</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({items.filter((i) => i.collection_id === c.id).length})
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="bevel-out px-3 py-1 text-[17px]" onClick={copyText} disabled={!loaded}>
            {copied ? "Copied!" : "Copy list"}
          </button>
          <button type="button" className="bevel-out px-3 py-1 text-[17px]" onClick={downloadCsv} disabled={!loaded}>
            Download CSV
          </button>
          <button type="button" className="bevel-out px-3 py-1 text-[17px]" onClick={printList} disabled={!loaded}>
            Print
          </button>
        </div>

        <pre className="bevel-in bg-white text-black p-4 text-[16px] whitespace-pre-wrap max-h-[480px] overflow-auto">
          {loaded ? textList || "(nothing to export)" : "Loading…"}
        </pre>
      </div>
    </div>
  );
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
