# Neha & Vikram — Wedding Invitation Website

A static, frontend-only digital wedding invitation for **Neha Jasud & Vikram Mahale** (**Sunday, 24 January 2027 · Pheras · 3:00 PM IST · Mayur Lawns, Shirur**), blending traditional Indian emerald green, ivory, and antique gold Mughal design with a modern, bilingual, accessible web experience.

The website is publicly accessible with no login, no registration, no RSVP system, no backend, and no database.

**Live website:** `https://tech-pranav-21.github.io/Wedding_lnvitation/`

## Technologies Used

- **HTML5** — semantic landmarks, shared inline SVG motif sprite, native `<dialog>` lightbox, `<details>` FAQ accordion, Open Graph / Twitter Card metadata, and Web App Manifest
- **CSS3** — custom properties, Flexbox, Grid, 3D transforms, `clip-path`, glassmorphism with solid fallbacks, Devanagari typography rules, ornamental dividers, ambient gold motes, reduced-motion support, `:focus-visible` indicators, shimmer placeholders, and `@media print` stylesheet
- **Vanilla JavaScript (ES2017+)** — centralized EN/MR i18n dictionary, sticky navigation & mobile drawer, opening sequence, `IntersectionObserver`, Pointer Events, Web Animations API, Web Share API with Clipboard fallback, live countdown, Arch/Grid gallery + lightbox, optional Family Voice Greeting player, dynamic Canvas poster generator, and Service Worker registration
- **HTML5 Canvas 2D** — procedural marble backdrop, lacquer box textures, floral sprays, painted wedding scene, frosted card overlays, parchment scroll, petal bursts, and downloadable 1080×1920 PNG poster
- **Responsive Images** — WebP variants (`500w` and full-size) with JPEG fallbacks via `<picture>` + original 1200×630 `og-preview.png`
- **Google Fonts** (`Cormorant Garamond`, `Lato`, `Noto Serif Devanagari`, `Noto Sans Devanagari`) with local fallback fonts in `assets/fonts/` (`font-display: swap`)
- **PWA** — lightweight `manifest.webmanifest` and versioned `sw.js` service worker (`neha-vikram-wedding-v2`)

No runtime frameworks, build tools, or backend dependencies are required.

## Folder Structure

```text
Wedding_lnvitation/
├── index.html
├── manifest.webmanifest
├── sw.js
├── assets/
│   ├── audio/
│   │   └── family-greeting/
│   │       └── README.md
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
│   │   ├── gallery/
│   │   │   ├── couple/
│   │   │   ├── family/
│   │   │   ├── celebration/
│   │   │   ├── venue/
│   │   │   └── README.md
│   │   ├── couple-1-500.webp
│   │   ├── couple-1.jpg
│   │   ├── couple-1.webp
│   │   ├── couple-2-500.webp
│   │   ├── couple-2.jpg
│   │   ├── couple-2.webp
│   │   └── og-preview.png
│   └── js/
│       ├── i18n.js
│       └── main.js
├── tests/
│   └── verify.py
├── .github/
│   └── workflows/
│       └── ci.yml
├── README.md
└── .gitignore
```

## Key Features

- **English & Marathi Language Switch (`assets/js/i18n.js`):** Centralized dictionary translating all headings, navigation, event/family details, gallery captions, FAQs, countdown units, SVG map labels, and accessibility announcements with `localStorage` persistence and safe whole-word Devanagari rendering.
- **Smart Sticky Glass Navigation:** Glassmorphism bar appearing after opening with active section tracking, smooth scrolling (headings cleared via `scroll-margin-top`), language toggle, and an accessible mobile menu drawer.
- **Guest Information Centre (`#guest` & `#families`):** Verified couple, bride's & groom's families, ceremony details, Grand Reception status (`details to follow`), Maps & calendar actions, optional Family Voice Greeting slot, and bilingual `<details>` FAQ accordion.
- **Optional Family Voice Greeting (`assets/audio/family-greeting/`):** Shows a clean bilingual fallback notice with no broken `<audio>` element until a real family recording is supplied (see folder `README.md`).
- **Editorial Photo Gallery (`#story`):** Switch between the 3D **Arch Carousel** and responsive 2-column **Grid View** with glass-style captions; both open the single accessible `<dialog>` fullscreen lightbox (prev/next, swipe, `ArrowLeft`/`ArrowRight`, `Escape`, focus restoration). Future photo folders are ready under `assets/images/gallery/`.
- **Social Preview, Share, QR, Poster & Print:** Original 1200×630 `assets/images/og-preview.png` with Open Graph & Twitter/X metadata; native Web Share API with Clipboard fallback; locally generated zero-tracking QR code (`assets/icons/invite-qr.svg` & `.png`, built with MIT `qrcode` and verified with Apache-2.0 `jsqr`); downloadable 1080×1920 PNG poster; and A4 `@media print` stylesheet.
- **Calendar:** Valid all-day Google Calendar link (`20270124/20270125`) and RFC 5545 `.ics` download mentioning **Pheras at 3:00 PM IST** without inventing an unconfirmed end time.
- **Visual Fusion & Offline PWA:** Subtle ambient gold motes, floral corner sprays, swaying lanterns, progressive glassmorphism with solid fallbacks, `prefers-reduced-motion` support, tab-hidden animation pause, and versioned `sw.js` (`neha-vikram-wedding-v2`: network-first HTML, stale-while-revalidate static assets).

## Running Locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. (Serve over HTTP so Service Worker, Canvas export, and fonts work properly.)

## Deploying

Zero-build static site compatible with GitHub Pages project hosting:
- **GitHub Pages:** Branch `main`, root `/` → `https://tech-pranav-21.github.io/Wedding_lnvitation/`
- All local asset URLs use relative paths (no leading slashes).

## Automated Testing & CI

```bash
pip install playwright
python3 -m playwright install chromium
npm install --no-save axe-core
python3 tests/verify.py
```

`.github/workflows/ci.yml` runs static checks, relative path checks, folder/README checks, QR decode verification, Playwright E2E (EN/MR, sticky nav, mobile drawer, Guest Info, audio fallback, Arch/Grid gallery, lightbox, share/poster, print, reduced-motion, offline PWA, and viewports `390×844`, `768×1024`, `1280×800`, `844×390`), and `axe-core` WCAG 2.2 AA scans on every push and PR to `main`.

## Maintenance Notes

- **Adding family photos:** See [`assets/images/gallery/README.md`](assets/images/gallery/README.md).
- **Adding family voice greeting:** See [`assets/audio/family-greeting/README.md`](assets/audio/family-greeting/README.md).
- **Marathi transliteration review:** Confirm Devanagari spellings of names (`जासूद`, `विठ्ठल`, `मीरा`, `महाले`, `विलास`, `मनीषा`) and ceremony label (`सप्तपदी`) inside `assets/js/i18n.js`.
- **Cache updates:** Increment `CACHE_VERSION` in `sw.js` whenever cached assets change.
- **Unconfirmed details:** Do not publish unconfirmed reception info, parking, transport, accommodation, phone numbers, timings, or dress codes until confirmed by the families.
