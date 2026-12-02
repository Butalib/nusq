# نُسق · nusq

**Free LTR/RTL text direction converter with Markdown preview.**

أصلح النص المختلط عربي/إنجليزي محليًا في المتصفح — مع عزل الكود والروابط ومعاينة Markdown كما يكتبها وكلاء الذكاء الاصطناعي.

[![License: MIT](https://img.shields.io/badge/License-MIT-0c6e5f.svg)](LICENSE)
[![Built with](https://img.shields.io/badge/stack-HTML%20%2F%20CSS%20%2F%20JS-14927e.svg)](#)

---

## What it does

| Feature | Description |
| --- | --- |
| **Direction fix** | Convert / preview LTR ↔ RTL without translating |
| **BiDi isolation** | Keep English, URLs, and code readable inside Arabic text |
| **Markdown preview** | Headings, lists, tables, code fences — not raw symbols only |
| **Unicode marks** | RLM, LRM, embeds, isolates — optional per line |
| **Privacy** | Runs 100% in the browser — no upload, no account |

---

## Live demo

After you deploy (e.g. Cloudflare Pages), put the URL here:

> **https://nusq.app** *(update after deploy)*

---

## Quick start

No build step. Open the folder with any static server:

```bash
npx serve .
```

Then open the printed local URL (usually `http://localhost:3000`).

Or open `index.html` directly in the browser (some clipboard features need `http://`).

---

## Project structure

```text
nusq/
├── index.html          # App + SEO
├── css/main.css
├── js/
│   ├── app.js              # UI entry (ES module)
│   └── services/
│       ├── index.js        # Barrel exports
│       ├── bidi.js         # Direction + Unicode marks
│       ├── plaintext.js    # Soft plain-text formatting
│       ├── markdown.js     # Formatted preview
│       ├── i18n.js         # AR / EN UI
│       ├── seo.js          # Meta / JSON-LD sync
│       └── export.js       # txt / md / pdf / docx export
├── assets/
│   ├── favicon.svg
│   └── og-image.jpg
├── _headers            # Cloudflare Pages headers
├── _redirects          # Cloudflare Pages redirects
├── robots.txt
├── sitemap.xml
└── site.webmanifest
```

---

## Deploy on Cloudflare

### Option A — Wrangler (like dr-makram)

Config file: `wrangler.jsonc`

```bash
npx wrangler deploy
```

No build step. Static assets are served from the repo root.

### Option B — Cloudflare Pages (Git)

1. Push this repo to GitHub.
2. In Cloudflare → **Workers & Pages** → **Create** → **Pages** → connect the repo.
3. Build settings:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (or `.`)
4. Deploy.

`_headers` and `_redirects` are picked up automatically by Cloudflare Pages.

Update the domain in:

- `index.html` (canonical / Open Graph)
- `robots.txt`
- `sitemap.xml`
- `js/services/seo.js` → `SITE_ORIGIN`

---

## Usage

1. Paste mixed Arabic/English or AI-agent Markdown into **Input**.
2. Choose **RTL** (or Auto) and keep **Isolate mixed runs** on.
3. Review **Formatted preview**.
4. **Copy** or **Save** — add Unicode marks if WhatsApp/Word drops direction.

UI language: toggle **EN / AR** in the header (`?lang=en` / `?lang=ar`).

---

## License

MIT — free to use, fork, and ship.
