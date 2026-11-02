import { NextResponse } from "next/server";
import { createCollection, listCollections } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ collections: listCollections() });
}

export async function POST(request: Request) {
  let body: { name?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const name = body.name?.trim().slice(0, 40);
  if (!name) return NextResponse.json({ error: "Give the tab a name." }, { status: 400 });
  return NextResponse.json({ collection: createCollection(name) }, { status: 201 });
}
