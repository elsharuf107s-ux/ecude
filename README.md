# Grounded Brick & Stone — marketing site

A five-page static marketing site for a residential and commercial masonry
contractor. Each page is a single self-contained HTML file: all CSS and JS are
inline, there is no build step, no framework, no CDN and no network calls at
runtime. Assets live in `./assets` and are referenced by relative path.

| Page | File |
| --- | --- |
| Home | `index.html` |
| Services | `services.html` |
| Our Work | `work.html` |
| About | `about.html` |
| Contact | `contact.html` |

Open `index.html` directly in a browser, or serve the folder with any static
host (`npx http-server .`, GitHub Pages, S3, Netlify — all work as-is).

---

## Before this goes live

Five things are placeholders. Nothing else needs touching.

**1. Business details.** The company is named *Grounded Brick & Stone* (from the
supplied brand sheet); the city, phone, email, address, licence number and
founding year are invented stand-ins. They appear in the page copy, the footer,
the `tel:`/`mailto:` links and the JSON-LD block on every page. Search and
replace:

| Placeholder | Occurrences |
| --- | --- |
| `Grand Rapids`, `Michigan` / `MI` | copy, titles, meta, JSON-LD |
| `(616) 555-0142` and `+16165550142` | header, footer, contact, JSON-LD |
| `office@groundedbrickandstone.com` | footer, contact, JSON-LD |
| `2214 Buchanan Ave SW`, `49507` | footer, contact, JSON-LD |
| `2102-198744` (licence) | footer, about, home figures |
| `www.groundedbrickandstone.com` | canonical, OG and JSON-LD URLs |
| Crew names, neighbourhood list, testimonial | about, home |

The neighbourhood list on **About** is real West Michigan localities — swap it
for the actual service area.

**2. Photography.** Every `.jpg` in `assets/` is a rendered stand-in at the
exact dimensions the layout expects, so the pages are reviewable today. Replace
each with the real photo **at the same filename and the same pixel dimensions**
and nothing else has to change:

```
hero-desktop.jpg   2400x1400     about-wide.jpg     2000x1000
hero-mobile.jpg    1200x1600     cta-band.jpg       2400x800  (dark, low contrast)
service-01..06.jpg 1200x900      gallery-01..12.jpg 1600x1200
avatar-01..03.jpg   400x400
```

`tools/photos.js` regenerates the stand-ins if you need them again.

**3. Alt text.** Each image has descriptive alt text written against the
*intended* subject. Once the real photos are in, re-read the alt attributes and
correct anything the photo does not actually show.

**4. The contact form.** `contact.html` posts nowhere. The `<form action="#">`
is marked `data-demo="true"` and there is an HTML comment above it. Point the
action at your handler (Formspree, Netlify Forms, a mail script) and delete the
`e.preventDefault()` branch that shows the fake confirmation. Client-side
validation and the file input work as-is and can stay.

**5. The map.** `contact.html` has a bordered placeholder block with the Google
Maps `<iframe>` snippet in an HTML comment directly above it. Paste in your
embed ID and swap the two.

---

## Assets that are final

These were authored for the project and need no replacement:

- `logo-primary.svg` — mark plus wordmark, 660×200 viewBox. The wordmark is
  live text pinned with `textLength`, so it holds its proportions even where
  the preferred font is missing. Convert to outlines if you want it exact.
- `logo-mark.svg` — the arch-and-trowel mark alone, 200×200.
- `favicon-512.png` — the mark on a dark rounded tile.
- `texture-brick.png` — 600×600 seamless running bond, used once site-wide at
  5% opacity behind the dark band on **Contact**.
- `icons/` — six 2px line icons (trowel, level, chimney, stone, brick, arch)
  used as section annotations on **Services**. They carry an explicit
  `#6B6560` stroke because they are referenced via `<img>`, where
  `currentColor` cannot reach them.

---

## Design system

Laid out as an architect's elevation sheet: a 1240px sheet with an 18% left
margin column that stays empty except for section numbers and small-caps
labels, full-bleed 1px hairlines between sections, and content justified
against that structural left edge rather than centred.

- **Palette** — `#FAF8F5` paper, `#1C1917` ink, `#6B6560` mortar (secondary
  text and rules), `#8B3A2B` fired brick. Brick is reserved for links plus one
  accent element per page.
- **Type** — an old-style serif stack for headings (Iowan Old Style → Sitka →
  Charter → Palatino → Georgia), a neutral system sans for body and labels.
  System stacks only, so there are no font files to load.
- **Motion** — 400ms/12px fade-and-rise on section entry via
  `IntersectionObserver`, and a header that condenses past 40px of scroll.
  Both are disabled under `prefers-reduced-motion`. With JavaScript off,
  everything renders visible.

The left margin column collapses below 900px and section numbers move inline
above their labels.

---

## Verified

Chromium, at 375 / 768 / 1440:

- no console errors, no failed requests, no horizontal overflow on any page
- one `<h1>` per page, no skipped heading levels, alt text on every image,
  every form control labelled
- `<picture>` swaps `hero-mobile.jpg` below 768px (confirmed at the 767/768
  boundary)
- LocalBusiness JSON-LD with a six-service `hasOfferCatalog` parses on all five
  pages; OG tags, canonical and favicons present and unique per page
- gallery filter, lightbox (click / arrow keys / Escape / focus return / tab
  trap), service-row hover expansion and form validation all behave

---

## `tools/` — optional

The site does not depend on these; you can delete the folder. They exist
because the shared header, footer, CSS and JSON-LD are duplicated across five
self-contained files by design, and hand-editing five copies drifts.

```
node tools/build.js .              # regenerate the five HTML pages
python3 tools/gen_assets.py assets # regenerate logo, icons, texture, favicon
node tools/photos.js assets        # regenerate placeholder photography
```

`build.js` holds the copy, the service and gallery data, and the single source
of the stylesheet. Edit there and rebuild, or abandon the tool and edit the
HTML directly — both are fine.

Note that `photos.js` needs Playwright and will overwrite real photography with
stand-ins; do not run it after the real images are in place.
