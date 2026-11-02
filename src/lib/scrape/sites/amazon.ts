import * as cheerio from "cheerio";
import { parsePrice } from "../extract";
import type { ImageCandidate, PartialProduct, SiteAdapter } from "../types";

export const amazon: SiteAdapter = {
  name: "amazon",
  match: (url) => /(^|\.)amazon\./i.test(url.hostname),
  fromHtml(_url, page): PartialProduct | undefined {
    const $ = cheerio.load(page.html);
    const images: ImageCandidate[] = [];

    // 1) The gallery JSON: 'colorImages': { 'initial': [ { hiRes, large, ... } ] }
    const scripts = $("script")
      .toArray()
      .map((el) => $(el).contents().text());
    const gallery = scripts.find((t) => t.includes("colorImages") && t.includes("hiRes"));
    if (gallery) {
      const initial = gallery.match(/'colorImages'\s*:\s*\{\s*'initial'\s*:\s*(\[[\s\S]*?\])\s*\}/);
      const blob = initial?.[1] ?? gallery;
      let rank = 0;
      for (const m of blob.matchAll(/"(?:hiRes|large)"\s*:\s*"(https:[^"]+)"/g)) {
        // Amazon marks video thumbnails via separate 'videos' array; hiRes/large
        // here are photos. Skip anything that looks like a play-button overlay.
        if (/play|video/i.test(m[1])) continue;
        images.push({ url: m[1], score: 50 - rank++, source: "amazon:colorImages" });
      }
    }
    // 2) The landing image, with a dynamic-image map of sizes.
    const landing = $("#landingImage, #imgBlkFront, #main-image");
    const dyn = landing.attr("data-a-dynamic-image");
    if (dyn) {
      try {
        const map = JSON.parse(dyn) as Record<string, [number, number]>;
        const best = Object.entries(map).sort((a, b) => b[1][0] - a[1][0])[0];
        if (best) images.push({ url: best[0], score: 45, source: "amazon:landing" });
      } catch {
        /* ignore */
      }
    }
    const oldHires = landing.attr("data-old-hires") || landing.attr("src");
    if (oldHires) images.push({ url: oldHires, score: 44, source: "amazon:landing-src" });

    // Title
    const title = $("#productTitle").text().trim() || $('meta[name="title"]').attr("content")?.replace(/^Amazon\.com\s*:\s*/i, "").trim();

    // Price: several layouts.
    const priceText =
      $("#corePriceDisplay_desktop_feature_div .a-price .a-offscreen").first().text() ||
      $("#corePrice_feature_div .a-price .a-offscreen").first().text() ||
      $("#apex_desktop .a-price .a-offscreen").first().text() ||
      $("#priceblock_ourprice, #priceblock_dealprice, #priceblock_saleprice").first().text() ||
      $(".a-price:not(.a-text-price) .a-offscreen").first().text() ||
      $("#price_inside_buybox").first().text();
    let price = parsePrice(priceText);
    if (price == null) {
      const whole = $(".a-price:not(.a-text-price) .a-price-whole").first().text().replace(/\D/g, "");
      const frac = $(".a-price:not(.a-text-price) .a-price-fraction").first().text().replace(/\D/g, "");
      if (whole) price = Number(whole) * 100 + (frac ? Number(frac.padEnd(2, "0").slice(0, 2)) : 0);
    }

    const currency = /£/.test(priceText) ? "GBP" : /€/.test(priceText) ? "EUR" : /CDN|C\$/.test(priceText) ? "CAD" : "USD";

    if (!title && !images.length) return undefined;
    return { title, price, images, currency };
  },
};
