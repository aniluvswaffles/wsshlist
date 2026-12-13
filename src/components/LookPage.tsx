"use client";

import { useState } from "react";
import {
  APPEARANCE_PRESETS,
  COLOR_KEYS,
  appearanceFromPreset,
  type Appearance,
  type AppearanceColors,
  type DisplayMode,
} from "@/lib/appearance";
import { api } from "@/lib/api";
import { useAppearance } from "./ThemeProvider";
import { PageHeader } from "./PageHeader";

const DISPLAY_OPTIONS: { id: DisplayMode; label: string; hint: string }[] = [
  { id: "window", label: "AOL shop window", hint: "The only Win98 / AOL browser shell — wsshlist@mail" },
  { id: "museum", label: "Museum / library", hint: "Museum of Wsshlist — wood, brass, gilt frames" },
  { id: "bakery", label: "Bakery storefront", hint: "wsshlist pâtisserie — awning and pastry case" },
  { id: "alt", label: "Vinyl shop", hint: "Wsshlist Records — neon, stickers, crates" },
  { id: "minimal", label: "Soft boutique", hint: "Wsshlist Boutique — quiet header" },
  { id: "cards", label: "Sports card shop", hint: "Wsshlist Cards — felt, foil, top-loaders" },
  { id: "garage", label: "Garage / workshop", hint: "Wsshlist Garage — pegboard and workbench" },
];

const COLOR_LABELS: Record<keyof AppearanceColors, string> = {
  desk: "Desktop / page background",
  desk2: "Background (deep)",
  surface: "Main panel (wishlist area)",
  accent: "Accent (pink / primary)",
  accent2: "Second accent",
  gold: "Frame / highlight",
  welcome: "Banner text",
};

function MiniPreview({ presetId, display }: { presetId: string; display: DisplayMode }) {
  const p = APPEARANCE_PRESETS.find((x) => x.id === presetId);
  const c = p?.colors ?? APPEARANCE_PRESETS[0]!.colors;
  const chrome =
    display === "bakery"
      ? "repeating-linear-gradient(90deg,#ff6faf 0 16px,#fff 16px 32px)"
      : display === "museum"
        ? "linear-gradient(90deg,#5c4033,#c4a574,#5c4033)"
        : display === "alt"
          ? "linear-gradient(90deg,#111,#ff2a4d,#111)"
          : display === "minimal"
            ? c.surface
            : display === "cards"
              ? "linear-gradient(90deg,#10261c,#c9a227,#10261c)"
              : display === "garage"
                ? "repeating-linear-gradient(90deg,#3a3a32 0 10px,#2a2a24 10px 20px)"
                : "linear-gradient(90deg,#000080,#1084d0)";
  return (
    <div
      className="pointer-events-none h-24 w-full overflow-hidden rounded-sm border border-black/20"
      style={{ background: `linear-gradient(180deg, ${c.desk}, ${c.desk2})` }}
    >
      <div className="h-3 w-full" style={{ background: chrome }} />
      <div className="m-2 flex gap-2 justify-center">
        <div
          className={`h-14 w-10 shrink-0 overflow-hidden ${
            display === "bakery" ? "rounded-xl border-2 border-pink-300" : display === "minimal" ? "rounded bg-white shadow" : ""
          }`}
          style={{
            background:
              display === "museum"
                ? `linear-gradient(135deg, ${c.gold}, #5c4033)`
                : display === "alt"
                  ? "#111"
                  : `linear-gradient(135deg, ${c.gold}, #9a7a2a)`,
            padding: display === "museum" ? 3 : display === "window" ? 2 : 0,
          }}
        >
          <div className="h-full w-full bg-[#334]" />
        </div>
        <div
          className={`h-14 w-10 shrink-0 overflow-hidden ${
            display === "bakery" ? "rounded-xl border-2 border-pink-300" : ""
          }`}
          style={{
            background: display === "alt" ? "#1a1a1a" : `linear-gradient(135deg, ${c.gold}, #9a7a2a)`,
            padding: 2,
          }}
        >
          <div className="h-full w-full bg-[#556]" />
        </div>
      </div>
    </div>
  );
}

