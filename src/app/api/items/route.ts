import { NextResponse } from "next/server";
import { insertItem, listCollections, listItems } from "@/lib/db";
import { scrapeProduct } from "@/lib/scrape";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const collection = searchParams.get("collection");
  const id = collection ? Number(collection) : undefined;
  return NextResponse.json({ items: listItems(id && Number.isFinite(id) ? id : undefined) });
}

export async function POST(request: Request) {
  let body: { url?: string; collectionId?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const url = body.url?.trim();
  if (!url) return NextResponse.json({ error: "Paste a link first." }, { status: 400 });

  const collections = listCollections();
  const collectionId =
    body.collectionId && collections.some((c) => c.id === body.collectionId) ? body.collectionId : collections[0]?.id;
  if (!collectionId) return NextResponse.json({ error: "No collection to add to." }, { status: 400 });

  try {
    const scraped = await scrapeProduct(url);
    const item = insertItem({
      collection_id: collectionId,
      url: scraped.url,
      store: scraped.store,
      title: scraped.title,
      price: scraped.price,
      currency: scraped.currency,
      image_url: scraped.image_url,
      image_candidates: scraped.image_candidates,
    });
    return NextResponse.json({ item, warning: scraped.warning, via: scraped.via }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
