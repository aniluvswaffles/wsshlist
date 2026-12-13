"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { PageHeader } from "./PageHeader";

type BudgetData = {
  budget_cents: number | null;
  item_count: number;
  priced_count: number;
  totals: Record<string, number>;
  by_store: Array<{ store: string; cents: number; count: number; currency: string }>;
};

export function BudgetPage() {
  const [data, setData] = useState<BudgetData | null>(null);
  const [input, setInput] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const r = await api<BudgetData>("/api/budget");
    setData(r);
    setInput(r.budget_cents != null ? (r.budget_cents / 100).toFixed(2) : "");
  }

  useEffect(() => {
    let cancelled = false;
    api<BudgetData>("/api/budget")
      .then((r) => {
        if (cancelled) return;
        setData(r);
        setInput(r.budget_cents != null ? (r.budget_cents / 100).toFixed(2) : "");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function saveBudget() {
    setSaving(true);
    try {
      const trimmed = input.trim();
      const cents = trimmed === "" ? null : Math.round(Number(trimmed.replace(/[^0-9.]/g, "")) * 100);
      await api("/api/budget", {
        method: "PUT",
        body: JSON.stringify({ budget_cents: cents != null && Number.isFinite(cents) ? cents : null }),
      });
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  if (!data) {
    return <p className="p-6 text-center text-[var(--surface-text)]">Loading budget…</p>;
  }

  const primaryCurrency = Object.keys(data.totals)[0] ?? "USD";
  const spent = data.totals[primaryCurrency] ?? 0;
  const budget = data.budget_cents;
  const remaining = budget != null ? budget - spent : null;
  const pct = budget && budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  const over = remaining != null && remaining < 0;

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader title="Budget" subtitle="Set a spending ceiling and watch the window fill up against it." />

      <div className="flex-1 overflow-auto p-4 md:p-6 space-y-4">
        <div className="bevel-out bg-[var(--win-gray)] text-black p-4 max-w-xl">
          <label className="grid gap-1 text-[18px]">
            Wishlist budget (USD)
            <div className="flex gap-2">
              <input
                className="bevel-in flex-1 px-2 py-1 font-[inherit] text-[22px] outline-none"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="e.g. 250"
                inputMode="decimal"
              />
              <button type="button" className="bevel-out px-4 py-1 text-[18px]" onClick={saveBudget} disabled={saving}>
                {saving ? "…" : "Set"}
              </button>
              {budget != null && (
                <button
                  type="button"
                  className="bevel-out px-3 py-1 text-[17px] text-[#800]"
                  onClick={async () => {
                    setInput("");
                    await api("/api/budget", { method: "PUT", body: JSON.stringify({ budget_cents: null }) });
                    await refresh();
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 max-w-3xl">
          <Stat label="Items" value={String(data.item_count)} />
          <Stat label="Priced" value={String(data.priced_count)} />
          <Stat label="Window total" value={formatMoney(spent, primaryCurrency)} />
        </div>

        {budget != null && (
          <div className="bevel-out bg-[var(--win-gray)] text-black p-4 max-w-3xl">
            <div className="flex justify-between text-[18px] mb-2">
              <span>
                Spent {formatMoney(spent, primaryCurrency)} of {formatMoney(budget, primaryCurrency)}
              </span>
              <span className={over ? "text-[#800] font-bold" : ""}>
                {over ? `Over by ${formatMoney(Math.abs(remaining!), primaryCurrency)}` : `${formatMoney(remaining!, primaryCurrency)} left`}
              </span>
            </div>
            <div className="bevel-in h-6 p-[2px] bg-white">
              <div
                className="h-full dressing"
                style={{
                  width: `${pct}%`,
                  background: over
                    ? "repeating-linear-gradient(90deg, #c00 0 10px, #800 10px 13px)"
                    : undefined,
                }}
              />
            </div>
          </div>
        )}

        <div className="bevel-out bg-[var(--win-gray)] text-black p-4 max-w-3xl">
          <h2 className="font-serif italic text-[22px] text-[var(--win-blue)] mb-3">By store</h2>
          {data.by_store.length === 0 ? (
            <p className="opacity-60">Nothing priced yet.</p>
          ) : (
            <table className="w-full text-[17px] border-collapse">
              <thead>
                <tr className="text-left border-b border-[var(--win-dark)]">
                  <th className="py-1 font-normal">Store</th>
                  <th className="py-1 font-normal">Items</th>
                  <th className="py-1 font-normal text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.by_store.map((row) => (
                  <tr key={row.store} className="border-b border-[#aaa]">
                    <td className="py-1">{row.store}</td>
                    <td className="py-1">{row.count}</td>
                    <td className="py-1 text-right font-bold">{formatMoney(row.cents, row.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bevel-out bg-[var(--win-gray)] text-black px-4 py-3">
      <div className="text-[15px] opacity-70">{label}</div>
      <div className="text-[28px] font-bold leading-none mt-1">{value}</div>
    </div>
  );
}
