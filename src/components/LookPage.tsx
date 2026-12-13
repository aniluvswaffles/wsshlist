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
  { id: "window", label: "Shop window", hint: "Gold frames & spotlight (Y2K classic)" },
  { id: "museum", label: "Museum", hint: "Gilt frames & gallery plaques" },
  { id: "bakery", label: "Bakery case", hint: "Pastel trays & ribbon tags" },
  { id: "alt", label: "Alt rack", hint: "Dark wall, torn labels, neon" },
  { id: "minimal", label: "Minimal", hint: "Flat cards, soft shadow" },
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
  return (
    <div
      className="pointer-events-none h-24 w-full overflow-hidden rounded-sm border border-black/20"
      style={{ background: `linear-gradient(180deg, ${c.desk}, ${c.desk2})` }}
      data-display-preview={display}
    >
      <div className="m-2 flex gap-2 justify-center pt-1">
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
    <div className="flex flex-col min-h-0 flex-1 text-white">
      <PageHeader title="Look & feel" subtitle="Pick a vibe — colors and how your wishlist items show up." />
      <div className="flex-1 overflow-y-auto p-4 md:p-6">
        <section className="mb-8">
          <h2 className="mb-3 text-[22px] font-bold pixel-shadow-light">Preset palettes</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {APPEARANCE_PRESETS.map((p) => {
              const active = draft.presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => pickPreset(p.id)}
                  className={`bevel-out text-left text-black p-3 transition-transform hover:-translate-y-0.5 ${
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
          <div className="bevel-out p-4 text-black">
            <h2 className="mb-3 text-[22px] font-bold">Item display style</h2>
            <p className="mb-3 text-[16px] opacity-90">
              This changes how cards look on Window, Stars, and Surprise — not just the colors.
            </p>
            <div className="grid gap-2">
              {DISPLAY_OPTIONS.map((opt) => (
                <label key={opt.id} className="flex cursor-pointer items-start gap-2 bevel-in bg-white p-2">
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

          <div className="bevel-out p-4 text-black">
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
          <button type="button" className="bevel-out px-6 py-2 font-bold text-black" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save look"}
          </button>
          {saved && <span className="text-[var(--lime)] text-[18px] font-bold">Saved — enjoy your new window!</span>}
          <button
            type="button"
            className="bevel-out px-4 py-2 text-black"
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