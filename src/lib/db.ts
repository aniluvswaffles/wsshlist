import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

export type Collection = {
  id: number;
  name: string;
  sort: number;
};

export type Item = {
  id: number;
  collection_id: number;
  url: string;
  store: string;
  title: string;
  price: number | null; // cents
  currency: string;
  image_url: string | null;
  image_candidates: string[];
  starred: number;
  note: string | null;
  created_at: string;
  sort: number;
};

export type Store = {
  id: number;
  name: string;
  url: string;
  note: string | null;
  color: string;
  created_at: string;
  sort: number;
};

export type Note = {
  id: number;
  title: string;
  body: string;
  created_at: string;
  updated_at: string;
};

type ItemRow = Omit<Item, "image_candidates"> & { image_candidates: string };

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "window-shop.db");

const STORE_COLORS = ["#ff4fb8", "#8fd3ff", "#c6ff5c", "#e8c76a", "#b88bff", "#ff9a5c", "#5cffd9", "#ff5c5c"];

declare global {
  var __windowShopDb: Database.Database | undefined;
}

function open(): Database.Database {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS collections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      collection_id INTEGER NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      store TEXT NOT NULL,
      title TEXT NOT NULL,
      price INTEGER,
      currency TEXT NOT NULL DEFAULT 'USD',
      image_url TEXT,
      image_candidates TEXT NOT NULL DEFAULT '[]',
      starred INTEGER NOT NULL DEFAULT 0,
      note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_items_collection ON items(collection_id);
    CREATE TABLE IF NOT EXISTS stores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      note TEXT,
      color TEXT NOT NULL DEFAULT '#ff4fb8',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  migrate(db);
  db.pragma("foreign_keys = ON");
  const count = db.prepare("SELECT COUNT(*) AS n FROM collections").get() as { n: number };
  if (count.n === 0) {
    db.prepare("INSERT INTO collections (name, sort) VALUES (?, 0)").run("Wishlist");
  }
  seedDefaultStores(db);
  return db;
}

function columnExists(db: Database.Database, table: string, column: string): boolean {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return cols.some((c) => c.name === column);
}

function migrate(db: Database.Database): void {
  if (!columnExists(db, "items", "starred")) {
    db.exec("ALTER TABLE items ADD COLUMN starred INTEGER NOT NULL DEFAULT 0");
  }
  if (!columnExists(db, "items", "note")) {
    db.exec("ALTER TABLE items ADD COLUMN note TEXT");
  }
}

const DEFAULT_STORES: Array<{ name: string; url: string; note: string }> = [
  { name: "Urban Outfitters", url: "https://www.urbanoutfitters.com/", note: "Paste product links — photos may need a touch-up" },
  { name: "Princess Polly", url: "https://us.princesspolly.com/", note: "Shopify — auto-scrapes cleanly" },
  { name: "Oh Polly", url: "https://www.ohpolly.com/", note: "Shopify — auto-scrapes cleanly" },
  { name: "Amazon", url: "https://www.amazon.com/", note: "Works via browser scrape" },
  { name: "Target", url: "https://www.target.com/", note: "Works via browser scrape" },
  { name: "Hollister", url: "https://www.hollisterco.com/", note: "Works via browser scrape" },
  { name: "Free People", url: "https://www.freepeople.com/", note: "URBN family" },
  { name: "Nordstrom", url: "https://www.nordstrom.com/", note: "Department store" },
];

function seedDefaultStores(db: Database.Database): void {
  const n = db.prepare("SELECT COUNT(*) AS n FROM stores").get() as { n: number };
  if (n.n > 0) return;
  const insert = db.prepare(
    "INSERT INTO stores (name, url, note, color, sort) VALUES (@name, @url, @note, @color, @sort)",
  );
  DEFAULT_STORES.forEach((s, i) => {
    insert.run({ ...s, color: STORE_COLORS[i % STORE_COLORS.length], sort: i });
  });
}

