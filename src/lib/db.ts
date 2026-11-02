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
  created_at: string;
  sort: number;
};

type ItemRow = Omit<Item, "image_candidates"> & { image_candidates: string };

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "window-shop.db");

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
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_items_collection ON items(collection_id);
  `);
  db.pragma("foreign_keys = ON");
  const count = db.prepare("SELECT COUNT(*) AS n FROM collections").get() as { n: number };
  if (count.n === 0) {
    db.prepare("INSERT INTO collections (name, sort) VALUES (?, 0)").run("Wishlist");
  }
  return db;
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
  return { ...row, image_candidates: candidates };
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

export type ItemPatch = Partial<Pick<Item, "title" | "price" | "currency" | "image_url" | "collection_id">>;

export function updateItem(id: number, patch: ItemPatch): Item | undefined {
  const fields: string[] = [];
  const params: Record<string, unknown> = { id };
  for (const key of ["title", "price", "currency", "image_url", "collection_id"] as const) {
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
