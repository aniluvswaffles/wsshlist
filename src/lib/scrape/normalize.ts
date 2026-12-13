const TRACKING_PARAMS = [
  /^utm_/i,
  /^fbclid$/i,
  /^gclid$/i,
  /^mc_/i,
  /^ref$/i,
  /^ref_$/i,
  /^tag$/i,
  /^linkCode$/i,
  /^th$/i,
  /^psc$/i,
  /^pd_rd_/i,
  /^pf_rd_/i,
  /^_ga$/i,
  /^cm_/i,
  /^irclickid$/i,
  /^srsltid$/i,
];

/** Pull a URL out of pasted text (people paste "check this out https://..."). */
export function extractUrl(text: string): string | null {
  const trimmed = text.trim();
  const match = trimmed.match(/https?:\/\/[^\s<>"']+/i);
  if (match) return match[0];
  if (/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

export function normalizeUrl(input: string): URL {
  const raw = extractUrl(input);
  if (!raw) throw new Error("That doesn't look like a link.");
  const url = new URL(raw);
  url.hash = "";

  // Amazon: collapse to /dp/ASIN, which is stable and scrapes cleanly.
  if (/(^|\.)amazon\./i.test(url.hostname)) {
    const asin = url.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})/i)?.[1];
    if (asin) {
      url.pathname = `/dp/${asin.toUpperCase()}`;
      url.search = "";
      return url;
    }
  }

  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAMS.some((re) => re.test(key))) url.searchParams.delete(key);
  }
  return url;
}

const JUNK_SUBDOMAINS = /^(www|m|mobile|shop|us|uk|en|app|api|store|stores|cdn|my|account)$/i;

/** Turn a hostname slug into a readable label when we have no curated name. */
function prettySlug(slug: string): string {
  const lower = slug.toLowerCase();
  const curated: Record<string, string> = {
    houseofcb: "House of CB",
  };
  if (curated[lower]) return curated[lower];
  const spaced = lower
    .replace(/houseofcb/i, "house of cb")
    .replace(/([a-z])([0-9])/g, "$1 $2")
    .replace(/([0-9])([a-z])/g, "$1 $2");
  return spaced
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Best-effort store label from the URL host (handles app.shop.example.com → example). */
export function storeName(url: URL): string {
  const parts = url.hostname.toLowerCase().split(".").filter(Boolean);
  while (parts.length > 2 && JUNK_SUBDOMAINS.test(parts[0]!)) {
    parts.shift();
  }
  if (parts.length >= 3 && parts[parts.length - 2] === "co" && parts[parts.length - 1] === "uk") {
    parts.pop();
    parts.pop();
  } else if (parts.length >= 2) {
    parts.pop();
  }
  const core = parts[parts.length - 1] ?? parts[0] ?? url.hostname;
  const base = core.replace(/[^a-z0-9]/gi, "");
  const known: Record<string, string> = {
    houseofcb: "House of CB",
    amazon: "Amazon",
    target: "Target",
    urbanoutfitters: "Urban Outfitters",
    princesspolly: "Princess Polly",
    ohpolly: "Oh Polly",
    hollisterco: "Hollister",
    hollister: "Hollister",
    abercrombie: "Abercrombie",
    zara: "Zara",
    hm: "H&M",
    hm2: "H&M",
    shein: "SHEIN",
    aritzia: "Aritzia",
    sephora: "Sephora",
    ulta: "Ulta",
    nordstrom: "Nordstrom",
    lululemon: "lululemon",
    freepeople: "Free People",
    anthropologie: "Anthropologie",
    brandymelville: "Brandy Melville",
    garageclothing: "Garage",
    pacsun: "PacSun",
    revolve: "REVOLVE",
    asos: "ASOS",
    etsy: "Etsy",
    walmart: "Walmart",
    nike: "Nike",
    adidas: "adidas",
    skims: "SKIMS",
    edikted: "Edikted",
    cidershop: "Cider",
    shopcider: "Cider",
    whitefoxboutique: "White Fox",
  };
  return known[base.toLowerCase()] ?? prettySlug(base);
}
