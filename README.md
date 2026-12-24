# Neha & Vikram — Wedding Invitation Website

A static, frontend-only digital wedding invitation for **Neha Jasud & Vikram Mahale** (**Sunday, 24 January 2027 · Mayur Lawns, Shirur**), styled in an emerald green, ivory, and gold Mughal garden aesthetic.

The website is publicly accessible with no login, no registration, no RSVP system, no backend, and no database.

## Technologies Used

- **HTML5** — semantic page structure and inline decorative/illustrative SVGs
- **CSS3** — custom properties, Flexbox, Grid, 3D transforms, `clip-path`, keyframe animations, and safe-area support
- **Vanilla JavaScript (ES2017+)** — opening sequence, scroll reveal interactions, `IntersectionObserver`, Pointer Events, Web Animations API, Clipboard API, live countdown, and carousel logic
- **HTML5 Canvas 2D** — procedural marble backdrop, lacquer box textures, floral sprays, painted Haldi/Wedding scenes, frosted card overlays, parchment scroll, and petal effects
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

- **GitHub Pages:** In the repository settings, open **Pages**, select branch `main` and root folder `/`, then save.
- **Netlify / Cloudflare Pages / Vercel:** Connect the repository with no build command and publish directory `.`.

## Current Project Status

- **Completed:** Modular restructuring from a single-file `index.html` into separate HTML, CSS, JavaScript, image, and font assets while preserving all existing wedding details, animations, Canvas artwork, SVGs, countdown, Google Calendar link, Google Maps directions, and YouTube music link.
- **Pending Future Enhancements (not yet implemented):**
  - Open Graph / WhatsApp link preview metadata and share button
  - Invitation QR code (requires final public hosting URL)
  - Embedded background music player with play/pause controls (requires licensed audio file)
  - Grand Reception date, time, and venue details (to be added once confirmed)
  - Adaptive tablet/desktop layout enhancements and accessibility polish (`prefers-reduced-motion`, `:focus-visible`, contrast refinements, single `<h1>`, carousel keyboard navigation)
