import { BlockedError, fetchHtml } from "./fetch";
import { extractGeneric } from "./extract";
import { rankImages } from "./images";
import { normalizeUrl, storeName } from "./normalize";
import { renderPage } from "./playwright";
import type { ImageCandidate, PageData, PartialProduct, ScrapedProduct, SiteAdapter } from "./types";
import { amazon } from "./sites/amazon";
import { hollister } from "./sites/hollister";
import { shopify } from "./sites/shopify";
import { target } from "./sites/target";
import { urban } from "./sites/urban";

export { normalizeUrl, storeName } from "./normalize";

const ADAPTERS: SiteAdapter[] = [target, amazon, urban, hollister, shopify];

function merge(base: PartialProduct, extra: PartialProduct | undefined): PartialProduct {
  if (!extra) return base;
  return {
    title: base.title || extra.title,
    price: base.price ?? extra.price ?? null,
    currency: base.currency || extra.currency,
    images: [...(base.images ?? []), ...(extra.images ?? [])],
  };
}

function isComplete(p: PartialProduct): boolean {
  return Boolean(p.title) && p.price != null && (p.images?.length ?? 0) > 0;
}

function finish(url: URL, p: PartialProduct, hasVideo: boolean, via: string): ScrapedProduct {
  const ranked = rankImages(p.images ?? [], { hasVideo });
  return {
    url: url.toString(),
    store: storeName(url),
    title: (p.title || url.hostname).slice(0, 200),
    price: p.price ?? null,
    currency: p.currency || "USD",
    image_url: ranked[0] ?? null,
    image_candidates: ranked,
    via,
  };
}

export async function scrapeProduct(input: string): Promise<ScrapedProduct> {
  const url = normalizeUrl(input);
  const adapter = ADAPTERS.find((a) => a.match(url));
  let result: PartialProduct = {};
  const via: string[] = [];

  // 1) Store API shortcut (Shopify .js, Target Redsky...). No HTML, no bot walls.
  if (adapter?.fetchDirect) {
    try {
      const direct = await adapter.fetchDirect(url);
      if (direct) {
        result = merge(result, direct);
        via.push(`${adapter.name}:api`);
        if (isComplete(result)) return finish(url, result, false, via.join("+"));
      }
    } catch {
      /* fall through */
    }
  }

  // 2) Plain fetch, unless the store is known to need a real browser.
  let page: PageData | undefined;
  let blocked = false;
  if (!adapter?.needsBrowser) {
    try {
      page = await fetchHtml(url);
      via.push("fetch");
    } catch (err) {
      blocked = err instanceof BlockedError;
      if (!blocked && !(err instanceof Error && /abort/i.test(err.name))) {
        // Non-block error (DNS, 404...). Still try the browser below; many
        // sites 404 plain fetches but serve the SPA fine.
      }
    }
  }

  const tryExtract = (pg: PageData): { product: PartialProduct; hasVideo: boolean } => {
    const generic = extractGeneric(pg);
    const specific = adapter?.fromHtml?.(url, pg);
    // Store-specific first (ranked images), then generic fills gaps.
    const product = merge(merge(result, specific), {
      title: generic.title,
      price: generic.price,
      currency: generic.currency,
      images: generic.images as ImageCandidate[],
    });
    return { product, hasVideo: generic.hasVideo };
  };

  if (page) {
    const { product, hasVideo } = tryExtract(page);
    // Good enough without a browser? Need at least a title and a picture.
    if (product.title && (product.images?.length ?? 0) > 0 && (product.price != null || !adapter)) {
      return finish(url, product, hasVideo, via.join("+"));
    }
    result = product;
  }

  // 3) Headless browser fallback.
  try {
    const rendered = await renderPage(url);
    via.push("browser");
    const { product, hasVideo } = tryExtract(rendered);
    const out = finish(url, product, hasVideo, via.join("+"));
    if (!out.image_url || out.price == null) {
      out.warning = `Got the page but couldn't find ${!out.image_url && out.price == null ? "a photo or price" : !out.image_url ? "a photo" : "the price"}. You can add it by hand.`;
    }
    return out;
  } catch (err) {
    if (result.title || (result.images?.length ?? 0) > 0) {
      // Return whatever we did manage to get.
      const out = finish(url, result, false, via.join("+") + "+partial");
      out.warning = "Only got part of the page. Check the photo and price.";
      return out;
    }
    // Total block (DataDome on Urban Outfitters, etc). Still add the item so
    // the link is saved; the user can paste a photo URL and price.
    const blocked = err instanceof BlockedError;
    const out = finish(url, { title: titleFromUrl(url) }, false, blocked ? "blocked" : "failed");
    out.warning = blocked
      ? `${out.store} blocks automated visitors, so the photo and price need to be added by hand.`
      : `Couldn't read that page (${(err as Error).message}). Add the photo and price by hand.`;
    return out;
  }
}

/** "/shop/uo-ruffle-mini-dress?color=080" -> "UO Ruffle Mini Dress" */
function titleFromUrl(url: URL): string {
  const segments = url.pathname.split("/").filter(Boolean);
  const slug =
    segments.filter((s) => !/^(shop|p|products?|dp|us|en|women|womens|men|mens)$/i.test(s) && !/^\d+$/.test(s)).pop() ??
    segments.pop() ??
    url.hostname;
  return slug
    .replace(/[-_]+\d{5,}$/, "")
    .replace(/\.html?$/i, "")
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}
