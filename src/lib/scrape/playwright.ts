import type { Browser, BrowserContext } from "playwright";
import type { PageData } from "./types";
import { looksBlocked, BlockedError } from "./fetch";

declare global {
  var __windowShopBrowser: Promise<Browser> | undefined;
}

const LAUNCH_ARGS = ["--disable-blink-features=AutomationControlled", "--no-sandbox"];

/**
 * Bot walls (Kasada on Hollister, PerimeterX on Target) fingerprint the
 * stripped-down "headless shell" build instantly. The installed Google Chrome
 * in new-headless mode passes far more often, so prefer it, then the full
 * Playwright Chromium build, then whatever is available.
 */
async function launch(): Promise<Browser> {
  const { chromium } = await import("playwright");
  const attempts: Array<Parameters<typeof chromium.launch>[0]> = [
    { headless: true, channel: "chrome", args: LAUNCH_ARGS },
    { headless: true, channel: "chromium", args: LAUNCH_ARGS },
    { headless: true, args: LAUNCH_ARGS },
  ];
  let lastErr: unknown;
  for (const opts of attempts) {
    try {
      return await chromium.launch(opts);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function getBrowser(): Promise<Browser> {
  if (!globalThis.__windowShopBrowser) {
    globalThis.__windowShopBrowser = launch().then((browser) => {
      browser.on("disconnected", () => {
        globalThis.__windowShopBrowser = undefined;
      });
      return browser;
    });
    globalThis.__windowShopBrowser.catch(() => {
      globalThis.__windowShopBrowser = undefined;
    });
  }
  return globalThis.__windowShopBrowser;
}

async function newContext(): Promise<BrowserContext> {
  const browser = await getBrowser();
  // Keep the real browser version but drop the "HeadlessChrome" tell.
  const ua = browser.version().match(/^(\d+)/)?.[1] ?? "131";
  return browser.newContext({
    userAgent: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${ua}.0.0.0 Safari/537.36`,
    viewport: { width: 1366, height: 900 },
    locale: "en-US",
    timezoneId: "America/New_York",
    extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" },
  });
}

const CHALLENGE_TITLE = /Client Challenge|Just a moment|Access Denied|Access to this page|Robot Check/i;

const COLLECT_IMAGES_JS = `(() => {
  const out = [];
  const push = (v) => { if (v && /^https?:|^\\/\\//.test(v)) out.push(v); };
  const last = (srcset) => {
    if (!srcset) return;
    const parts = srcset.split(",").map((s) => s.trim().split(/\\s+/)[0]).filter(Boolean);
    push(parts[parts.length - 1]);
  };
  document.querySelectorAll("img").forEach((img) => {
    push(img.currentSrc || img.src);
    push(img.getAttribute("data-src"));
    push(img.getAttribute("data-zoom-image"));
    push(img.getAttribute("data-large_image"));
    last(img.getAttribute("srcset") || img.getAttribute("data-srcset"));
  });
  document.querySelectorAll("source").forEach((s) => last(s.getAttribute("srcset") || s.getAttribute("data-srcset")));
  return out;
})()`;

/**
 * Render the page in headless Chromium and return HTML plus every image src
 * visible in the DOM (incl. lazy-loaded data-src / srcset).
 */
export async function renderPage(url: URL, timeoutMs = 25000): Promise<PageData> {
  const context = await newContext();
  try {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", { get: () => undefined });
    });
    // Save bandwidth: block fonts/media but keep images (some sites set product
    // images via JS once they load).
    await context.route("**/*", (route) => {
      const type = route.request().resourceType();
      if (type === "font" || type === "media") return route.abort();
      return route.continue();
    });

    const page = await context.newPage();
    await page.goto(url.toString(), { waitUntil: "domcontentloaded", timeout: timeoutMs });
    try {
      await page.waitForLoadState("networkidle", { timeout: 8000 });
    } catch {
      /* networkidle never happens on some sites; fine */
    }
    // JS challenge pages (Kasada etc.) solve themselves and reload if we look
    // human enough; give them a moment before judging.
    for (let i = 0; i < 4 && CHALLENGE_TITLE.test(await page.title()); i++) {
      await page.waitForTimeout(2500);
    }
    // Nudge lazy loaders.
    await page.evaluate(() => window.scrollBy(0, 600)).catch(() => {});
    await page.waitForTimeout(800);

    const html = await page.content();
    if (looksBlocked(html)) throw new BlockedError("bot wall (rendered)");

    // Passed as a string so no bundler/transpiler helper calls (e.g. esbuild's
    // __name) leak into the page where they don't exist.
    const domImages = (await page.evaluate(COLLECT_IMAGES_JS).catch(() => [])) as string[];

    return { html, finalUrl: page.url(), domImages };
  } finally {
    await context.close().catch(() => {});
  }
}

export async function closeBrowser(): Promise<void> {
  const p = globalThis.__windowShopBrowser;
  if (p) {
    globalThis.__windowShopBrowser = undefined;
    const b = await p.catch(() => undefined);
    await b?.close().catch(() => {});
  }
}
