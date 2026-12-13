# wsshlist

Paste a product link, get a dressed display window: photo, name, store, price, running total. Styled like however YOU choose :))).

## Run it

### Open a terminal

You need a terminal so you can type the commands below. Do this first:

- **Mac:** press **Command + Space**, type **Terminal**, press **Return**. (Or open **Finder → Applications → Utilities → Terminal**.)
- **Windows:** press **Windows**, type **PowerShell** or **Command Prompt**, press **Enter**.
- **In Cursor / VS Code:** **Terminal → New Terminal** (or **Control + \`** / **Control + ~**).

Open the terminal in this project folder (the one that contains `package.json`). In VS Code or Cursor, **Terminal → New Terminal** usually opens in the project folder automatically.

If you opened the Mac Terminal app separately, type `cd ` (include the space), drag the project folder from Finder into the Terminal window, then press **Return**. You can run `ls` to check that you're in the right folder; it should show `package.json`.

### Install and start

```bash
npm install
npx playwright install chromium   # one-time, for stores that block plain fetches
npm run dev
```

After Chromium finishes installing, start the app from the **same** terminal:

Whenever you want to run it again, open a terminal in the project folder as described above, then run:
```bash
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
| **Export** | Copy list, download CSV, or print |
| **Help** | How to use wsshlist |

## How links get read

1. **Store API shortcut** – Shopify stores (Princess Polly, Oh Polly, Edikted, …) expose `/products/<handle>.js`; Target has Redsky.
2. **Plain fetch** – JSON-LD `Product`, Open Graph tags, embedded JSON.
3. **Headless browser** – installed Google Chrome (or Playwright Chromium) for bot-walled stores.
4. **Blocked** – Urban Outfitters / Walmart CAPTCHA walls: the link still saves; fill photo + price in Edit.

Hover a card → **↻ photo** cycles candidates, **☆** stars it, **✎ edit** for manual fixes.

Data lives in `data/window-shop.db` (SQLite, gitignored).
