"use client";

import { useState } from "react";
import type { Collection } from "@/lib/db";

type Props = {
  collections: Collection[];
  active: number | "all";
  counts: Record<number, number>;
  onSelect: (id: number | "all") => void;
  onCreate: (name: string) => Promise<void>;
  onRename: (id: number, name: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function Tabs({ collections, active, counts, onSelect, onCreate, onRename, onDelete }: Props) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <div className="flex items-end gap-[3px] px-3 pt-3 text-[18px] overflow-x-auto select-none">
      <button className="tab" data-active={active === "all"} onClick={() => onSelect("all")}>
        ★ Everything <span className="opacity-60">({total})</span>
      </button>
      {collections.map((c) => (
        <button
          key={c.id}
          className="tab group"
          data-active={active === c.id}
          onClick={() => onSelect(c.id)}
          onDoubleClick={async () => {
            const next = window.prompt("Rename this tab:", c.name);
            if (next && next.trim() && next.trim() !== c.name) await onRename(c.id, next.trim());
          }}
          title="Double-click to rename"
        >
          {c.name} <span className="opacity-60">({counts[c.id] ?? 0})</span>
          {active === c.id && collections.length > 1 && (
            <span
              role="button"
              aria-label={`Delete tab ${c.name}`}
              className="ml-2 inline-block px-1 text-[14px] leading-none text-[#800] hover:bg-[#800] hover:text-white"
              onClick={async (e) => {
                e.stopPropagation();
                if (window.confirm(`Delete "${c.name}" and the ${counts[c.id] ?? 0} item(s) in it?`)) await onDelete(c.id);
              }}
            >
              ×
            </span>
          )}
        </button>
      ))}
      {adding ? (
        <form
          className="tab flex items-center gap-1"
          onSubmit={async (e) => {
            e.preventDefault();
            if (name.trim()) await onCreate(name.trim());
            setName("");
            setAdding(false);
          }}
        >
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => {
              if (!name.trim()) setAdding(false);
            }}
            placeholder="tab name"
            className="bevel-in w-32 px-1 font-[inherit] text-[17px] outline-none"
          />
          <button type="submit" className="bevel-out px-2 text-[15px]">
            OK
          </button>
        </form>
      ) : (
        <button className="tab" onClick={() => setAdding(true)} title="New tab">
          + New tab
        </button>
      )}
    </div>
  );
}
