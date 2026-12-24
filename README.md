# Neha & Vikram — Wedding Invitation Website

A static, frontend-only digital wedding invitation for **Neha Jasud & Vikram Mahale** (**Sunday, 24 January 2027 · Pheras · 3:00 PM · Mayur Lawns, Shirur**), styled in an emerald green, ivory, and gold Mughal garden aesthetic.

The website is publicly accessible with no login, no registration, no RSVP system, no backend, and no database.

## Technologies Used

- **HTML5** — semantic page structure, Open Graph metadata, and inline decorative/illustrative SVGs
- **CSS3** — custom properties, Flexbox, Grid, 3D transforms, `clip-path`, keyframe animations, reduced-motion support, focus indicators, and safe-area support
- **Vanilla JavaScript (ES2017+)** — opening sequence, scroll reveal interactions, `IntersectionObserver`, Pointer Events, Web Animations API, Clipboard API, live countdown, and accessible carousel logic
- **HTML5 Canvas 2D** — procedural marble backdrop, lacquer box textures, floral sprays, painted wedding scene, frosted card overlays, parchment scroll, and petal effects
- **Google Fonts** (`Cormorant Garamond`, `Lato`) with local fallback fonts in `assets/fonts/`

No frontend frameworks, build tools, or backend dependencies are required.

## Folder Structure

```text
Wedding_lnvitation/
├── index.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── main.js
│   ├── icons/
│   │   └── favicon.svg
│   ├── images/
│   │   ├── couple-1.jpg
│   │   └── couple-2.jpg
│   └── fonts/
│       ├── lato-fb-400.woff2
│       ├── lato-fb-700.woff2
│       ├── serif-fb-400-500.woff
│       ├── serif-fb-600-700.woff
│       └── serif-fb-italic.woff
├── README.md
└── .gitignore
```

## Running Locally

Because the site uses local fonts and images (including a Canvas backdrop render), run it through a local static HTTP server rather than `file://`:

```bash
# Using Python 3
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

*(Alternatively, use VS Code Live Server or `npx serve .`.)*

## Deploying

This is a zero-build static site and can be deployed directly to any static host:

- **GitHub Pages:** Live at `https://tech-pranav-21.github.io/Wedding_lnvitation/` (deployed from branch `main`, root folder `/`).
- **Netlify / Cloudflare Pages / Vercel:** Connect the repository with no build command and publish directory `.`.

## Current Project Status

- **Completed:**
  - Modular restructuring into separate HTML, CSS, JavaScript, icon, image, and font assets
  - Arranged-marriage wording (`Two Families, One Beautiful Union`, `Together with family blessings`, `A New Beginning`, `With love and blessings`, `Jasud & Mahale` closing order)
  - Confirmed-only wedding details (`24 January 2027`, `Pheras · 3:00 PM`, `Mayur Lawns, Shirur`; unconfirmed ceremony/end-time details removed)
  - Accessibility improvements (reduced-motion CSS/JS, `:focus-visible`, single `<h1>` with fallback text, keyboard-accessible opening/scroll/carousel controls, ARIA attributes, polite live announcements, WCAG AA contrast fixes, and 44×44 px dot/song touch targets)
  - Runtime hygiene (SVG favicon, Open Graph title/description/URL metadata, listener cleanup, pauseable animation loop, countdown interval stop)
- **Pending Future Enhancements (not yet implemented):**
  - WhatsApp share button and invitation QR code
  - Open Graph image (`og:image`) once an approved preview image is supplied
  - Embedded background music player with play/pause controls (requires licensed audio file)
  - Grand Reception date, time, and venue details (to be added once confirmed)
  - Any additional confirmed ceremonies, family details, or photos
