/** Saved look: preset palette + how wishlist cards are styled. */

export const DISPLAY_MODES = ["window", "museum", "bakery", "alt", "minimal", "cards", "garage"] as const;
export type DisplayMode = (typeof DISPLAY_MODES)[number];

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
    blurb: "wsshlist@mail — AOL / Win98 browser, gold shop windows.",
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
    id: "coquette",
    label: "Coquette",
    blurb: "wsshlist pâtisserie — striped awning, pastry case, ribbon nav.",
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
    id: "academia",
    label: "Academia",
    blurb: "Museum of Wsshlist — wood, brass, catalog drawers, gilt frames.",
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
    blurb: "Wsshlist Records — neon marquee, sticker nav, crates.",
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
    blurb: "Wsshlist Boutique — quiet type, no Win98 chrome.",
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
  {
    id: "cards",
    label: "Cards",
    blurb: "Wsshlist Cards — felt counter, top-loaders, foil sports cards.",
    display: "cards",
    swatch: ["#1b3d2f", "#c9a227", "#0b1f3a", "#f4efe0"],
    colors: {
      desk: "#1b3d2f",
      desk2: "#10261c",
      surface: "#0b1f3a",
      accent: "#c9a227",
      accent2: "#e8f0e4",
      gold: "#e8c76a",
      welcome: "#f4efe0",
    },
  },
  {
    id: "garage",
    label: "Garage",
    blurb: "Wsshlist Garage — pegboard, stencil type, workbench shelves.",
    display: "garage",
    swatch: ["#2a2a24", "#c45c26", "#6b7c3a", "#8a8f86"],
    colors: {
      desk: "#2a2a24",
      desk2: "#1a1a16",
      surface: "#3a3a32",
      accent: "#c45c26",
      accent2: "#6b7c3a",
      gold: "#8a8f86",
      welcome: "#e8e4d4",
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
    const display = DISPLAY_MODES.includes(j.display as DisplayMode) ? (j.display as DisplayMode) : base.display;
    return { presetId, display, colors };
  } catch {
    return { ...DEFAULT_APPEARANCE, colors: { ...DEFAULT_APPEARANCE.colors } };
  }
}

export function serializeAppearance(a: Appearance): string {
  return JSON.stringify(a);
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
  root.style.setProperty("--hot-pink", c.accent);
  root.style.setProperty("--accent", c.accent);
  root.style.setProperty("--baby-blue", c.accent2);
  root.style.setProperty("--gold", c.gold);
  root.style.setProperty("--welcome-text", c.welcome);
  root.style.setProperty("--aol-navy", c.welcome);
  root.style.setProperty("--night-2", c.surface);
}