export function LookPage() {
  const { appearance, setAppearanceLocal, refresh } = useAppearance();
  const [draft, setDraft] = useState<Appearance>(() => ({
    ...appearance,
    colors: { ...appearance.colors },
  }));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function pickPreset(id: string) {
    const next = appearanceFromPreset(id);
    setDraft(next);
    setAppearanceLocal(next);
    setSaved(false);
  }

  function updateColor(key: keyof AppearanceColors, value: string) {
    const next: Appearance = {
      ...draft,
      presetId: "custom",
      colors: { ...draft.colors, [key]: value },
    };
    setDraft(next);
    setAppearanceLocal(next);
    setSaved(false);
  }

  function updateDisplay(display: DisplayMode) {
    const next = { ...draft, display };
    setDraft(next);
    setAppearanceLocal(next);
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    await api("/api/appearance", { method: "PUT", body: JSON.stringify(draft) });
    await refresh();
    setSaving(false);
    setSaved(true);
  }

  return (
    <div className="flex flex-col min-h-0 flex-1">
      <PageHeader
        title="Look & feel"
        subtitle="Each preset restyles the whole venue — chrome, type, and cards. Only Y2K keeps AOL."
      />
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <section className="mb-8">
          <h2 className="page-heading mb-3 text-[22px] font-bold">Preset palettes</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {APPEARANCE_PRESETS.map((p) => {
              const active = draft.presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => pickPreset(p.id)}
                  className={`chrome-panel text-left p-3 transition-transform hover:-translate-y-0.5 ${
                    active ? "outline outline-2 outline-[var(--hot-pink)]" : ""
                  }`}
                >
                  <MiniPreview presetId={p.id} display={p.display} />
                  <div className="mt-2 flex gap-1">
                    {p.swatch.map((s) => (
                      <span key={s} className="inline-block h-4 w-4 border border-black/30" style={{ background: s }} />
                    ))}
                  </div>
                  <div className="mt-2 font-bold text-[20px]">{p.label}</div>
                  <p className="mt-1 text-[16px] leading-snug opacity-90">{p.blurb}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mb-8 grid gap-4 lg:grid-cols-2">
          <div className="chrome-panel p-4">
            <h2 className="mb-3 text-[22px] font-bold">Venue / display style</h2>
            <p className="mb-3 text-[16px] opacity-90">
              This switches the entire shell (header, nav, paste bar) plus how cards look.
            </p>
            <div className="grid gap-2">
              {DISPLAY_OPTIONS.map((opt) => (
                <label key={opt.id} className="chrome-in flex cursor-pointer items-start gap-2 p-2">
                  <input
                    type="radio"
                    name="display"
                    className="mt-1"
                    checked={draft.display === opt.id}
                    onChange={() => updateDisplay(opt.id)}
                  />
                  <span>
                    <span className="font-bold">{opt.label}</span>
                    <span className="block text-[15px] opacity-80">{opt.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="chrome-panel p-4">
            <h2 className="mb-3 text-[22px] font-bold">Custom colors</h2>
            <p className="mb-3 text-[16px] opacity-90">Tweak any swatch — saves as a custom theme.</p>
            <div className="grid gap-2">
              {COLOR_KEYS.map((key) => (
                <label key={key} className="grid grid-cols-[1fr_auto] items-center gap-2 text-[16px]">
                  <span>{COLOR_LABELS[key]}</span>
                  <input
                    type="color"
                    value={draft.colors[key]}
                    onChange={(e) => updateColor(key, e.target.value)}
                    className="h-9 w-14 cursor-pointer border border-[var(--win-dark)] bg-white p-0"
                  />
                </label>
              ))}
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="chrome-btn px-6 py-2 font-bold" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save look"}
          </button>
          {saved && <span className="text-[var(--lime)] text-[18px] font-bold">Saved — enjoy your new window!</span>}
          <button
            type="button"
            className="chrome-btn px-4 py-2"
            onClick={() => {
              const y2k = appearanceFromPreset("y2k");
              setDraft(y2k);
              setAppearanceLocal(y2k);
              setSaved(false);
            }}
          >
            Reset to Y2K
          </button>
        </div>
      </div>
    </div>
  );
}