import * as cheerio from "cheerio";
import { fetchJson } from "../fetch";
import { parsePrice } from "../extract";
import type { ImageCandidate, PartialProduct, SiteAdapter } from "../types";

// Public web key used by target.com's own frontend.
const REDSKY_KEY = "9f36aeafbe60771e321a7cc95a78140772ab3e96";

type RedskyResponse = {
  data?: {
    product?: {
      tcin?: string;
      price?: { current_retail?: number; current_retail_min?: number; formatted_current_price?: string };
      item?: {
        product_description?: { title?: string };
        enrichment?: {
          images?: { primary_image_url?: string; alternate_image_urls?: string[] };
          videos?: unknown[];
        };
      };
      children?: Array<{
        price?: { current_retail?: number; formatted_current_price?: string };
        item?: { enrichment?: { images?: { primary_image_url?: string; alternate_image_urls?: string[] } } };
      }>;
    };
  };
};

function tcinFromUrl(url: URL): string | undefined {
  return url.pathname.match(/\/A-(\d{6,10})/i)?.[1] || url.searchParams.get("preselect") || undefined;
}

export const target: SiteAdapter = {
  name: "target",
  match: (url) => /(^|\.)target\.com$/i.test(url.hostname),
  async fetchDirect(url) {
    const tcin = tcinFromUrl(url);
    if (!tcin) return undefined;
    const api = new URL("https://redsky.target.com/redsky_aggregations/v1/web/pdp_client_v1");
    api.searchParams.set("key", REDSKY_KEY);
    api.searchParams.set("tcin", tcin);
    api.searchParams.set("is_bot", "false");
    api.searchParams.set("pricing_store_id", "3991");
    api.searchParams.set("has_pricing_store_id", "true");
    api.searchParams.set("visitor_id", "0000000000000000000000000000000000");
    api.searchParams.set("channel", "WEB");
    api.searchParams.set("page", `/p/A-${tcin}`);

    let data: RedskyResponse;
    try {
      data = await fetchJson<RedskyResponse>(api, 8000);
    } catch {
      return undefined;
    }
    const product = data.data?.product;
    if (!product) return undefined;

    const title = product.item?.product_description?.title?.trim();
    const images: ImageCandidate[] = [];
    const enrich = product.item?.enrichment?.images;
    if (enrich?.primary_image_url) images.push({ url: enrich.primary_image_url, score: 50, source: "redsky:primary" });
    enrich?.alternate_image_urls?.forEach((u, i) => images.push({ url: u, score: 40 - i, source: "redsky:alt" }));
    // Variation parents keep images on children.
    if (!images.length && product.children?.length) {
      const child = product.children[0];
      const ci = child.item?.enrichment?.images;
      if (ci?.primary_image_url) images.push({ url: ci.primary_image_url, score: 50, source: "redsky:child" });
      ci?.alternate_image_urls?.forEach((u, i) => images.push({ url: u, score: 40 - i, source: "redsky:child-alt" }));
    }

    let price: number | null = null;
    const p = product.price;
    if (p?.current_retail != null) price = Math.round(p.current_retail * 100);
    else if (p?.current_retail_min != null) price = Math.round(p.current_retail_min * 100);
    else if (p?.formatted_current_price) price = parsePrice(p.formatted_current_price);
    else if (product.children?.[0]?.price?.current_retail != null) price = Math.round(product.children[0].price.current_retail! * 100);

    if (!title && !images.length) return undefined;
    return { title, price, images, currency: "USD" };
  },
  fromHtml(_url, page): PartialProduct | undefined {
    // Target SSRs its product JSON into a __TGT_DATA__ script (title + images),
    // but price is hydrated client-side, so it only shows up in rendered HTML.
    const $ = cheerio.load(page.html);
    const html = page.html;
    const images: ImageCandidate[] = [];
    const seen = new Set<string>();
    const push = (u: string, score: number, source: string) => {
      const clean = u.replace(/\\\//g, "/").replace(/\?.*$/, "");
      if (seen.has(clean)) return;
      seen.add(clean);
      images.push({ url: clean, score, source });
    };
    const primary = html.match(/"primary_image_url":"(https:[^"]+)"/)?.[1];
    if (primary) push(primary, 50, "tgt:primary");
    const alts = html.match(/"alternate_image_urls":\[([^\]]*)\]/)?.[1];
    alts?.match(/https:[^"]+/g)?.forEach((u, i) => push(u, 40 - i, "tgt:alt"));
    for (const m of html.matchAll(/https:\\?\/\\?\/target\.scene7\.com\\?\/is\\?\/image\\?\/Target\\?\/GUEST_[\w-]+/g)) {
      push(m[0], 25 - Math.min(images.length, 10), "tgt:scan");
    }

    // The <title> / h1 carry the parent product name; embedded JSON titles
    // often belong to a size/color child ("... White Small").
    const title =
      $("h1").first().text().trim() ||
      $("title").text().replace(/\s*:\s*Target\s*$/i, "").trim() ||
      html.match(/"product_description":\{"title":"([^"]{3,200})"/)?.[1] ||
      undefined;

    const priceText =
      $('[data-test="product-price"]').first().text() ||
      $('[data-test="product-price-v2"]').first().text() ||
      $('[class*="productDetailPrice"] span').first().text();
    let price = parsePrice(priceText);
    if (price == null) price = parsePrice(html.match(/"current_retail":\s*([\d.]+)/)?.[1]);
    if (price == null) price = parsePrice(html.match(/"formatted_current_price":"\$([\d.,]+)/)?.[1]);

    if (!title && !images.length) return undefined;
    return { title: title?.replace(/&#x27;/g, "'").replace(/&amp;/g, "&"), price, images, currency: "USD" };
  },
};
