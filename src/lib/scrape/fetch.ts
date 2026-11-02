import type { PageData } from "./types";

export const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Cache-Control": "no-cache",
  Pragma: "no-cache",
  "Upgrade-Insecure-Requests": "1",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-User": "?1",
};

export class BlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BlockedError";
  }
}

/** Page titles that are unmistakably a bot wall. */
const BLOCKED_TITLES = [
  /Robot Check/i,
  /Robot or human/i, // Walmart (PerimeterX)
  /Access Denied/i,
  /Pardon Our Interruption/i,
  /Just a moment/i, // Cloudflare
  /Client Challenge/i, // Kasada (Hollister, A&F)
  /Access to this page has been denied/i, // PerimeterX
  /Request unsuccessful/i, // Incapsula
  /Attention Required/i,
  /Are you a human/i,
  /Security Check/i,
  /Bot Detection/i,
  /Please verify you are a human/i,
];

/** Body phrases that only ever appear on challenge pages. */
const BLOCKED_BODY = [
  /Enter the characters you see below/i,
  /Sorry, we just need to make sure you're not a robot/i,
  /cf-browser-verification/i,
  /_Incapsula_Resource/i,
  /distil_r_captcha/i,
  /name="description" content="px-captcha"/i,
  /Reference #\d+\.[0-9a-f]+\.\d+\.[0-9a-f]+/i, // Akamai error page
];

export function looksBlocked(html: string): boolean {
  if (html.length < 1500) return true;
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "";
  if (BLOCKED_TITLES.some((re) => re.test(title))) return true;
  // Real product pages are big. Challenge pages are tiny but can mention "captcha" in loader scripts.
  const head = html.slice(0, 30000);
  if (BLOCKED_BODY.some((re) => re.test(head))) return true;
  return html.length < 8000 && /captcha/i.test(head);
}

export async function fetchHtml(url: URL, timeoutMs = 10000): Promise<PageData> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: BROWSER_HEADERS,
      redirect: "follow",
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (res.status === 403 || res.status === 429 || res.status === 503) {
      throw new BlockedError(`HTTP ${res.status}`);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    if (looksBlocked(html)) throw new BlockedError("bot wall");
    return { html, finalUrl: res.url || url.toString() };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchJson<T = unknown>(url: string | URL, timeoutMs = 10000): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": BROWSER_HEADERS["User-Agent"],
        Accept: "*/*",
        "Accept-Language": BROWSER_HEADERS["Accept-Language"],
      },
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}
