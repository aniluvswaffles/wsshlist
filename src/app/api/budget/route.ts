import { NextResponse } from "next/server";
import { getBudgetCents, listItems, setBudgetCents } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = listItems();
  const byCurrency = new Map<string, number>();
  const byStore = new Map<string, { cents: number; count: number; currency: string }>();
  for (const item of items) {
    if (item.price == null) continue;
    byCurrency.set(item.currency, (byCurrency.get(item.currency) ?? 0) + item.price);
    const prev = byStore.get(item.store) ?? { cents: 0, count: 0, currency: item.currency };
    prev.cents += item.price;
    prev.count += 1;
    byStore.set(item.store, prev);
  }
  return NextResponse.json({
    budget_cents: getBudgetCents(),
    item_count: items.length,
    priced_count: items.filter((i) => i.price != null).length,
    totals: Object.fromEntries(byCurrency),
    by_store: [...byStore.entries()]
      .map(([store, v]) => ({ store, ...v }))
      .sort((a, b) => b.cents - a.cents),
  });
}

export async function PUT(request: Request) {
  let body: { budget_cents?: number | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (body.budget_cents === null || body.budget_cents === undefined) {
    setBudgetCents(null);
  } else if (typeof body.budget_cents === "number" && Number.isFinite(body.budget_cents) && body.budget_cents >= 0) {
    setBudgetCents(Math.round(body.budget_cents));
  } else {
    return NextResponse.json({ error: "Bad budget" }, { status: 400 });
  }
  return NextResponse.json({ budget_cents: getBudgetCents() });
}
