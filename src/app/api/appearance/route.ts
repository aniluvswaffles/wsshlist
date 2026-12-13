import { NextResponse } from "next/server";
import { getSetting, setSetting } from "@/lib/db";
import {
  parseAppearance,
  serializeAppearance,
  type Appearance,
  type DisplayMode,
  COLOR_KEYS,
  type AppearanceColors,
} from "@/lib/appearance";

const KEY = "appearance";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ appearance: parseAppearance(getSetting(KEY)) });
}

export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const incoming = body as Partial<Appearance>;
  const current = parseAppearance(getSetting(KEY));
  const presetId = typeof incoming.presetId === "string" ? incoming.presetId.slice(0, 32) : current.presetId;
  const display = (["window", "garage", "museum", "bakery", "vinyl", "alt", "minimal"] as const).includes(incoming.display as DisplayMode)
    ? (incoming.display as DisplayMode)
    : current.display;

  const colors: AppearanceColors = { ...current.colors };
  if (incoming.colors && typeof incoming.colors === "object") {
    for (const k of COLOR_KEYS) {
      const v = (incoming.colors as AppearanceColors)[k];
      if (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v)) colors[k] = v;
    }
  }

  const appearance: Appearance = { presetId, display, colors };
  setSetting(KEY, serializeAppearance(appearance));
  return NextResponse.json({ appearance });
}