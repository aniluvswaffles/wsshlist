/** Saved look: preset palette + how wishlist cards are styled. */

export type DisplayMode = "window" | "garage" | "museum" | "bakery" | "vinyl" | "alt" | "minimal";

export type AppearanceColors = {
  desk: string;
  desk2: string;
  surface: string;
  accent: string;
  accent2: string;
  gold: string;
  welcome: string;
};

export type Appearance = {
  presetId: string;
  display: DisplayMode;
  colors: AppearanceColors;
};

export const COLOR_KEYS: (keyof AppearanceColors)[] = [
  "desk",
  "desk2",
  "surface",
  "accent",
  "accent2",
  "gold",
  "welcome",
];

export type AppearancePreset = {
  id: string;
  label: string;
  blurb: string;
  display: DisplayMode;
  swatch: string[];
  colors: AppearanceColors;
};

export const APPEARANCE_PRESETS: AppearancePreset[] = [
  {
    id: "y2k",
    label: "Y2K",
    blurb: "Gold window displays — the classic wsshlist look.",
    display: "window",
    swatch: ["#3a6ea5", "#ff4fb8", "#e8c76a", "#8fd3ff"],
    colors: {
      desk: "#3a6ea5",
      desk2: "#2a5080",
      surface: "#0a2a5a",
      accent: "#ff4fb8",
      accent2: "#8fd3ff",
      gold: "#e8c76a",
      welcome: "#003399",
    },
  },
  {
    id: "garage",
    label: "Garage",
    blurb: "Chrome, racing red, and a showroom-ready automotive display.",
    display: "garage",
    swatch: ["#171c22", "#b21f2d", "#aebac4", "#e7c96a"],
    colors: {
      desk: "#303943",
      desk2: "#171c22",
      surface: "#202830",
      accent: "#d43b43",
      accent2: "#aebac4",
      gold: "#d9b85f",
      welcome: "#602027",
    },
  },
  {
    id: "coquette",
    label: "Coquette",
    blurb: "Pastel bakery case — ribbons, blush, and frosting.",
    display: "bakery",
    swatch: ["#ffd6e8", "#ff8ec8", "#fff5f8", "#f9c4d8"],
    colors: {
      desk: "#ffd6e8",
      desk2: "#f5a8c8",
      surface: "#fff0f6",
      accent: "#ff6faf",
      accent2: "#ffc8e0",
      gold: "#ffb8d4",
      welcome: "#9d3d6a",
    },
  },
  {
    id: "vinyls",
    label: "Vinyls",
    blurb: "Warm record-shop wood, crate labels, and album sleeves.",
    display: "vinyl",
    swatch: ["#38271e", "#8d452f", "#e7c88e", "#32231e"],
    colors: {
      desk: "#5b3828",
      desk2: "#38271e",
      surface: "#241a17",
      accent: "#b3543b",
      accent2: "#e7c88e",
      gold: "#d5a856",
      welcome: "#5c3025",
    },
  },
  {
    id: "academia",
    label: "Academia",
    blurb: "Museum walls and gilt frames — quiet gallery energy.",
    display: "museum",
    swatch: ["#2c2419", "#5c4033", "#f4efe6", "#8b7355"],
    colors: {
      desk: "#3d3428",
      desk2: "#2c2419",
      surface: "#1a1610",
      accent: "#8b7355",
      accent2: "#c4a574",
      gold: "#c9a44a",
      welcome: "#4a3728",
    },
  },
  {
    id: "alternative",
    label: "Alternative",
    blurb: "Dark room, torn edges, neon accents.",
    display: "alt",
    swatch: ["#0d0d0d", "#ff2a4d", "#1a1a1a", "#c0ff00"],
    colors: {
      desk: "#121212",
      desk2: "#0a0a0a",
      surface: "#1e1e1e",
      accent: "#ff2a4d",
      accent2: "#c0ff00",
      gold: "#666666",
      welcome: "#ff2a4d",
    },
  },
  {
    id: "soft",
    label: "Soft web",
    blurb: "Clean cards on a calm gradient — minimal chrome.",
    display: "minimal",
    swatch: ["#e8ecf4", "#6b7fd7", "#ffffff", "#a8b4e8"],
    colors: {
      desk: "#dce3f5",
      desk2: "#c5d0eb",
      surface: "#f6f8fc",
      accent: "#6b7fd7",
      accent2: "#a8b4e8",
      gold: "#e8c76a",
      welcome: "#3d4a7a",
    },
  },
];

export const DEFAULT_APPEARANCE: Appearance = {
  presetId: "y2k",
  display: "window",
  colors: { ...APPEARANCE_PRESETS[0]!.colors },
};

export function presetById(id: string): AppearancePreset | undefined {
  return APPEARANCE_PRESETS.find((p) => p.id === id);
}

export function appearanceFromPreset(presetId: string): Appearance {
  const p = presetById(presetId);
  if (!p) return { ...DEFAULT_APPEARANCE };
  return { presetId: p.id, display: p.display, colors: { ...p.colors } };
}

export function parseAppearance(raw: string | null): Appearance {
  if (!raw) return { ...DEFAULT_APPEARANCE, colors: { ...DEFAULT_APPEARANCE.colors } };
  try {
    const j = JSON.parse(raw) as Partial<Appearance>;
    const presetId = j.presetId ?? "y2k";
    const base = presetId === "custom" ? DEFAULT_APPEARANCE : appearanceFromPreset(presetId);
    const colors = { ...base.colors };
    if (j.colors && typeof j.colors === "object") {
      for (const k of COLOR_KEYS) {
        const v = (j.colors as AppearanceColors)[k];
        if (typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v)) colors[k] = v;
      }
    }
    const display = (["window", "garage", "museum", "bakery", "vinyl", "alt", "minimal"] as const).includes(j.display as DisplayMode)
      ? (j.display as DisplayMode)
      : base.display;
    return { presetId, display, colors };
  } catch {
    return { ...DEFAULT_APPEARANCE, colors: { ...DEFAULT_APPEARANCE.colors } };
  }
}

export function serializeAppearance(a: Appearance): string {
  return JSON.stringify(a);
}

function readableTextColor(surface: string): "#111" | "#fff" {
  const hex = surface.slice(1);
  const value = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  if (!/^[\da-f]{6}$/i.test(value)) return "#fff";
  const channels = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16) / 255);
  const luminance = channels
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce((sum, channel, i) => sum + channel * [0.2126, 0.7152, 0.0722][i]!, 0);
  return luminance > 0.179 ? "#111" : "#fff";
}

/** Push theme tokens onto `<html>` for CSS to consume. */
export function applyAppearanceToDocument(a: Appearance): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = a.presetId === "custom" ? "custom" : a.presetId;
  root.dataset.display = a.display;
  const c = a.colors;
  root.style.setProperty("--desk", c.desk);
  root.style.setProperty("--desk-2", c.desk2);
  root.style.setProperty("--surface", c.surface);
  root.style.setProperty("--surface-text", readableTextColor(c.surface));
  root.style.setProperty("--hot-pink", c.accent);
  root.style.setProperty("--accent", c.accent);
  root.style.setProperty("--baby-blue", c.accent2);
  root.style.setProperty("--gold", c.gold);
  root.style.setProperty("--welcome-text", c.welcome);
  root.style.setProperty("--aol-navy", c.welcome);
  root.style.setProperty("--night-2", c.surface);
}