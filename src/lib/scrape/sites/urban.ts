import * as cheerio from "cheerio";
import { parsePrice } from "../extract";
import type { ImageCandidate, PartialProduct, SiteAdapter } from "../types";

/**
 * URBN brands (Urban Outfitters, Free People, Anthropologie) share a React
 * storefront behind Akamai. Images live on images.urbndata.com with a slot
 * suffix: `_b` is the primary on-model shot, `_a` is often a flat/alt, `_d`+
 * are details. Videos are served separately so they never pollute this list.
 */
export const urban: SiteAdapter = {
  name: "urbn",
  match: (url) => /(urbanoutfitters|freepeople|anthropologie)\.com$/i.test(url.hostname),
  needsBrowser: true,
  fromHtml(_url, page): PartialProduct | undefined {
    const $ = cheerio.load(page.html);
    const images: ImageCandidate[] = [];
    const seen = new Set<string>();
    const slotScore = (u: string) => {
      const slot = u.match(/_([a-z])(?:\?|$|_)/i)?.[1]?.toLowerCase();
      if (slot === "b") return 50;
      if (slot === "a") return 40;
      if (slot === "c") return 38;
      return 30;
    };
    const consider = (u: string | undefined) => {
      if (!u) return;
      const m = u.match(/https?:\/\/images\.urbndata\.com\/is\/image\/[A-Za-z]+\/[\w-]+/);
      if (!m) return;
      const base = m[0];
      if (seen.has(base)) return;
      seen.add(base);
      images.push({ url: base, score: slotScore(base), source: "urbn" });
    };
    $("img, source").each((_, el) => {
      consider($(el).attr("src"));
      consider($(el).attr("data-src"));
      const ss = $(el).attr("srcset") || $(el).attr("data-srcset");
      ss?.split(",").forEach((p) => consider(p.trim().split(/\s+/)[0]));
    });
    page.domImages?.forEach(consider);
    $('meta[property="og:image"]').each((_, el) => consider($(el).attr("content")));

    const title = $("h1").first().text().trim() || undefined;
    const priceText =
      $('[class*="c-pwa-product-price__current"]').first().text() ||
      $('[data-qa-product-price], [class*="product-price"]').first().text();
    const price = parsePrice(priceText);
    if (!images.length && !title) return undefined;
    return { title, price, images };
  },
};
