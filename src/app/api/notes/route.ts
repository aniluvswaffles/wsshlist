import { NextResponse } from "next/server";
import { createNote, listNotes } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ notes: listNotes() });
}

export async function POST(request: Request) {
  let body: { title?: string; body?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const title = body.title?.trim().slice(0, 80) || "Untitled note";
  return NextResponse.json({ note: createNote(title, body.body?.slice(0, 5000) ?? "") }, { status: 201 });
}
