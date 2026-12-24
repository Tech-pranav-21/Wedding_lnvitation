# Wedding Photo Gallery Assets

This directory structure is prepared for future **family-approved photographs** only. Do not place stock images, AI-generated imagery, or unapproved photos here.

Existing live couple photos remain at `assets/images/couple-1*` and `assets/images/couple-2*` until the family chooses to reorganize or expand the gallery.

## Folder Purpose

| Folder | Purpose |
|---|---|
| `couple/` | Approved portraits and moments of Neha & Vikram |
| `family/` | Approved photographs of the Jasud & Mahale families |
| `celebration/` | Approved photos from confirmed wedding ceremonies and celebrations |
| `venue/` | Approved venue photographs of Mayur Lawns, Shirur |

## Recommended Formats & Optimization

- **Primary format:** **WebP** (`quality: 80–82`)
- **Compatibility fallback:** **JPEG** (progressive, `quality: 80–84`)
- **Thumbnail size:** `500px` wide (for `250px` cards at 2× DPR; target **< 80 KB** each)
- **Full-screen lightbox size:** `1000–1400px` on the long edge (target **< 220 KB** each)
- **Aspect ratio:**
  - Portrait cards & arch frames: **2:3** (`500×750` thumb, `1000×1500` full)
  - Landscape venue/group photos: **3:2** or **4:3** (mark with appropriate `aspect` handling)
- Strip unnecessary EXIF metadata (such as GPS coordinates) before committing.

## Filename Conventions

Use lowercase kebab-case with category and zero-padded index:

- `couple-01-500.webp`, `couple-01.webp`, `couple-01.jpg`
- `family-jasud-01-500.webp`, `family-jasud-01.webp`, `family-jasud-01.jpg`
- `venue-mayur-lawns-01-500.webp`, `venue-mayur-lawns-01.webp`, `venue-mayur-lawns-01.jpg`

## How to Add New Approved Photos

1. Save optimized WebP thumbnail (`-500.webp`), full WebP (`.webp`), and JPEG fallback (`.jpg`) into the matching folder above.
2. Add an entry to the `GALLERY` array in `assets/js/main.js` with `src500`, `srcFull`, `fallback`, `captionKey`, `altKey`, and optional `category`.
3. Add the corresponding English (`en`) and Marathi (`mr`) caption and descriptive `alt` text entries inside `assets/js/i18n.js`.
4. Add thumbnail paths to `CORE_ASSETS` in `sw.js` and bump `CACHE_VERSION` so guests receive the updated gallery cleanly.
5. Run `python3 tests/verify.py` to confirm asset paths, lazy loading, lightbox keyboard/swipe navigation, and `axe-core` accessibility.