export function getDb(): Database.Database {
  if (!globalThis.__windowShopDb) {
    globalThis.__windowShopDb = open();
  }
  return globalThis.__windowShopDb;
}

function parseItem(row: ItemRow): Item {
  let candidates: string[] = [];
  try {
    candidates = JSON.parse(row.image_candidates);
  } catch {
    candidates = [];
  }
  return { ...row, image_candidates: candidates, starred: row.starred ? 1 : 0 };
}

// Collections -------------------------------------------------------------

export function listCollections(): Collection[] {
  return getDb()
    .prepare("SELECT * FROM collections ORDER BY sort, id")
    .all() as Collection[];
}

export function createCollection(name: string): Collection {
  const db = getDb();
  const max = db.prepare("SELECT COALESCE(MAX(sort), -1) AS m FROM collections").get() as { m: number };
  const info = db.prepare("INSERT INTO collections (name, sort) VALUES (?, ?)").run(name, max.m + 1);
  return db.prepare("SELECT * FROM collections WHERE id = ?").get(info.lastInsertRowid) as Collection;
}

export function renameCollection(id: number, name: string): Collection | undefined {
  const db = getDb();
  db.prepare("UPDATE collections SET name = ? WHERE id = ?").run(name, id);
  return db.prepare("SELECT * FROM collections WHERE id = ?").get(id) as Collection | undefined;
}

export function deleteCollection(id: number): void {
  getDb().prepare("DELETE FROM collections WHERE id = ?").run(id);
}

// Items -------------------------------------------------------------------

export function listItems(collectionId?: number): Item[] {
  const db = getDb();
  const rows = (
    collectionId
      ? db.prepare("SELECT * FROM items WHERE collection_id = ? ORDER BY sort, created_at DESC, id DESC").all(collectionId)
      : db.prepare("SELECT * FROM items ORDER BY sort, created_at DESC, id DESC").all()
  ) as ItemRow[];
  return rows.map(parseItem);
}

export function listStarredItems(): Item[] {
  const rows = getDb()
    .prepare("SELECT * FROM items WHERE starred = 1 ORDER BY created_at DESC, id DESC")
    .all() as ItemRow[];
  return rows.map(parseItem);
}

export function getItem(id: number): Item | undefined {
  const row = getDb().prepare("SELECT * FROM items WHERE id = ?").get(id) as ItemRow | undefined;
  return row ? parseItem(row) : undefined;
}

export type NewItem = {
  collection_id: number;
  url: string;
  store: string;
  title: string;
  price: number | null;
  currency: string;
  image_url: string | null;
  image_candidates: string[];
};

export function insertItem(item: NewItem): Item {
  const db = getDb();
  const info = db
    .prepare(
      `INSERT INTO items (collection_id, url, store, title, price, currency, image_url, image_candidates)
       VALUES (@collection_id, @url, @store, @title, @price, @currency, @image_url, @image_candidates)`,
    )
    .run({ ...item, image_candidates: JSON.stringify(item.image_candidates) });
  return getItem(Number(info.lastInsertRowid))!;
}

export type ItemPatch = Partial<
  Pick<Item, "title" | "price" | "currency" | "image_url" | "collection_id" | "starred" | "note" | "store">
>;

export function updateItem(id: number, patch: ItemPatch): Item | undefined {
  const fields: string[] = [];
  const params: Record<string, unknown> = { id };
  for (const key of ["title", "price", "currency", "image_url", "collection_id", "starred", "note", "store"] as const) {
    if (patch[key] !== undefined) {
      fields.push(`${key} = @${key}`);
      params[key] = patch[key];
    }
  }
  if (fields.length) {
    getDb().prepare(`UPDATE items SET ${fields.join(", ")} WHERE id = @id`).run(params);
  }
  return getItem(id);
}

export function deleteItem(id: number): void {
  getDb().prepare("DELETE FROM items WHERE id = ?").run(id);
}

