import { NextResponse } from "next/server";
import { deleteCollection, listCollections, renameCollection } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  let body: { name?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const name = body.name?.trim().slice(0, 40);
  if (!name) return NextResponse.json({ error: "Give the tab a name." }, { status: 400 });
  const collection = renameCollection(id, name);
  if (!collection) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ collection });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  if (listCollections().length <= 1) {
    return NextResponse.json({ error: "Keep at least one tab." }, { status: 400 });
  }
  deleteCollection(id);
  return NextResponse.json({ ok: true });
}
