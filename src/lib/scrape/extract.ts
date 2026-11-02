import * as cheerio from "cheerio";
import type { ImageCandidate, PageData, PartialProduct } from "./types";

type AnyObj = Record<string, unknown>;

export function parsePrice(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number") return Number.isFinite(value) ? Math.round(value * 100) : null;
  const s = String(value).replace(/,/g, "");
  const m = s.match(/(\d+(?:\.\d{1,2})?)/);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

export function detectCurrency(text: string | undefined | null, fallback = "USD"): string {
  if (!text) return fallback;
  if (/^[A-Z]{3}$/.test(text.trim())) return text.trim();
  if (/£/.test(text)) return "GBP";
  if (/€/.test(text)) return "EUR";
  if (/A\$|AUD/.test(text)) return "AUD";
  if (/C\$|CAD/.test(text)) return "CAD";
  return fallback;
}

/** Walk JSON-LD looking for Product nodes (handles @graph, arrays, nesting). */
function findProducts(node: unknown, out: AnyObj[], depth = 0): void {
  if (!node || depth > 6) return;
  if (Array.isArray(node)) {
    for (const n of node) findProducts(n, out, depth + 1);
    return;
  }
  if (typeof node !== "object") return;
  const obj = node as AnyObj;
  const type = obj["@type"];
  const types = Array.isArray(type) ? type : [type];
  if (types.some((t) => typeof t === "string" && /^(Product|ProductGroup|IndividualProduct)$/i.test(t))) {
    out.push(obj);
  }
  for (const key of ["@graph", "mainEntity", "hasVariant", "itemListElement", "item"]) {
    if (obj[key]) findProducts(obj[key], out, depth + 1);
  }
}

function imgsFromJsonLd(value: unknown, out: ImageCandidate[], baseScore: number): void {
  if (!value) return;
  if (typeof value === "string") {
    out.push({ url: value, score: baseScore, source: "jsonld" });
  } else if (Array.isArray(value)) {
    // First image in the array is usually the hero; decay slightly after that.
    value.forEach((v, i) => imgsFromJsonLd(v, out, baseScore - Math.min(i, 5)));
  } else if (typeof value === "object") {
    const o = value as AnyObj;
    imgsFromJsonLd(o.url ?? o.contentUrl ?? o["@id"], out, baseScore);
  }
}

function offersPrice(offers: unknown): { price: number | null; currency?: string } {
  const list = Array.isArray(offers) ? offers : offers ? [offers] : [];
  for (const o of list) {
    if (!o || typeof o !== "object") continue;
    const obj = o as AnyObj;
    const direct = parsePrice(obj.price ?? obj.lowPrice);
    if (direct != null) return { price: direct, currency: obj.priceCurrency as string | undefined };
    const spec = obj.priceSpecification as AnyObj | AnyObj[] | undefined;
    const specs = Array.isArray(spec) ? spec : spec ? [spec] : [];
    for (const s of specs) {
      const p = parsePrice(s.price);
      if (p != null) return { price: p, currency: s.priceCurrency as string | undefined };
    }
    if (obj.offers) {
      const nested = offersPrice(obj.offers);
      if (nested.price != null) return nested;
    }
  }
  return { price: null };
}

export function extractJsonLd($: cheerio.CheerioAPI): PartialProduct {
  const products: AnyObj[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).contents().text();
    if (!raw) return;
    try {
      findProducts(JSON.parse(raw), products);
    } catch {
      // Some sites ship several JSON blobs concatenated or with trailing commas; try to salvage.
      try {
        findProducts(JSON.parse(raw.replace(/,\s*([}\]])/g, "$1")), products);
      } catch {
        /* ignore */
      }
    }
  });
  if (!products.length) return {};

  const result: PartialProduct = { images: [] };
  for (const p of products) {
    if (!result.title && typeof p.name === "string") result.title = p.name.trim();
    if (result.price == null) {
      const { price, currency } = offersPrice(p.offers);
      if (price != null) {
        result.price = price;
        if (currency) result.currency = currency;
      }
    }
    imgsFromJsonLd(p.image, result.images!, 40);
  }
  return result;
}

