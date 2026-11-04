import { NextResponse } from "next/server";
import { deleteNote, listNotes, updateNote } from "@/lib/db";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Ctx) {
  const id = Number((await params).id);
  if (!listNotes().some((n) => n.id === id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  let body: { title?: string; body?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const patch: { title?: string; body?: string } = {};
  if (typeof body.title === "string") patch.title = body.title.trim().slice(0, 80) || "Untitled note";
  if (typeof body.body === "string") patch.body = body.body.slice(0, 5000);
  return NextResponse.json({ note: updateNote(id, patch) });
}

export async function DELETE(_request: Request, { params }: Ctx) {
  deleteNote(Number((await params).id));
  return NextResponse.json({ ok: true });
}
