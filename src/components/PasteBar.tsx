"use client";

import { useState, type FormEvent } from "react";

type Props = {
  busy: boolean;
  onSubmit: (url: string) => Promise<void>;
  tabName: string;
};

const LOADING_LINES = [
  "Dressing the mannequin…",
  "Polishing the glass…",
  "Checking the price tag…",
  "Adjusting the spotlight…",
  "Steaming the hem…",
];

export function PasteBar({ busy, onSubmit, tabName }: Props) {
  const [value, setValue] = useState("");
  const [line] = useState(() => LOADING_LINES[Math.floor(Math.random() * LOADING_LINES.length)]);

  async function handle(e: FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v || busy) return;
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
          <span className="inline-block h-4 w-4 shrink-0 bg-[conic-gradient(from_45deg,#ffd1ec,#8fd3ff,#c6ff5c,#ffd1ec)] rounded-sm" />
          <input
            id="paste"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onPaste={(e) => {
              // Paste-and-go: the only thing you should have to do.
              const text = e.clipboardData.getData("text");
              if (/^https?:\/\//i.test(text.trim()) && !busy) {
                e.preventDefault();
                setValue(text);
                void onSubmit(text.trim()).then(() => setValue(""));
              }
            }}
            placeholder={`paste a product link to add it to "${tabName}"`}
            className="w-full bg-transparent font-[inherit] text-[20px] outline-none placeholder:text-[#777]"
            autoComplete="off"
            spellCheck={false}
            disabled={busy}
          />
        </div>
        <button type="submit" disabled={busy || !value.trim()} className="bevel-out px-4 py-1 text-[18px] disabled:text-[#808080]">
          {busy ? "…" : "Go"}
        </button>
      </div>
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
