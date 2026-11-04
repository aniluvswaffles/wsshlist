"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Note } from "@/lib/db";
import { PageHeader } from "./PageHeader";

export function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api<{ notes: Note[] }>("/api/notes").then((r) => {
      setNotes(r.notes);
      setLoaded(true);
      if (r.notes[0]) select(r.notes[0]);
    });
  }, []);

  function select(note: Note) {
    setActiveId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setDirty(false);
  }

  async function create() {
    const res = await api<{ note: Note }>("/api/notes", {
      method: "POST",
      body: JSON.stringify({ title: "New note", body: "" }),
    });
    setNotes((prev) => [res.note, ...prev]);
    select(res.note);
  }

  async function save() {
    if (activeId == null) return;
    const res = await api<{ note: Note }>(`/api/notes/${activeId}`, {
      method: "PATCH",
      body: JSON.stringify({ title, body }),
    });
    setNotes((prev) => prev.map((n) => (n.id === activeId ? res.note : n)));
    setDirty(false);
  }

  async function remove() {
    if (activeId == null) return;
    if (!window.confirm("Delete this note?")) return;
    await api(`/api/notes/${activeId}`, { method: "DELETE" });
    const next = notes.filter((n) => n.id !== activeId);
    setNotes(next);
    if (next[0]) select(next[0]);
    else {
      setActiveId(null);
      setTitle("");
      setBody("");
    }
  }

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <PageHeader
        title="Notes"
        subtitle="Sizes, coupons, “ask mom about this,” whatever — sticky notes for your haul."
      />
      <div className="flex flex-1 min-h-0">
        <aside className="w-[220px] shrink-0 border-r border-[var(--win-dark)] bg-[var(--win-gray)] text-black flex flex-col">
          <div className="p-2 border-b border-[var(--win-dark)]">
            <button type="button" className="bevel-out w-full py-1 text-[17px]" onClick={create}>
              + New note
            </button>
          </div>
          <ul className="flex-1 overflow-auto text-[17px]">
            {!loaded && <li className="px-3 py-2 opacity-60">Loading…</li>}
            {loaded && notes.length === 0 && <li className="px-3 py-2 opacity-60">No notes yet.</li>}
            {notes.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => select(n)}
                  className={`w-full truncate px-3 py-2 text-left hover:bg-[var(--win-blue)] hover:text-white ${
                    n.id === activeId ? "bg-[var(--win-blue)] text-white" : ""
                  }`}
                >
                  {n.title || "Untitled"}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="flex flex-1 flex-col bg-[#fff8ea] text-black min-w-0">
          {activeId == null ? (
            <p className="m-auto text-[18px] opacity-60">Pick a note or create one.</p>
          ) : (
            <>
              <div className="flex items-center gap-2 border-b border-[var(--win-dark)] bg-[var(--win-gray)] px-3 py-2">
                <input
                  className="bevel-in flex-1 px-2 py-1 font-[inherit] text-[20px] outline-none"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setDirty(true);
                  }}
                />
                <button type="button" className="bevel-out px-3 py-1 text-[17px] disabled:text-[#808080]" onClick={save} disabled={!dirty}>
                  Save
                </button>
                <button type="button" className="bevel-out px-3 py-1 text-[17px] text-[#800]" onClick={remove}>
                  Delete
                </button>
              </div>
              <textarea
                className="flex-1 resize-none bg-transparent p-4 font-[inherit] text-[20px] leading-relaxed outline-none"
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  setDirty(true);
                }}
                placeholder="Write anything — size charts, sale dates, gift ideas…"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
