import { NextResponse } from "next/server";
import { createStore, listStores } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ stores: listStores() });
}

export async function POST(request: Request) {
  let body: { name?: string; url?: string; note?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  let urlRaw = body.url?.trim() ?? "";
  if (!urlRaw) return NextResponse.json({ error: "Paste a store link." }, { status: 400 });
  if (!/^https?:\/\//i.test(urlRaw)) urlRaw = `https://${urlRaw}`;

  let parsed: URL;
  try {
    parsed = new URL(urlRaw);
  } catch {
    return NextResponse.json({ error: "That doesn't look like a link." }, { status: 400 });
  }

  const host = parsed.hostname.replace(/^www\./i, "");
  const name = body.name?.trim().slice(0, 60) || host.split(".")[0]?.replace(/^./, (c) => c.toUpperCase()) || host;
  // Prefer the store homepage (origin), not a deep product page.
  const url = `${parsed.origin}/`;

  return NextResponse.json(
    { store: createStore({ name, url, note: body.note?.trim().slice(0, 200) || null }) },
    { status: 201 },
  );
}
