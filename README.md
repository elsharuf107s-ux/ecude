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
| Not found | `404.html` |

Plus `sitemap.xml` and `robots.txt`, both generated. The 404 is `noindex,follow`
and carries no canonical, no OG tags and no structured data — deliberately, so
it never competes in search or advertises itself when shared. Point your host's
error page at it (Netlify and GitHub Pages pick up `404.html` automatically;
for Apache add `ErrorDocument 404 /404.html`, for nginx `error_page 404
/404.html`).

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
| `2102-198744` (license) | footer, about, home proof bar |
| `www.groundedbrickandstone.com` | canonical, OG and JSON-LD URLs, **and both `sitemap.xml` and `robots.txt`** |
| Crew names, neighborhood list, testimonial | about, home |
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
- `texture-brick.png` — 600×600 seamless running bond, used at 5% opacity
  behind the dark stats band.
- `icons/` — six 2px line icons (trowel, level, chimney, stone, brick, arch)
  used as service badges on **Services**. They carry an explicit `#6B6560`
  stroke because they are referenced via `<img>`, where `currentColor` cannot
  reach them. The UI icons (shield, check, phone, clock, award, star, pin,
  alert, document) are inlined as SVG in the markup so they inherit `color`.

---

## Design system

Restrained and material. A 1200px column on warm cream, alternating with a
sand tone, punctuated by two deep espresso full-bleed bands (stats and the
estimate CTA). Space does most of the work: sections run 78–164px of vertical
padding. Separation is by hairline rather than elevation — shadows are barely
there and lift only on hover.

- **Palette** — `#FAF7F2` cream, `#F1EADF` sand, `#FFFDFA` card, `#171310`
  espresso ink, `#46403A` body slate, `#6B645C` mortar, `#8A3623` brick
  (primary action), `#6B2617` brick-deep (hover), and `#B08D57` brass as the
  luxury accent.
  **Brass is decorative only** — hairline rules, icons on dark, unit suffixes.
  It sits at 2.8:1 on cream, so it must never be small text on a light ground.
  `--brass-text` (`#8A6A3A`, 4.6:1) exists for the one place brass reads as
  type: the step numerals.
- **Type** — an old-style serif for headings (Iowan Old Style → Sitka → Charter
  → Palatino → Georgia) at a wider scale and tighter tracking, a neutral system
  sans for body and UI. Micro-labels are 11px uppercase at 0.14–0.24em, each
  preceded by a short brass rule. System stacks only, no font files to load.
- **Buttons** — 64px tall, 3px radius, 14.5px uppercase at 0.1em tracking and
  700 weight. Solid brick for the primary action carrying a warm brick-toned
  shadow so it reads as the loudest thing on the page; hairline outline for
  secondary; white on dark bands. A `.btn-lg` variant (74px, 16px) is used at
  the three decisive moments — the hero, the closing CTA on every page, and the
  contact form's submit — so the call to action stays emphatic without the rest
  of the page raising its voice. Below 520px both sizes step down, and below
  400px they are allowed to wrap rather than overflow.
- **Motion** — everything eases on `cubic-bezier(.16, 1, .3, 1)`. Sections
  fade-and-rise 22px over 950ms; grid children stagger 90ms apart; card images
  drift to 1.06 over 1.1s. Under `prefers-reduced-motion` every transform and
  stagger delay is dropped and the reveal is disabled outright. With JavaScript
  off, everything renders visible.
- **Print** — a `@media print` block forces revealed content visible (otherwise
  anything not yet scrolled past prints blank), flattens the hero and dark
  bands to ink on white (Chrome drops backgrounds by default, which would print
  white on white), opens every FAQ answer, and hides the sticky call bar.

### Conversion architecture

Home runs: hero (headline, dual CTA, four trust signals) → proof bar
(license, warranty, fixed price, emergency response) → six service cards →
four value propositions → four-step process → stats band → three featured
projects → three testimonials → FAQ → estimate CTA. Services, Our Work and
About each repeat the proof bar and close on the same CTA. Contact leads with
the form and the phone side by side.

Below 880px the nav drops to its own row, and a sticky call bar pins **Call
now** and **Free estimate** to the bottom of the viewport on every page.

The FAQ is native `<details>`/`<summary>` — it needs no JavaScript, is keyboard
operable by default, and is mirrored into `FAQPage` JSON-LD on Home and
Contact.

---

## Verified

Chromium, at 375 / 768 / 1440:

- no console errors, no failed requests, no horizontal overflow on any page
- one `<h1>` per page, no skipped heading levels, alt text on every image,
  every form control labeled
- `<picture>` swaps `hero-mobile.jpg` below 768px (confirmed at the 767/768
  boundary)
- LocalBusiness JSON-LD with a six-service `hasOfferCatalog` parses on all five
  pages, plus a six-question `FAQPage` block on Home and Contact; OG tags and
  canonical unique per page
- all non-hero text meets WCAG AA contrast, including every brass element.
  Hero text is checked separately
  against a **pure white** stand-in photo — the worst case a real jobsite photo
  could present — and all 27 hero text elements still pass at all three widths
- every non-inline tap target meets the WCAG 2.2 24x24 minimum at 375px
  (service cards use a stretched-link overlay, so the whole card is the target)
- lightbox marks the header, main and footer `inert` while open, so focus and
  screen-reader navigation stay inside it
- print output checked on all five pages: no blank sections, no white-on-white
  bands, no hidden FAQ answers
- gallery filter, lightbox (click / arrow keys / Escape / focus return,
  including filtering the gallery while it is open), FAQ accordion by mouse and
  keyboard, stretched card links, sticky call bar and form validation all behave
- every inline icon carries explicit `width`/`height`, so none can stretch to
  fill a flex parent (this had put a 94px phone glyph in the footer and a 145px
  check on the contact submit button)
- no horizontal overflow and no clipped button text swept across
  320 / 360 / 375 / 414 / 768 / 1440
- `sitemap.xml` is well-formed, lists the five indexable pages and excludes the
  404; `robots.txt` allows the site and points at the sitemap
- `tools/` regenerates all eight files byte-identically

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
- **`assets/cta-band.jpg` sits at 30% opacity behind the estimate CTA**, under
  a further left-to-right scrim. The stand-in is near-black so it reads as
  nothing. Re-check text contrast once a real photograph is in that slot — the
  hero scrim was tuned against a pure-white worst case, this band was not.
- **Media queries are `max-width`, not `min-width`.** Sizing is fluid via
  `clamp()` throughout and the layout is verified at 375/768/1440, but the
  breakpoint architecture is desktop-first rather than mobile-first.
- **The delivered HTML is generated.** All five pages are standalone with no
  runtime dependency on anything in `tools/`, but they are build output and the
  stylesheet is duplicated in each. Editing the HTML directly is fine; just
  don't then re-run the generator over your edits.
