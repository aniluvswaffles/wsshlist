"use client";

import { useState, type FormEvent } from "react";
import { useAppearance } from "./ThemeProvider";

type Props = {
  busy: boolean;
  onSubmit: (url: string) => Promise<void>;
  /** Name of the list items will go into. Null when viewing Everything (can't add). */
  targetListName: string | null;
};

const LINES: Record<string, string[]> = {
  window: ["Dialing up…", "Fetching the page…", "Checking the price tag…", "Snapping a photo…", "Almost online…"],
  bakery: ["Warming the oven…", "Tying the ribbon…", "Dusting with sugar…", "Boxing the treat…"],
  museum: ["Accessioning…", "Checking the catalog…", "Lighting the gallery…", "Mounting the plaque…"],
  alt: ["Cueing the b-side…", "Flipping the crate…", "Stamping the sleeve…", "Dropping the needle…"],
  minimal: ["Saving…", "Fetching the listing…", "Almost there…"],
  cards: ["Ripping the pack…", "Sliding it in a sleeve…", "Checking comps…", "Penny sleeve first…"],
  garage: ["Pulling the ticket…", "Wiping the bench…", "Hanging it on the board…", "Torque spec…"],
};

function copyFor(display: string, list: string | null) {
  switch (display) {
    case "bakery":
      return {
        label: "Order",
        go: "Box it",
        placeholder: list
          ? `paste a link to add a treat to "${list}"`
          : "pick a tray tab below to add (Everything is view-only)",
        tip: (
          <>
            Tip: <strong>Everything</strong> is the whole bakery case. Click a tray to add new sweets there.
          </>
        ),
      };
    case "museum":
      return {
        label: "Accession",
        go: "Catalog",
        placeholder: list
          ? `paste a link to accession into "${list}"`
          : "select a gallery tab below to add (Everything is view-only)",
        tip: (
          <>
            Tip: <strong>Everything</strong> is the whole collection. Open a gallery to add works.
          </>
        ),
      };
    case "alt":
      return {
        label: "Drop",
        go: "Bin",
        placeholder: list
          ? `paste a URL into the "${list}" crate`
          : "pick a crate tab below to add (Everything is view-only)",
        tip: (
          <>
            Tip: <strong>Everything</strong> is the whole shop. Open a crate to file new finds.
          </>
        ),
      };
    case "minimal":
      return {
        label: "Link",
        go: "Add",
        placeholder: list ? `paste a product link for "${list}"` : "select a list to add items",
        tip: (
          <>
            <strong>Everything</strong> is read-only. Choose a list to add.
          </>
        ),
      };
    case "cards":
      return {
        label: "Pull",
        go: "Sleeve",
        placeholder: list
          ? `paste a link to add a single to "${list}"`
          : "pick a binder tab below to add (Everything is view-only)",
        tip: (
          <>
            Tip: <strong>Everything</strong> is the whole binder. Open a set to file new pulls.
          </>
        ),
      };
    case "garage":
      return {
        label: "Ticket",
        go: "Hang",
        placeholder: list
          ? `paste a link onto the "${list}" board`
          : "pick a bay tab below to add (Everything is view-only)",
        tip: (
          <>
            Tip: <strong>Everything</strong> is the whole shop. Open a bay to pin new parts.
          </>
        ),
      };
    default:
      return {
        label: "Address",
        go: "Go",
        placeholder: list
          ? `paste a product link to add it to "${list}"`
          : "select a list tab below to add items (Everything is view-only)",
        tip: (
          <>
            Tip: <strong>Everything</strong> shows all lists together. Click a list tab (or make one) to add new items
            there.
          </>
        ),
      };
  }
}

export function PasteBar({ busy, onSubmit, targetListName }: Props) {
  const { appearance } = useAppearance();
  const display = appearance.display;
  const [value, setValue] = useState("");
  const lines = LINES[display] ?? LINES.window!;
  const [line] = useState(() => lines[Math.floor(Math.random() * lines.length)]!);
  const canAdd = Boolean(targetListName);
  const copy = copyFor(display, targetListName);
  const y2k = display === "window";

  async function handle(e: FormEvent) {
    e.preventDefault();
    const v = value.trim();
    if (!v || busy || !canAdd) return;
    await onSubmit(v);
    setValue("");
  }

  return (
    <form onSubmit={handle} className="chrome-bar px-3 py-2">
      <div className="flex items-center gap-2">
        <label htmlFor="paste" className="whitespace-nowrap text-[18px]">
          {y2k ? (
            <>
              A<u>d</u>dress
            </>
          ) : (
            copy.label
          )}
        </label>
        <div className="chrome-in flex flex-1 items-center gap-2 px-2 py-1">
          <span className="inline-block h-4 w-4 shrink-0 rounded-sm bg-[conic-gradient(from_45deg,#ff4fb8,#8fd3ff,#c6ff5c,#ff4fb8)]" />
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
            placeholder={copy.placeholder}
            className="w-full bg-transparent font-[inherit] text-[20px] outline-none placeholder:opacity-50"
            autoComplete="off"
            spellCheck={false}
            disabled={busy || !canAdd}
          />
        </div>
        <button
          type="submit"
          disabled={busy || !value.trim() || !canAdd}
          className="chrome-btn px-4 py-1 text-[18px] disabled:opacity-50"
        >
          {busy ? "…" : copy.go}
        </button>
      </div>
      {!canAdd && <p className="mt-1 text-[16px] opacity-80">{copy.tip}</p>}
      {busy && (
        <div className="mt-2 flex items-center gap-3 text-[17px]">
          <div className="chrome-in h-[18px] flex-1 p-[2px]">
            <div className="dressing h-full w-full" />
          </div>
          <span className="whitespace-nowrap">{line}</span>
        </div>
      )}
    </form>
  );
}
