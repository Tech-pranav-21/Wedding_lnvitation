# Neha & Vikram — Wedding Invitation Website

A static, frontend-only digital wedding invitation for **Neha Jasud & Vikram Mahale** (**Sunday, 24 January 2027 · Pheras · 3:00 PM IST · Mayur Lawns, Shirur**), blending traditional Indian emerald green, ivory, and antique gold Mughal design with a modern accessible web experience.

The website is publicly accessible with no login, no registration, no RSVP system, no backend, and no database.

**Live website:** `https://tech-pranav-21.github.io/Wedding_lnvitation/`

## Technologies Used

- **HTML5** — semantic landmarks, shared inline SVG motif sprite, native `<dialog>` lightbox, Open Graph metadata, and Web App Manifest
- **CSS3** — custom properties, Flexbox, Grid, 3D transforms, `clip-path`, ornamental dividers, reduced-motion support, `:focus-visible` indicators, shimmer placeholders, and `@media print` stylesheet
- **Vanilla JavaScript (ES2017+)** — opening sequence, scroll reveal interactions, `IntersectionObserver`, Pointer Events, Web Animations API, Web Share API with Clipboard fallback, live countdown, accessible carousel & lightbox, dynamic Canvas poster generator, and Service Worker registration
- **HTML5 Canvas 2D** — procedural marble backdrop, lacquer box textures, floral sprays, painted wedding scene, frosted card overlays, parchment scroll, petal bursts, and downloadable 1080×1920 PNG poster
- **Responsive Images** — WebP variants (`500w` and full-size) with JPEG fallbacks via `<picture>`
- **Google Fonts** (`Cormorant Garamond`, `Lato`) with local fallback fonts in `assets/fonts/` (`font-display: swap`)
- **PWA** — lightweight `manifest.webmanifest` and versioned `sw.js` service worker

No runtime frameworks, build tools, or backend dependencies are required.

## Folder Structure

```text
Wedding_lnvitation/
├── index.html
├── manifest.webmanifest
├── sw.js
├── assets/
│   ├── calendar/
│   │   └── neha-vikram-wedding.ics
│   ├── css/
│   │   └── styles.css
│   ├── fonts/
│   │   ├── lato-fb-400.woff2
│   │   ├── lato-fb-700.woff2
│   │   ├── serif-fb-400-500.woff
│   │   ├── serif-fb-600-700.woff
│   │   └── serif-fb-italic.woff
│   ├── icons/
│   │   ├── apple-touch-icon.png
│   │   ├── favicon.svg
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   ├── invite-qr.png
│   │   └── invite-qr.svg
│   ├── images/
│   │   ├── couple-1-500.webp
│   │   ├── couple-1.jpg
│   │   ├── couple-1.webp
│   │   ├── couple-2-500.webp
│   │   ├── couple-2.jpg
│   │   └── couple-2.webp
│   └── js/
│       └── main.js
├── tests/
│   └── verify.py
├── .github/
│   └── workflows/
│       └── ci.yml
├── README.md
└── .gitignore
```

## Running Locally

Serve the site over HTTP (required for Service Worker, Canvas backdrop export, and relative font/image loading):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

*(VS Code Live Server or `npx serve .` also work.)*

## Deploying

This is a zero-build static site compatible with GitHub Pages project hosting:

- **GitHub Pages:** Branch `main`, root folder `/` → `https://tech-pranav-21.github.io/Wedding_lnvitation/`
- **Other static hosts (Netlify / Cloudflare Pages / Vercel):** Publish directory `.`, no build command.

All asset links use relative paths without leading slashes so the site works cleanly under `/Wedding_lnvitation/`.

## Sharing, QR Code, Poster & Printing

- **Native Share & Copy Link:** Uses the Web Share API (`navigator.share`) when supported, falling back gracefully to Clipboard copy with inline and screen-reader feedback. Shares the canonical live URL.
- **QR Code:** Generated locally with no third-party tracking (`assets/icons/invite-qr.svg` and `assets/icons/invite-qr.png`), pointing to `https://tech-pranav-21.github.io/Wedding_lnvitation/` and verified by decoding with `jsQR`.
  - QR generation attribution: generated during build using [`qrcode`](https://www.npmjs.com/package/qrcode) (**MIT License**) and verified using [`jsqr`](https://www.npmjs.com/package/jsqr) (**Apache-2.0 License**). Neither library is bundled at runtime.
- **Downloadable Poster:** Generates a 1080×1920 PNG poster on demand via HTML5 Canvas using only confirmed wedding details, the genuine couple photograph, and the local QR code PNG.
- **Print View:** `@media print` hides interactive controls, overlays, and duplicate carousel slides, expands the Save the Date scroll, displays both couple photos once, and preserves emerald/ivory/gold styling where browsers support it.
- **Calendar:** Uses a valid all-day Google Calendar entry (`20270124/20270125`) and a downloadable RFC 5545 `.ics` file (`assets/calendar/neha-vikram-wedding.ics`) noting **Pheras at 3:00 PM IST** without inventing an unconfirmed end time.

## Offline / PWA Behavior

- `manifest.webmanifest` enables installability with emerald/ivory theme colors and PNG/SVG icons.
- `sw.js` uses cache version `neha-vikram-wedding-v1`:
  - **HTML navigations:** Network-first (ensuring fresh deployments appear immediately online, falling back to cached `index.html` offline).
  - **Same-origin static assets:** Stale-while-revalidate.
  - **Updates:** Old `neha-vikram-wedding-*` caches are automatically deleted on service worker activation.
- When offline, a subtle status banner (`#netBadge`) informs guests that the saved invitation is displayed.

## Automated Testing & Accessibility

Run the full local verification suite (static checks, relative paths, JS syntax, Playwright E2E across `390×844`, `768×1024`, `1280×800`, and `844×390`, print, reduced-motion, offline PWA, and `axe-core` WCAG 2.2 AA scans):

```bash
pip install playwright
python3 -m playwright install chromium
npm install --no-save axe-core
python3 tests/verify.py
```

The same suite runs automatically in GitHub Actions (`.github/workflows/ci.yml`) on every push and pull request to `main`, including QR decoding verification.

### Checks requiring manual review (automated tools cannot guarantee)
- Screen-reader announcement quality on real iOS VoiceOver and Android TalkBack devices
- Cross-browser visual parity in Safari/iOS WebKit, Firefox, and Edge
- Physical QR code scan test from a phone camera on screen and on printed paper
- WhatsApp/social preview card rendering on the live URL after deployment

## Maintenance Instructions

- **Adding confirmed Grand Reception or ceremony details:** Update the relevant section in `index.html`, the `FUN` array in `assets/js/main.js`, and `assets/calendar/neha-vikram-wedding.ics` (plus `tests/verify.py` assertions).
- **Updating cached assets after edits:** Bump `CACHE_VERSION` in `sw.js` (e.g., to `neha-vikram-wedding-v2`) when changing cached CSS/JS/images.
- **Adding approved photos:** Add WebP (`500w` + full) and JPEG fallback files to `assets/images/`, register them in `GALLERY` inside `assets/js/main.js`, and add the `500w` WebP path to `CORE_ASSETS` in `sw.js`.
- **Do not publish unconfirmed timings, dress codes, addresses, or reception details as fact.**
