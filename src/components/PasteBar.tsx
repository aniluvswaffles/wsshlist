"use client";

import { useState, type FormEvent } from "react";

type Props = {
  busy: boolean;
  onSubmit: (url: string) => Promise<void>;
  /** Name of the list items will go into. Null when viewing Everything (can't add). */
  targetListName: string | null;
};

const LOADING_LINES = [
  "Dialing up…",
  "Fetching the page…",
  "Checking the price tag…",
  "Snapping a photo…",
  "Almost online…",
];

export function PasteBar({ busy, onSubmit, targetListName }: Props) {
  const [value, setValue] = useState("");
  const [line] = useState(() => LOADING_LINES[Math.floor(Math.random() * LOADING_LINES.length)]);
  const canAdd = Boolean(targetListName);

  async function handle(e: FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v || busy || !canAdd) return;
    await onSubmit(v);
    setValue("");
  }

  return (
    <form onSubmit={handle} className="bg-[var(--win-gray)] text-black px-2 py-2 border-y border-[var(--win-dark)]">
      <div className="flex items-center gap-2">
        <label htmlFor="paste" className="text-[18px] whitespace-nowrap">
          A<u>d</u>dress
        </label>
        <div className="bevel-in flex flex-1 items-center gap-2 px-2 py-1">
          <span className="inline-block h-4 w-4 shrink-0 bg-[conic-gradient(from_45deg,#ff4fb8,#8fd3ff,#c6ff5c,#ff4fb8)] rounded-sm" />
          <input
            id="paste"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onPaste={(e) => {
              if (!canAdd || busy) return;
              const text = e.clipboardData.getData("text");
              if (/^https?:\/\//i.test(text.trim())) {
                e.preventDefault();
                setValue(text);
                void onSubmit(text.trim()).then(() => setValue(""));
              }
            }}
            placeholder={
              canAdd
                ? `paste a product link to add it to "${targetListName}"`
                : "select a list tab below to add items (Everything is view-only)"
            }
            className="w-full bg-transparent font-[inherit] text-[20px] outline-none placeholder:text-[#777]"
            autoComplete="off"
            spellCheck={false}
            disabled={busy || !canAdd}
          />
        </div>
        <button
          type="submit"
          disabled={busy || !value.trim() || !canAdd}
          className="bevel-out px-4 py-1 text-[18px] disabled:text-[#808080]"
        >
          {busy ? "…" : "Go"}
        </button>
      </div>
      {!canAdd && (
        <p className="mt-1 text-[16px] text-[#000080]">
          Tip: <strong>Everything</strong> shows all lists together. Click a list tab (or make one) to add new items there.
        </p>
      )}
      {busy && (
        <div className="mt-2 flex items-center gap-3 text-[17px]">
          <div className="bevel-in h-[18px] flex-1 p-[2px]">
            <div className="dressing h-full w-full" />
          </div>
          <span className="whitespace-nowrap">{line}</span>
        </div>
      )}
    </form>
  );
}
