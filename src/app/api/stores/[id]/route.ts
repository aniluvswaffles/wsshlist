import { NextResponse } from "next/server";
import { deleteStore, listStores, updateStore } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  if (!listStores().some((s) => s.id === id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  let body: { name?: string; url?: string; note?: string | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const patch: { name?: string; url?: string; note?: string | null } = {};
  if (typeof body.name === "string" && body.name.trim()) patch.name = body.name.trim().slice(0, 60);
  if (typeof body.url === "string" && body.url.trim()) {
    let u = body.url.trim();
    if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
    try {
      patch.url = new URL(u).toString();
    } catch {
      return NextResponse.json({ error: "Bad URL" }, { status: 400 });
    }
  }
  if (body.note === null) patch.note = null;
  else if (typeof body.note === "string") patch.note = body.note.slice(0, 200);
  return NextResponse.json({ store: updateStore(id, patch) });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  deleteStore(Number((await params).id));
  return NextResponse.json({ ok: true });
}
