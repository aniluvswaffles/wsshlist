import { NextResponse } from "next/server";
import { pickRandomItem } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const starredOnly = new URL(request.url).searchParams.get("starred") === "1";
  const item = pickRandomItem(starredOnly);
  if (!item) {
    return NextResponse.json(
      { error: starredOnly ? "Star something first." : "Your window is empty — paste a link first." },
      { status: 404 },
    );
  }
  return NextResponse.json({ item });
}
