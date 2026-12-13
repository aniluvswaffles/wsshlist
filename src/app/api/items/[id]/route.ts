import { NextResponse } from "next/server";
import { deleteItem, getItem, updateItem, type ItemPatch } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  if (!getItem(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const patch: ItemPatch = {};
  if (typeof body.title === "string" && body.title.trim()) patch.title = body.title.trim().slice(0, 200);
  if (body.price === null) patch.price = null;
  else if (typeof body.price === "number" && Number.isFinite(body.price)) patch.price = Math.round(body.price);
  if (typeof body.currency === "string" && /^[A-Z]{3}$/.test(body.currency)) patch.currency = body.currency;
  if (body.image_url === null) patch.image_url = null;
  else if (typeof body.image_url === "string" && /^https?:\/\//i.test(body.image_url)) patch.image_url = body.image_url.trim();
  if (typeof body.collection_id === "number") patch.collection_id = body.collection_id;
  if (typeof body.store === "string" && body.store.trim()) patch.store = body.store.trim().slice(0, 80);
  if (typeof body.starred === "boolean") patch.starred = body.starred ? 1 : 0;
  else if (body.starred === 0 || body.starred === 1) patch.starred = body.starred;
  if (body.note === null) patch.note = null;
  else if (typeof body.note === "string") patch.note = body.note.slice(0, 2000);

  return NextResponse.json({ item: updateItem(id, patch) });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  deleteItem(id);
  return NextResponse.json({ ok: true });
}