export function extractMeta($: cheerio.CheerioAPI): PartialProduct & { hasVideo?: boolean } {
  const meta = (sel: string) => $(sel).first().attr("content")?.trim() || undefined;
  const result: PartialProduct & { hasVideo?: boolean } = { images: [] };

  result.title =
    meta('meta[property="og:title"]') ||
    meta('meta[name="twitter:title"]') ||
    $("h1").first().text().trim() ||
    $("title").first().text().trim() ||
    undefined;
  if (result.title) {
    // Drop " | Store Name" / " - Store Name" suffixes.
    result.title = result.title.replace(/\s*[|–-]\s*[^|–-]{2,40}$/, "").trim() || result.title;
  }

  const priceMeta =
    meta('meta[property="product:price:amount"]') ||
    meta('meta[property="og:price:amount"]') ||
    meta('meta[itemprop="price"]') ||
    $('[itemprop="price"]').first().attr("content") ||
    meta('meta[name="twitter:data1"]');
  const price = parsePrice(priceMeta);
  if (price != null) result.price = price;
  const cur =
    meta('meta[property="product:price:currency"]') ||
    meta('meta[property="og:price:currency"]') ||
    $('[itemprop="priceCurrency"]').first().attr("content");
  if (cur) result.currency = cur;

  result.hasVideo = Boolean(meta('meta[property="og:video"]') || meta('meta[property="og:video:url"]'));

  $('meta[property="og:image"], meta[property="og:image:secure_url"], meta[name="twitter:image"]').each((i, el) => {
    const c = $(el).attr("content");
    if (c) result.images!.push({ url: c, score: 25 - i, source: "og:image" });
  });
  $('link[rel="image_src"]').each((_, el) => {
    const h = $(el).attr("href");
    if (h) result.images!.push({ url: h, score: 20, source: "image_src" });
  });
  return result;
}

/** Last resort: pull <img> tags from likely gallery containers. */
export function extractDomImages($: cheerio.CheerioAPI, domImages: string[] = []): ImageCandidate[] {
  const out: ImageCandidate[] = [];
  const gallerySel = [
    '[class*="gallery"] img',
    '[class*="Gallery"] img',
    '[class*="carousel"] img',
    '[class*="Carousel"] img',
    '[class*="product-image"] img',
    '[class*="ProductImage"] img',
    '[class*="product-media"] img',
    '[class*="pdp"] img',
    '[data-testid*="image"] img',
    "picture img",
    'main img',
  ].join(",");

  $(gallerySel).each((i, el) => {
    const $el = $(el);
    const srcs = [
      $el.attr("src"),
      $el.attr("data-src"),
      $el.attr("data-zoom-image"),
      lastSrcset($el.attr("srcset") || $el.attr("data-srcset")),
    ];
    for (const s of srcs) if (s) out.push({ url: s, score: 12 - Math.min(i, 8), source: "dom" });
  });
  domImages.forEach((u, i) => out.push({ url: u, score: 10 - Math.min(i, 8), source: "rendered" }));
  return out;
}

function lastSrcset(srcset?: string): string | undefined {
  if (!srcset) return undefined;
  const parts = srcset
    .split(",")
    .map((s) => s.trim().split(/\s+/)[0])
    .filter(Boolean);
  return parts[parts.length - 1];
}

/** Scan the visible text for a price if nothing structured exists. */
export function extractTextPrice($: cheerio.CheerioAPI): number | null {
  const sel = [
    '[class*="price"]:not([class*="strike"]):not([class*="was"]):not([class*="compare"])',
    '[data-testid*="price"]',
    '[itemprop="price"]',
  ].join(",");
  const texts: string[] = [];
  $(sel).each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t && t.length < 60) texts.push(t);
  });
  for (const t of texts) {
    const m = t.match(/[$£€]\s?(\d{1,4}(?:[.,]\d{2})?)/);
    if (m) return parsePrice(m[1]);
  }
  return null;
}

export type GenericExtraction = PartialProduct & { hasVideo: boolean; $: cheerio.CheerioAPI };

/** Run every generic strategy and merge, best source first. */
export function extractGeneric(page: PageData): GenericExtraction {
  const $ = cheerio.load(page.html);
  const ld = extractJsonLd($);
  const meta = extractMeta($);
  const dom = extractDomImages($, page.domImages);

  const images: ImageCandidate[] = [...(ld.images ?? []), ...(meta.images ?? []), ...dom];

  // Pages that embed a <video> in the gallery count as "has video" too.
  const hasVideo =
    Boolean(meta.hasVideo) ||
    $('[class*="gallery"] video, [class*="Gallery"] video, [class*="carousel"] video, [class*="product-media"] video').length > 0;

  return {
    title: ld.title || meta.title,
    price: ld.price ?? meta.price ?? extractTextPrice($),
    currency: ld.currency || meta.currency,
    images,
    hasVideo,
    $,
  };
}
