import * as cheerio from "cheerio";
import { parsePrice } from "../extract";
import type { ImageCandidate, PartialProduct, SiteAdapter } from "../types";

/**
 * Abercrombie & Fitch Co. brands (Hollister, Abercrombie, Gilly Hicks). Images
 * come from img.hollisterco.com / img.abercrombie.com on scene7 with a
 * `_prod1` / `_model1` / `_model2` suffix. `_model1` is the hero on-model
 * shot; `_prod1` is the flat lay. Video posters carry `_vid` and are skipped.
 */
export const hollister: SiteAdapter = {
  name: "anf",
  match: (url) => /(hollisterco|abercrombie|gillyhicks)\.com$/i.test(url.hostname),
  needsBrowser: true,
  fromHtml(_url, page): PartialProduct | undefined {
    const $ = cheerio.load(page.html);
    const images: ImageCandidate[] = [];
    const seen = new Set<string>();

    // The page root carries the selected colorway's image code, e.g.
    // data-kic="KIC_359-6209-00437-101". Recommendation carousels use other
    // codes, so anything without ours is another product.
    const kic =
      $("[data-kic]").first().attr("data-kic") ||
      $('script[type="application/ld+json"]')
        .text()
        .match(/\/anf\/(KIC_[\w-]+?)_(?:prod|model)/i)?.[1];
    // Match the style+color (drop the trailing size/sku segment if present).
    const kicStyle = kic?.match(/^KIC_\d+-\d+-\d+-\d+/)?.[0] ?? kic;

    const slotScore = (u: string) => {
      if (/_vid/i.test(u)) return -100;
      if (/_model1\b/i.test(u)) return 50;
      if (/_model\d/i.test(u)) return 42;
      if (/_prod1\b/i.test(u)) return 38;
      if (/_prod\d/i.test(u)) return 32;
      return 28;
    };
    const consider = (u: string | undefined) => {
      if (!u) return;
      const m = u.match(/https?:\/\/img\.(?:hollisterco|abercrombie|gillyhicks)\.com\/is\/image\/anf\/[\w-]+/i);
      if (!m) return;
      const base = m[0];
      if (seen.has(base)) return;
      seen.add(base);
      if (kicStyle && !base.includes(kicStyle)) return; // someone else's product
      const score = slotScore(base);
      if (score > 0) images.push({ url: `${base}?policy=product-large`, score, source: "anf" });
    };
    $("img, source").each((_, el) => {
      consider($(el).attr("src"));
      consider($(el).attr("data-src"));
      const ss = $(el).attr("srcset") || $(el).attr("data-srcset");
      ss?.split(",").forEach((p) => consider(p.trim().split(/\s+/)[0]));
    });
    page.domImages?.forEach(consider);
    $('meta[property="og:image"]').each((_, el) => consider($(el).attr("content")));

    // The h1 is split into styled spans ("Dot Pattern" / "Mini Dress") and
    // cheerio's text() can miss the first half; JSON-LD has the full name.
    const ldName = $('script[type="application/ld+json"]')
      .text()
      .match(/"@type":"Product"[^{}]*?"name":"([^"]+)"/)?.[1];
    const title = ldName?.trim() || $("h1").first().text().replace(/\s+/g, " ").trim() || undefined;
    // The first product-price block is the main PDP price. Inside it the
    // screen-reader span has the clean "$59.95"; on sale there are two spans
    // (strike + sale) and the last one is the current price.
    // On sale the text reads "Was $49.95, now $29" so the last amount is the current price.
    const priceBlock = $('[data-testid="product-price"]').first();
    const srText = priceBlock.find(".screen-reader-text").last().text() || priceBlock.text();
    const amounts = srText.match(/\$\s?\d[\d,]*(?:\.\d{2})?/g) ?? [];
    const price = parsePrice(amounts[amounts.length - 1]);
    if (!images.length && !title) return undefined;
    return { title, price, images };
  },
};