export function pickRandomItem(starredOnly = false): Item | undefined {
  const row = getDb()
    .prepare(
      starredOnly
        ? "SELECT * FROM items WHERE starred = 1 ORDER BY RANDOM() LIMIT 1"
        : "SELECT * FROM items ORDER BY RANDOM() LIMIT 1",
    )
    .get() as ItemRow | undefined;
  return row ? parseItem(row) : undefined;
}

// Stores ------------------------------------------------------------------

export function listStores(): Store[] {
  return getDb().prepare("SELECT * FROM stores ORDER BY sort, id").all() as Store[];
}

export function createStore(input: { name: string; url: string; note?: string | null }): Store {
  const db = getDb();
  const max = db.prepare("SELECT COALESCE(MAX(sort), -1) AS m FROM stores").get() as { m: number };
  const color = STORE_COLORS[(max.m + 1) % STORE_COLORS.length];
  const info = db
    .prepare("INSERT INTO stores (name, url, note, color, sort) VALUES (?, ?, ?, ?, ?)")
    .run(input.name, input.url, input.note ?? null, color, max.m + 1);
  return db.prepare("SELECT * FROM stores WHERE id = ?").get(info.lastInsertRowid) as Store;
}

export function updateStore(
  id: number,
  patch: Partial<Pick<Store, "name" | "url" | "note" | "color">>,
): Store | undefined {
  const fields: string[] = [];
  const params: Record<string, unknown> = { id };
  for (const key of ["name", "url", "note", "color"] as const) {
    if (patch[key] !== undefined) {
      fields.push(`${key} = @${key}`);
      params[key] = patch[key];
    }
  }
  if (fields.length) {
    getDb().prepare(`UPDATE stores SET ${fields.join(", ")} WHERE id = @id`).run(params);
  }
  return getDb().prepare("SELECT * FROM stores WHERE id = ?").get(id) as Store | undefined;
}

export function deleteStore(id: number): void {
  getDb().prepare("DELETE FROM stores WHERE id = ?").run(id);
}

// Notes -------------------------------------------------------------------

export function listNotes(): Note[] {
  return getDb().prepare("SELECT * FROM notes ORDER BY updated_at DESC, id DESC").all() as Note[];
}

export function createNote(title: string, body = ""): Note {
  const info = getDb().prepare("INSERT INTO notes (title, body) VALUES (?, ?)").run(title, body);
  return getDb().prepare("SELECT * FROM notes WHERE id = ?").get(info.lastInsertRowid) as Note;
}

export function updateNote(id: number, patch: Partial<Pick<Note, "title" | "body">>): Note | undefined {
  const fields: string[] = ["updated_at = datetime('now')"];
  const params: Record<string, unknown> = { id };
  if (patch.title !== undefined) {
    fields.push("title = @title");
    params.title = patch.title;
  }
  if (patch.body !== undefined) {
    fields.push("body = @body");
    params.body = patch.body;
  }
  getDb().prepare(`UPDATE notes SET ${fields.join(", ")} WHERE id = @id`).run(params);
  return getDb().prepare("SELECT * FROM notes WHERE id = ?").get(id) as Note | undefined;
}

export function deleteNote(id: number): void {
  getDb().prepare("DELETE FROM notes WHERE id = ?").run(id);
}

// Settings ----------------------------------------------------------------

export function getSetting(key: string): string | null {
  const row = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function setSetting(key: string, value: string): void {
  getDb()
    .prepare(
      `INSERT INTO settings (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    )
    .run(key, value);
}

export function getBudgetCents(): number | null {
  const v = getSetting("budget_cents");
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function setBudgetCents(cents: number | null): void {
  if (cents == null) {
    getDb().prepare("DELETE FROM settings WHERE key = 'budget_cents'").run();
  } else {
    setSetting("budget_cents", String(Math.round(cents)));
  }
}
