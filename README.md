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

Six things need attention. Everything else is finished.

**1. Business details.** The company is named *Grounded Brick & Stone* (from the
supplied brand sheet); the city, phone, email, address, license number and
founding year are invented stand-ins. They appear in the page copy, the footer,
the `tel:`/`mailto:` links and the JSON-LD block on every page. Search and
replace:

| Placeholder | Occurrences |
| --- | --- |
| `Grand Rapids`, `Michigan` / `MI` | copy, titles, meta, JSON-LD |
| `(616) 555-0142` and `+16165550142` | header, footer, contact, JSON-LD, **meta/OG descriptions**, and a **hard-coded string in the contact page's inline JS** |
| `office@groundedbrickandstone.com` | footer, contact, JSON-LD |
| `2214 Buchanan Ave SW`, `49507` | footer, contact, JSON-LD |
| `2102-198744` (license) | footer, about, home figures |
| `www.groundedbrickandstone.com` | canonical, OG and JSON-LD URLs |
| Crew names, neighborhood list, testimonial | about, home |
| `Buchanan Ave SW` **without the house number** | home, section 01 |
| `Marcus` on its own | contact hero |

The neighborhood list on **About** is real West Michigan localities — swap it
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

**4. The contact form.** `contact.html` posts nowhere, and it says so on screen
rather than pretending to succeed. To wire it up:

1. Set a real `action` on `<form id="estimateForm">`.
2. Delete the `data-demo="true"` attribute. That single attribute gates the
   "not connected to an inbox yet" branch — remove it and valid submissions
   fall through to a normal browser POST.

Do not remove the `e.preventDefault()` call: it is what keeps invalid
submissions on the page so the field errors can show. Validation, the error
summary and the file limits (five images, 8 MB each) all work as-is and should
stay. `novalidate` is applied by JavaScript at runtime, so with JS disabled the
browser's own `required` validation still runs.

**5. The map.** `contact.html` has a hairline-ruled placeholder block with the
Google Maps `<iframe>` snippet in an HTML comment directly above it. Paste in
your embed ID and swap the two.

**6. Tenure figures drift.** "Years laying brick" on the home page, the owner's
tenure on About and the meta descriptions are all derived at build time from
`BIZ.founded` in `tools/build.js` — as is the footer copyright year. If you stop
using the generator and hand-edit the HTML, those numbers freeze and will be
wrong within a year. The gallery years and each crew member's individual tenure
are literals and need updating by hand.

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
against that structural left edge rather than centered.

- **Palette** — `#FAF8F5` paper, `#1C1917` ink, `#6B6560` mortar (secondary
  text and rules), `#8B3A2B` fired brick. Brick is reserved for content links
  plus one accent element per page: the pull-quote rule on Home, an accented
  section number on Services / Our Work / About, and the submit control on
  Contact. Navigation and footer links stay mortar and ink so the accent keeps
  its weight.
- **Type** — an old-style serif stack for headings (Iowan Old Style → Sitka →
  Charter → Palatino → Georgia), a neutral system sans for body and labels.
  System stacks only, so there are no font files to load.
- **Motion** — 400ms/12px fade-and-rise on section entry via
  `IntersectionObserver`, and a header that condenses past 40px of scroll.
  Under `prefers-reduced-motion` the reveal is disabled outright and the
  header's transition is removed (it still condenses, just instantly). With
  JavaScript off, everything renders visible.
- **Print** — a `@media print` block forces revealed content visible (otherwise
  anything not yet scrolled past prints blank), flattens the dark bands to ink
  on white (Chrome drops backgrounds by default, which would print white on
  white), and unsticks the header.

The left margin column collapses below 900px and section numbers move inline
above their labels.

---

## Verified

Chromium, at 375 / 768 / 1440:

- no console errors, no failed requests, no horizontal overflow on any page
- one `<h1>` per page, no skipped heading levels, alt text on every image,
  every form control labeled
- `<picture>` swaps `hero-mobile.jpg` below 768px (confirmed at the 767/768
  boundary)
- LocalBusiness JSON-LD with a six-service `hasOfferCatalog` parses on all five
  pages; OG tags and canonical unique per page, favicons present (the same
  icon files on every page, by design)
- every non-inline tap target meets the WCAG 2.2 24x24 minimum at 375px, and
  all rendered text meets WCAG AA contrast
- lightbox marks the header, main and footer `inert` while open, so focus and
  screen-reader navigation stay inside it
- print output checked: no blank sections, no white-on-white bands
- gallery filter, lightbox (click / arrow keys / Escape / focus return,
  including filtering the gallery while it is open), service-row hover and
  keyboard expansion, and form validation all behave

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

---

## Known trade-offs

- **No `srcset` on the gallery and service images.** At 375px with a 2x screen a
  1600px gallery file fills a ~300px slot. Harmless with the current lightweight
  stand-ins; with twelve real photographs it is several megabytes on a phone.
  When the real photography lands, generate 800/1200/1600px derivatives and add
  `srcset` + `sizes` to the gallery and service images. The hero already art-
  directs correctly via `<picture>`.
- **`assets/cta-band.jpg` sits at 26% opacity behind the estimate band** on
  Home, Our Work and About. The stand-in is near-black so it reads as nothing.
  Re-check text contrast once a real photograph is in that slot.
- **Media queries are `max-width`, not `min-width`.** Sizing is fluid via
  `clamp()` throughout and the layout is verified at 375/768/1440, but the
  breakpoint architecture is desktop-first rather than mobile-first.
- **The delivered HTML is generated.** All five pages are standalone with no
  runtime dependency on anything in `tools/`, but they are build output and the
  stylesheet is duplicated in each. Editing the HTML directly is fine; just
  don't then re-run the generator over your edits.
