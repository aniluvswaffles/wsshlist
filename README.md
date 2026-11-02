# Window Shop

Paste a product link, get a dressed display window: photo, name, store, price, running total. Styled like a department-store holiday window inside a 1999 AOL browser.

## Run it

```bash
npm install
npx playwright install chromium   # one-time, for stores that block plain fetches
npm run dev
```

Open http://localhost:3000, paste a link into the Address bar, done.

## How links get read

1. **Store API shortcut** – Shopify stores (Princess Polly, Oh Polly, Edikted, White Fox, …) expose `/products/<handle>.js`; Target has Redsky. No HTML needed.
2. **Plain fetch** – JSON-LD `Product`, Open Graph tags, embedded JSON.
3. **Headless browser** – your installed Google Chrome (or Playwright's Chromium) renders the page for stores behind bot walls (Amazon, Hollister, Target pricing).
4. **Blocked** – some stores (Urban Outfitters, Walmart) use CAPTCHA walls that can't be passed automatically. The link is still saved with a name taken from the URL, and the Properties dialog opens so you can paste a photo URL and price by hand.

### Picking the right photo

Stores often put a video or lifestyle shot in the first gallery slot. `src/lib/scrape/images.ts` ranks every image found, skips video posters/thumbnails/swatches, trusts `og:image` less when the page also has `og:video`, and prefers on-model/front slots (Shopify `media` types, Hollister `_model1`, URBN `_b`). Hover a card and hit **↻ photo** to cycle through the other photos it found, or **✎ edit** to paste any image URL.

## Layout

- `src/lib/scrape/` – fetch, Playwright, generic extractor, image ranking, per-store adapters in `sites/`
- `src/lib/db.ts` – SQLite (`data/window-shop.db`, created on first run)
- `src/app/api/` – `items`, `collections`, `img` (hotlink proxy)
- `src/components/` – the window: curtains, tabs, paste bar, display cards, totals bar, sparkle trail

Tabs are collections. Double-click a tab to rename it; the × on the active tab deletes it.
