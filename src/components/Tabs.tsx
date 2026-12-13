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
  const [renamingId, setRenamingId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  async function commitRename(id: number) {
    const next = renameValue.trim();
    setRenamingId(null);
    if (next && next !== collections.find((c) => c.id === id)?.name) {
      await onRename(id, next.slice(0, 40));
    }
  }

  return (
    <div className="flex items-end gap-[3px] px-3 pt-3 text-[18px] overflow-x-auto select-none">
      <button
        type="button"
        className="tab"
        data-active={active === "all"}
        onClick={() => onSelect("all")}
        title="View every item across all lists (read-only for adding)"
      >
        ★ Everything <span className="opacity-60">({total})</span>
      </button>
      {collections.map((c) =>
        renamingId === c.id ? (
          <form
            key={c.id}
            className="tab flex items-center gap-1"
            data-active="true"
            onSubmit={async (e) => {
              e.preventDefault();
              await commitRename(c.id);
            }}
          >
            <input
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={() => void commitRename(c.id)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setRenamingId(null);
              }}
              className="chrome-in w-28 px-1 font-[inherit] text-[17px] outline-none"
              maxLength={40}
              aria-label="Rename list"
            />
            <button type="submit" className="chrome-btn px-2 text-[14px]">
              OK
            </button>
          </form>
        ) : (
          <button
            type="button"
            key={c.id}
            className="tab group"
            data-active={active === c.id}
            onClick={() => onSelect(c.id)}
          >
            {c.name} <span className="opacity-60">({counts[c.id] ?? 0})</span>
            <span
              role="button"
              tabIndex={0}
              aria-label={`Rename ${c.name}`}
              title="Rename list"
              className="ml-1 inline-block px-1 text-[14px] leading-none opacity-50 hover:opacity-100 hover:bg-[var(--win-blue)] hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                setRenamingId(c.id);
                setRenameValue(c.name);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  setRenamingId(c.id);
                  setRenameValue(c.name);
                }
              }}
            >
              ✎
            </span>
            {collections.length > 1 && (
              <span
                role="button"
                tabIndex={0}
                aria-label={`Delete tab ${c.name}`}
                className="ml-1 inline-block px-1 text-[14px] leading-none text-[#800] opacity-50 hover:opacity-100 hover:bg-[#800] hover:text-white"
                onClick={async (e) => {
                  e.stopPropagation();
                  if (window.confirm(`Delete "${c.name}" and the ${counts[c.id] ?? 0} item(s) in it?`)) {
                    await onDelete(c.id);
                  }
                }}
              >
                ×
              </span>
            )}
          </button>
        ),
      )}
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
            placeholder="list name"
            className="chrome-in w-32 px-1 font-[inherit] text-[17px] outline-none"
          />
          <button type="submit" className="chrome-btn px-2 text-[15px]">
            OK
          </button>
        </form>
      ) : (
        <button type="button" className="tab" onClick={() => setAdding(true)} title="New list">
          + New list
        </button>
      )}
    </div>
  );
}
