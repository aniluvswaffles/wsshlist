import { fetchJson } from "../fetch";
import { parsePrice } from "../extract";
import type { ImageCandidate, SiteAdapter } from "../types";

type ShopifyImage = { src: string; position?: number; alt?: string | null; width?: number; height?: number };
type ShopifyMedia = {
  media_type?: string;
  src?: string;
  preview_image?: { src?: string };
  position?: number;
};
type ShopifyVariant = { price: string | number; compare_at_price?: string | number | null; available?: boolean; featured_image?: ShopifyImage | null };
type ShopifyProduct = {
  title: string;
  images?: ShopifyImage[];
  media?: ShopifyMedia[];
  variants?: ShopifyVariant[];
  featured_image?: string;
  price?: number; // /products/x.js returns price in cents
};

const SHOPIFY_HOSTS = [/princesspolly\./i, /ohpolly\./i, /edikted\./i, /whitefoxboutique\./i, /brandymelville/i, /skims\./i, /myshopify\.com$/i];

/**
 * Shopify exposes `<product-url>.js` (storefront) and `.json` (admin-ish, often
 * disabled). `.js` is the reliable one and returns prices in cents.
 */
export const shopify: SiteAdapter = {
  name: "shopify",
  match: (url) => /\/products\/[^/]+/.test(url.pathname) || SHOPIFY_HOSTS.some((re) => re.test(url.hostname)),
  async fetchDirect(url) {
    const m = url.pathname.match(/^(.*\/products\/[^/.?]+)/);
    if (!m) return undefined;
    const base = `${url.origin}${m[1]}`;
    let product: ShopifyProduct | undefined;

    for (const candidate of [`${base}.js`, `${base}.json`]) {
      try {
        const data = await fetchJson<ShopifyProduct | { product: ShopifyProduct }>(candidate, 8000);
        product = "product" in data ? data.product : data;
        if (product?.title) break;
      } catch {
        product = undefined;
      }
    }
    if (!product?.title) return undefined;

    const images: ImageCandidate[] = [];

    // Prefer `media`: it tells us which slots are video so we can skip them
    // and still honor slot order among real photos.
    const media = product.media ?? [];
    let photoRank = 0;
    for (const med of media) {
      const isVideo = med.media_type && med.media_type !== "image";
      if (isVideo) continue; // this is exactly the "video first" case
      const src = med.src ?? med.preview_image?.src;
      if (src) images.push({ url: src, score: 50 - photoRank++, source: "shopify:media" });
    }
    if (!images.length) {
      (product.images ?? []).forEach((img, i) => {
        if (img?.src) images.push({ url: img.src, score: 45 - i, source: "shopify:images" });
      });
    }
    if (!images.length && product.featured_image) {
      images.push({ url: product.featured_image, score: 40, source: "shopify:featured" });
    }

    // Price: .js gives cents on the product; variants give strings in dollars
    // (.json) or cents (.js). Normalize by checking magnitude.
    let price: number | null = null;
    const v = product.variants?.find((x) => x.available) ?? product.variants?.[0];
    if (v) {
      if (typeof v.price === "number") price = v.price; // cents (.js)
      else price = parsePrice(v.price); // "49.95" (.json)
    } else if (typeof product.price === "number") {
      price = product.price;
    }

    return { title: product.title, price, images };
  },
};
