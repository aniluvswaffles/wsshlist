export type ImageCandidate = {
  url: string;
  /** Higher = more likely to be the real product photo. */
  score: number;
  source: string;
};

export type ScrapedProduct = {
  url: string;
  store: string;
  title: string;
  /** Price in cents, or null if not found. */
  price: number | null;
  currency: string;
  image_url: string | null;
  image_candidates: string[];
  /** Which path produced the result; useful for debugging. */
  via: string;
  /** Human-readable note when we only got partial data (e.g. bot wall). */
  warning?: string;
};

export type PartialProduct = {
  title?: string;
  price?: number | null;
  currency?: string;
  images?: ImageCandidate[];
  /** Set when a page is clearly a bot wall / captcha / not a product page. */
  blocked?: boolean;
};

export type PageData = {
  html: string;
  finalUrl: string;
  /** Extra image srcs collected from a rendered DOM (Playwright only). */
  domImages?: string[];
};

/**
 * A store adapter. Return a partial product; anything missing is filled in by
 * the generic extractor. Return `undefined` to skip and fall through.
 */
export type SiteAdapter = {
  name: string;
  match: (url: URL) => boolean;
  /** Called before any HTML fetch; may hit a store API directly. */
  fetchDirect?: (url: URL) => Promise<PartialProduct | undefined>;
  /** Called with fetched/rendered HTML to pull store-specific fields. */
  fromHtml?: (url: URL, page: PageData) => PartialProduct | undefined;
  /** Force the headless browser for this store. */
  needsBrowser?: boolean;
};
