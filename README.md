# wsshlist

Paste a product link, get a dressed display window: photo, name, store, price, running total. Styled like however YOU choose :))).

## Run it

### Open a terminal

You need a terminal so you can type the commands below. Do this first:

- **Mac:** press **Command + Space**, type **Terminal**, press **Return**. (Or open **Finder → Applications → Utilities → Terminal**.)
- **Windows:** press **Windows**, type **PowerShell** or **Command Prompt**, press **Enter**.
- **In Cursor / VS Code:** **Terminal → New Terminal** (or **Control + \`** / **Control + ~**).

Then `cd` into this project folder (the one that contains `package.json`). Swap `path/to/wsshlist` for the real folder on your computer:

```bash
cd path/to/wsshlist
```

### First time: install

```bash
npm install
npx playwright install chromium   # one-time, for stores that block plain fetches
```

After Chromium finishes installing, start the app from the **same** terminal:

```bash
npm run dev
```

### Every other time

Whenever you want to run it, just put these commands in terminal <3

```bash
cd path/to/wsshlist
npm run dev
```

When it says the server is ready, open **http://localhost:3000** in your browser. Leave the terminal window open while you use the app; press **Control + C** in that terminal to stop it.

## Toolbar pages

| Tab | What it does |
|---|---|
| **Window** | Paste product links into your wishlist display |
| **Stores** | Save store homepages and click to open them |
| **Notes** | Sizes, coupons, reminders |
| **Budget** | Set a spending cap; totals by store |
| **Stars** | Shortlist — star items from the Window |
| **Surprise** | Random pick when you can't decide |
| **Look** | Colors, palettes, and how items are displayed |
| **Export** | Copy list, download CSV, or print |
| **Help** | How to use wsshlist |

## How links get read

1. **Store API shortcut** – Shopify stores (Princess Polly, Oh Polly, Edikted, …) expose `/products/<handle>.js`; Target has Redsky.
2. **Plain fetch** – JSON-LD `Product`, Open Graph tags, embedded JSON.
3. **Headless browser** – installed Google Chrome (or Playwright Chromium) for bot-walled stores.
4. **Blocked** – Urban Outfitters / Walmart CAPTCHA walls: the link still saves; fill photo + price in Edit.

Hover a card → **↻ photo** cycles candidates, **☆** stars it, **✎ edit** for manual fixes.

Data lives in `data/window-shop.db` (SQLite, gitignored).
