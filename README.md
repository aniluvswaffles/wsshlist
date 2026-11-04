# wsshlist

Paste a product link, get a dressed display window: photo, name, store, price, running total. Styled like a department-store holiday window inside a 1999 AOL browser.

## Run it

```bash
npm install
npx playwright install chromium   # one-time, for stores that block plain fetches
npm run dev
```

Open http://localhost:3000.

## Toolbar pages

| Tab | What it does |
|---|---|
| **Window** | Paste product links into your wishlist display |
| **Stores** | Save store homepages and click to open them |
| **Notes** | Sizes, coupons, reminders |
| **Budget** | Set a spending cap; totals by store |
| **Stars** | Shortlist — star items from the Window |
| **Surprise** | Random pick when you can't decide |
| **Export** | Copy list, download CSV, or print |
| **Help** | How to use wsshlist |

## How links get read

1. **Store API shortcut** – Shopify stores (Princess Polly, Oh Polly, Edikted, …) expose `/products/<handle>.js`; Target has Redsky.
2. **Plain fetch** – JSON-LD `Product`, Open Graph tags, embedded JSON.
3. **Headless browser** – installed Google Chrome (or Playwright Chromium) for bot-walled stores.
4. **Blocked** – Urban Outfitters / Walmart CAPTCHA walls: the link still saves; fill photo + price in Edit.

Hover a card → **↻ photo** cycles candidates, **☆** stars it, **✎ edit** for manual fixes.

Data lives in `data/window-shop.db` (SQLite, gitignored).
