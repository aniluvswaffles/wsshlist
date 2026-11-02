import type { ImageCandidate } from "./types";

/** Things that are almost never the product photo. */
const REJECT = [
  /\.(mp4|webm|m3u8|mov|svg|gif)(\?|$)/i,
  /video/i,
  /poster/i,
  /\/thumb(nail)?s?\//i,
  /_thumb\b/i,
  /sprite/i,
  /logo/i,
  /icon/i,
  /badge/i,
  /favicon/i,
  /placeholder/i,
  /loading/i,
  /spinner/i,
  /pixel/i,
  /tracking/i,
  /1x1/i,
  /blank\./i,
  /swatch/i,
  /_sw(\?|$)/i, // A&F swatch
  /\/(Flyout|Nav|nav)-/,
  /size[-_]?(chart|guide)/i,
  /payment/i,
  /klarna|afterpay|affirm|paypal/i,
  /flag/i,
  /\/(nav|header|footer|banner|promo)\//i,
  /data:image/i,
];

/** Hints that an image is the proper on-model / product shot. */
const PROMOTE: Array<[RegExp, number]> = [
  [/_(front|main|hero|primary)\b/i, 20],
  [/\b(front|main|hero|primary)\b/i, 10],
  [/\/products?\//i, 6],
  [/_(1|01|a)\.(jpe?g|png|webp)/i, 8], // first-slot naming e.g. image_1.jpg
  [/\bmodel\b/i, 4],
];

/** Hints that an image is a secondary/alt view (keep, but rank lower). */
const DEMOTE: Array<[RegExp, number]> = [
  [/\b(back|side|detail|close[-_]?up|zoom|flat|alt\d*)\b/i, -4],
  [/\/related\//i, -20],
  [/\/recommend/i, -20],
  [/similar/i, -15],
];

function dimensionsFromUrl(url: string): number {
  // Try to infer the longest edge from common CDN patterns: _1200x, w=1200, 1200x1600, wid=1200
  const m =
    url.match(/[_\-/](\d{3,4})x(\d{3,4})/) ||
    url.match(/[?&](?:w|wid|width|sw)=(\d{3,4})/i) ||
    url.match(/_(\d{3,4})x\./) ||
    url.match(/\/(\d{3,4})x\//);
  if (!m) return 0;
  const a = Number(m[1]);
  const b = m[2] ? Number(m[2]) : a;
  return Math.max(a, b);
}

export function isRejectedImage(url: string): boolean {
  return REJECT.some((re) => re.test(url));
}

/**
 * Strip CDN sizing so the same photo at different sizes dedupes, and request a
 * large variant where the CDN lets us.
 */
export function canonicalImageKey(url: string): string {
  return url
    .replace(/^http:/, "https:")
    .replace(/\?.*$/, "")
    .replace(/_(\d{2,4})x(\d{2,4})?(?=\.\w+$)/, "")
    .replace(/_(small|medium|large|grande|compact|icon|thumb|pico|1024x1024|2048x2048)(?=\.\w+$)/i, "")
    .replace(/\._[A-Z0-9_,]+_(?=\.\w+$)/, "") // Amazon size tokens e.g. ._AC_SX679_
    .toLowerCase();
}

export function upsizeImage(url: string): string {
  // Amazon: drop size token so we get the full-size image.
  if (/m\.media-amazon\.com|images-amazon\.com|ssl-images-amazon/i.test(url)) {
    return url.replace(/\._[A-Z0-9_,]+_(?=\.\w+$)/, "");
  }
  // Shopify: request a big variant.
  if (/cdn\.shopify\.com/i.test(url)) {
    return url.replace(/_(\d{2,4})x(\d{2,4})?(?=\.\w+(\?|$))/, "").replace(/[?&]width=\d+/, "");
  }
  // Target scene7
  if (/target\.scene7\.com/i.test(url)) {
    return url.replace(/\?.*$/, "") + "?wid=1200&hei=1200&qlt=80&fmt=webp";
  }
  // Urban Outfitters / URBN scene7
  if (/images\.urbndata\.com/i.test(url)) {
    return url.replace(/\?.*$/, "") + "?$xlarge$&fit=constrain&qlt=80&wid=1200";
  }
  // Hollister / Abercrombie scene7
  if (/img\.(hollisterco|abercrombie|gillyhicks)\.com\/is\/image/i.test(url)) {
    return url.replace(/\?.*$/, "") + "?policy=product-large";
  }
  return url;
}

/**
 * Given every candidate we found (JSON-LD, og:image, gallery, DOM), pick the one
 * most likely to show the actual product, and return the ranked list.
 */
export function rankImages(
  candidates: ImageCandidate[],
  opts: { hasVideo?: boolean } = {},
): string[] {
  const byKey = new Map<string, ImageCandidate>();

  for (const c of candidates) {
    if (!c.url) continue;
    let url = c.url.trim();
    if (url.startsWith("//")) url = "https:" + url;
    if (!/^https?:\/\//i.test(url)) continue;
    if (isRejectedImage(url)) continue;

    let score = c.score;
    for (const [re, delta] of PROMOTE) if (re.test(url)) score += delta;
    for (const [re, delta] of DEMOTE) if (re.test(url)) score += delta;

    const dim = dimensionsFromUrl(url);
    if (dim && dim < 300) continue; // too small to be a product photo
    if (dim >= 800) score += 3;

    // og:image is often a video poster or a lifestyle/campaign shot when the page
    // has a video in slot one; trust it less in that case.
    if (opts.hasVideo && c.source === "og:image") score -= 15;

    const key = canonicalImageKey(url);
    const existing = byKey.get(key);
    if (!existing || score > existing.score) {
      byKey.set(key, { url: upsizeImage(url), score, source: c.source });
    }
  }

  return [...byKey.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((c) => c.url);
}
