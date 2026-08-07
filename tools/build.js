#!/usr/bin/env node
/*
 * Assembles the five self-contained pages for Grounded Brick & Stone.
 * Output is plain HTML with inlined CSS/JS - the built site has no build step,
 * no framework and no network dependencies. This script exists only so the
 * shared chrome stays identical across pages while authoring.
 */
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2] || path.join(__dirname, 'site');

const BIZ = {
  name: 'Grounded Brick & Stone',
  city: 'Grand Rapids',
  state: 'Michigan',
  stateAbbr: 'MI',
  street: '2214 Buchanan Ave SW',
  zip: '49507',
  tel: '(616) 555-0142',
  telHref: '+16165550142',
  email: 'office@groundedbrickandstone.com',
  site: 'https://www.groundedbrickandstone.com',
  license: '2102-198744',
  founded: 2003,
};
BIZ.years = new Date().getFullYear() - BIZ.founded;
BIZ.nameH = BIZ.name.replace(/&/g, '&amp;');

// escape a bare & so it is valid inside HTML attributes and text
function h(str) {
  return String(str).replace(/&(?![a-zA-Z#][a-zA-Z0-9]*;)/g, '&amp;');
}

const SERVICES = [
  {
    id: 'brick-block',
    n: '01',
    icon: 'brick',
    name: 'Brick &amp; block laying',
    short: 'Structural block and brick veneer for new builds, additions, and full tear-off replacement.',
    img: 'service-01.jpg',
    alt: 'A mason&rsquo;s line and level set against a half-laid buff brick wall on a residential jobsite.',
    body: [
      'We lay brick and concrete block for new construction, additions, garages, and veneer replacement on houses that have lost their wall to water or settlement. Everything goes up to a line, checked plumb every third course, with the ties and weeps the code calls for.',
      'Most homeowners call us because the wall has already failed &mdash; stepped cracking over a window, a bowed section under a leaking gutter, or brick that has spalled its faces off after forty winters. Sometimes that is a repair. Sometimes the wall has to come down and go back up.',
      'We start by pulling a few brick to see what is behind them, because the backup wall and the flashing decide the job. Then you get a written scope with a brick sample laid up on site so you can look at it in daylight before we order a truckload.',
    ],
  },
  {
    id: 'chimney',
    n: '02',
    icon: 'chimney',
    name: 'Chimney repair &amp; rebuild',
    short: 'Crowns, flashing, liners, and rebuilds from the roofline up.',
    img: 'service-02.jpg',
    alt: 'A tall brick and stone chimney rebuilt above a shingled roofline against an overcast sky.',
    body: [
      'Chimneys fail from the top down. The crown cracks, water gets into the masonry, and eight winters later the top four feet are loose enough to move by hand. We rebuild from the last sound course up, pour a proper overhanging crown with a drip edge, and reset the counterflashing into a cut reglet instead of caulking it to the shingles.',
      'Call us if you see mortar chips in the firebox, rust stains on the crown, daylight in a joint, or a chimney that has started to lean away from the house. If you are having the roof done, that is the right week to have the chimney looked at.',
      'We set scaffold rather than working off a ladder, tarp the roof, and salvage the original corbel courses wherever the brick will survive being cleaned. Stainless liners get installed to the manufacturer&rsquo;s listing and we leave you the paperwork.',
    ],
  },
  {
    id: 'tuckpointing',
    n: '03',
    icon: 'trowel',
    name: 'Tuckpointing &amp; repointing',
    short: 'Old joints cut out to depth and repointed to match the original mortar.',
    img: 'service-03.jpg',
    alt: 'Close-up of a raked mortar joint between buff bricks, freshly repointed and struck flush.',
    body: [
      'Repointing means cutting the failed mortar out to two or two and a half times the joint width and packing new mortar back in tight. Skim a little mortar over a soft joint and it will let go inside two years, which is most of what we get called to redo.',
      'You need it when you can rake a joint out with a key, when sand collects on the sill below a wall, or when the interior plaster on an outside wall keeps going damp. On a house built before about 1930 it is usually not optional maintenance &mdash; those walls were often laid in soft lime mortar and are meant to be repointed every few generations. We test the existing mortar rather than assume, because plenty of early-century walls went up in portland mixes.',
      'We match the mortar to the wall, not to the bag: color, sand grain, and joint profile, with a lime mix on soft historic brick so the mortar stays weaker than the masonry. Hand chisels go on the delicate elevations. Grinders only where the joints are wide and regular enough to take one.',
    ],
  },
  {
    id: 'stone-veneer',
    n: '04',
    icon: 'stone',
    name: 'Stone veneer',
    short: 'Full-bed and thin veneer on elevations, columns, foundations, and fireplaces.',
    img: 'service-04.jpg',
    alt: 'Dry-laid limestone veneer wrapping a house corner beside a mullioned window.',
    body: [
      'We set both full-bed stone and thin veneer, natural and manufactured, on houses, porch columns, exposed foundation walls, chimneys, and interior fireplace surrounds. The stone is the easy part. The lath, the drainage plane, and the flashing behind it are what keep the wall dry.',
      'Homeowners usually come to us either to cover a tired foundation or to break up a wide elevation that reads as one flat plane of siding. Both work well, as long as the detail where the stone stops is thought through instead of trimmed out later.',
      'We dry-lay every elevation on the ground first, sort for size and color, and cut the pieces to fit rather than filling gaps with mortar. Corners get real return stones. Joints get struck to the profile you picked, and we do not leave a smear of mortar across the faces.',
    ],
  },
  {
    id: 'retaining-walls',
    n: '05',
    icon: 'level',
    name: 'Retaining walls',
    short: 'Segmental block and natural stone walls with drainage that actually drains.',
    img: 'service-05.jpg',
    alt: 'A curved limestone retaining wall holding a planted bed above a mown lawn.',
    body: [
      'Segmental block, natural stone, and poured-wall facing, from a two-course garden edge up to terraced walls holding a real grade change. Anything over four feet, or anything with a driveway or a structure surcharging it, gets designed and stamped by an engineer before we dig.',
      'The reason to build one is usually that the yard is unusable or that water is running at the house. A wall solves both, but only if the grading behind it goes out with the water instead of into your basement.',
      'Every wall we build gets a compacted aggregate base, clean stone backfill, filter fabric, and a drain tile daylighted somewhere sensible. Geogrid where the height calls for it. We are happy to show you the base before it disappears, because that is the part of the wall you are actually buying.',
    ],
  },
  {
    id: 'patios',
    n: '06',
    icon: 'arch',
    name: 'Patios &amp; hardscape',
    short: 'Paver and flagstone patios, walks, steps, and sitting walls on a compacted base.',
    img: 'service-06.jpg',
    alt: 'A bluestone patio with wicker furniture set into a landscaped back yard.',
    body: [
      'Clay paver, concrete paver, and natural flagstone patios, front walks, stoops and steps, fire pits, sitting walls, and pillars. We do the masonry end of the hardscape; we work alongside your landscaper for planting and irrigation, or bring in one we trust.',
      'Most patios get replaced because the base was never right &mdash; four inches of sand over clay, laid in a wet spring. It looks fine for a season and then the field starts to dish and the edges creep.',
      'We excavate to subgrade, put in six to eight inches of compacted road base depending on your soil, screed a bedding course, cut the field with a wet saw, and lock the perimeter with a proper edge restraint. Polymeric sand at the end, swept and set twice.',
    ],
  },
];

const GALLERY = [
  { f: 'gallery-01.jpg', cat: 'brick', t: 'Garage rebuild, running bond', loc: 'Eastown', y: '2025', alt: 'Buff brick garage wall rebuilt in running bond with a stone cap and pillars.' },
  { f: 'gallery-02.jpg', cat: 'chimney', t: 'Chimney rebuilt above the roofline', loc: 'Heritage Hill', y: '2025', alt: 'A rebuilt red brick chimney with a new poured crown seen against a gray sky.' },
  { f: 'gallery-03.jpg', cat: 'patio', t: 'Paver walk and front steps', loc: 'Ada', y: '2025', alt: 'A curving paver walkway running through a lawn to a front entry.' },
  { f: 'gallery-04.jpg', cat: 'stone', t: 'Full-bed limestone elevation', loc: 'Forest Hills', y: '2024', alt: 'A house front faced in coursed limestone veneer with a brick arch over the door.' },
  { f: 'gallery-05.jpg', cat: 'wall', t: 'Terraced retaining wall', loc: 'Cascade Twp.', y: '2024', alt: 'A two-tier stone retaining wall holding a planted bed beside a driveway.' },
  { f: 'gallery-06.jpg', cat: 'patio', t: 'Bluestone patio and sitting wall', loc: 'East Grand Rapids', y: '2024', alt: 'A bluestone patio with a low sitting wall and outdoor dining furniture.' },
  { f: 'gallery-07.jpg', cat: 'brick', t: 'Arched entry, salvaged brick', loc: 'Heritage Hill', y: '2024', alt: 'A segmental brick arch over a recessed front entry in an older brick house.' },
  { f: 'gallery-08.jpg', cat: 'stone', t: 'Interior fireplace surround', loc: 'Rockford', y: '2024', alt: 'A floor-to-ceiling stone fireplace surround with a timber mantel.' },
  { f: 'gallery-09.jpg', cat: 'patio', t: 'Pillars and courtyard paving', loc: 'Grandville', y: '2023', alt: 'Brick and stone entry pillars flanking a paved courtyard.' },
  { f: 'gallery-10.jpg', cat: 'chimney', t: 'Crown, flashing and cap', loc: 'Alger Heights', y: '2023', alt: 'A chimney top with a new concrete crown, stainless cap and stepped flashing.' },
  { f: 'gallery-11.jpg', cat: 'wall', t: 'Seat wall and planter', loc: 'Cascade Twp.', y: '2023', alt: 'A low stone seat wall doubling as a raised planter along a lawn edge.' },
  { f: 'gallery-12.jpg', cat: 'tuckpointing', t: 'Full repoint, north elevation', loc: 'Ottawa Hills', y: '2023', alt: 'The brick elevation of an older home after a complete repointing of its mortar joints.' },
];

const FILTERS = [
  { k: 'all', label: 'All work' },
  { k: 'brick', label: 'Brickwork' },
  { k: 'chimney', label: 'Chimneys' },
  { k: 'tuckpointing', label: 'Tuckpointing' },
  { k: 'stone', label: 'Stone veneer' },
  { k: 'wall', label: 'Retaining walls' },
  { k: 'patio', label: 'Patios' },
];

const NEIGHBORHOODS = [
  'Heritage Hill', 'Eastown', 'East Grand Rapids', 'Ottawa Hills',
  'Alger Heights', 'Creston', 'Cascade Township', 'Ada',
  'Forest Hills', 'Rockford', 'Belmont', 'Comstock Park',
  'Walker', 'Grandville', 'Jenison', 'Hudsonville',
  'Byron Center', 'Caledonia', 'Kentwood', 'Wyoming',
  'Lowell', 'Sparta', 'Middleville', 'Holland',
];

/* ------------------------------------------------------------------ CSS */
const CSS = `
:root{
  --paper:#FAF8F5;
  --ink:#1C1917;
  --mortar:#6B6560;
  --brick:#8B3A2B;
  --rule:rgba(107,101,96,.8);
  --rule-soft:rgba(107,101,96,.34);
  --rule-dark:rgba(250,248,245,.24);
  --serif:"Iowan Old Style","Sitka Text",Charter,"Bitstream Charter","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Times New Roman",serif;
  --sans:-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Helvetica,Arial,"Noto Sans",sans-serif;
  --sheet:1240px;
  --padx:clamp(20px,5vw,48px);
  --gut:clamp(24px,4vw,64px);
  --secy:clamp(76px,11vw,180px);
  --scrollpad:96px;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:var(--scrollpad)}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{
  margin:0;background:var(--paper);color:var(--ink);
  font-family:var(--sans);font-size:17px;line-height:1.7;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
}
img,svg,picture{display:block;max-width:100%}
img{height:auto;background:#EDE8E1}
h1,h2,h3,h4{font-family:var(--serif);font-weight:600;letter-spacing:-.018em;margin:0;line-height:1.08}
p{margin:0}
figure,blockquote,dl,dd,fieldset{margin:0}
ul,ol{margin:0;padding:0;list-style:none}
a{color:var(--brick);text-decoration-thickness:1px;text-underline-offset:.24em}
a:hover{text-decoration-thickness:1px;color:var(--ink)}
:focus-visible{outline:2px solid var(--brick);outline-offset:4px}
::selection{background:var(--ink);color:var(--paper)}

/* ---------- layout ---------- */
.sheet{max-width:var(--sheet);margin-inline:auto;padding-inline:var(--padx)}
.grid{display:grid;grid-template-columns:18% 1fr;column-gap:var(--gut)}
.grid>*{grid-column:2}
.grid>.margin-col{grid-column:1}
.measure{max-width:62ch}
.sec{padding-block:var(--secy)}
@media (min-width:1024px){:root{--secy:clamp(140px,11vw,180px)}}
.sec-tight{padding-block:clamp(56px,7vw,110px)}
.skip{position:absolute;left:-9999px}
.skip:focus{left:var(--padx);top:10px;z-index:200;background:var(--ink);color:var(--paper);padding:10px 16px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
  clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}

/* ---------- section annotation + hairline ---------- */
.rulehead{border-bottom:1px solid var(--rule)}
.rulehead .annot{display:flex;align-items:baseline;gap:clamp(12px,2vw,22px);padding-bottom:12px;padding-top:6px}
.annot-no,.annot-lbl{font-size:11px;letter-spacing:.18em;text-transform:uppercase;line-height:1.4}
.annot-no{color:var(--mortar);font-variant-numeric:tabular-nums}
.annot-no.is-accent{color:var(--brick)}
.annot-lbl{color:var(--ink)}
.dark .rulehead,.rulehead.on-dark{border-bottom-color:var(--rule-dark)}
.dark .annot-lbl{color:var(--paper)}
.dark .annot-no{color:rgba(250,248,245,.6)}
.annot-icon{width:18px;height:18px;margin-bottom:10px;background:none}

/* ---------- header ---------- */
.site-head{position:sticky;top:0;z-index:60;background:var(--paper);border-bottom:1px solid var(--rule)}
.head-in{display:flex;align-items:center;justify-content:space-between;gap:24px;
  padding-block:24px;transition:padding-block .28s ease}
.site-head.is-condensed .head-in{padding-block:11px}
.brand{display:inline-block;line-height:0}
.brand img{height:34px;width:auto;transition:height .28s ease;background:none}
.site-head.is-condensed .brand img{height:25px}
.nav{display:flex;gap:clamp(18px,2.6vw,38px)}
.nav a{position:relative;display:inline-flex;align-items:center;min-height:32px;
  font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar);text-decoration:none}
.nav a:hover{color:var(--ink)}
.nav a[aria-current="page"]{color:var(--ink)}
.nav a[aria-current="page"]::after{content:"";position:absolute;left:0;right:0;bottom:5px;height:1px;background:var(--ink)}
.head-tel{display:none;padding-block:6px;font-size:13px;letter-spacing:.04em;color:var(--ink);text-decoration:none;white-space:nowrap}
@media (max-width:860px){
  .head-in{flex-wrap:wrap;padding-block:9px;row-gap:10px}
  .site-head.is-condensed .head-in{padding-block:5px}
  .head-tel{display:block}
  .nav{order:3;flex-basis:100%;justify-content:space-between;gap:10px;
    border-top:1px solid var(--rule-soft);padding-top:3px}
  .nav a{font-size:10px;letter-spacing:.14em;min-height:30px}
  .brand img,.site-head.is-condensed .brand img{height:26px}
}

/* ---------- type ---------- */
.display{font-size:clamp(2.6rem,7.2vw,4.5rem)}
.h2{font-size:clamp(2rem,5vw,3.5rem)}
.h3{font-size:clamp(1.35rem,2.5vw,1.85rem)}
.lede{font-family:var(--serif);font-size:clamp(1.3rem,2.5vw,1.9rem);line-height:1.38;letter-spacing:-.012em;max-width:38ch}
.big-copy{font-family:var(--serif);font-size:clamp(1.3rem,2.3vw,1.7rem);line-height:1.5;max-width:34ch}
.body-copy p+p{margin-top:1.35em}
.body-copy{color:var(--ink)}
.muted{color:var(--mortar)}
.kicker{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar)}
.kicker a{padding-block:6px}
.stack-s>*+*{margin-top:14px}
.stack-m>*+*{margin-top:26px}
.stack-l>*+*{margin-top:clamp(34px,5vw,62px)}

/* ---------- links / CTA ---------- */
.textlink{font-family:var(--serif);font-size:clamp(1.35rem,2.6vw,1.9rem);color:var(--brick);
  text-decoration:none;border-bottom:1px solid var(--brick);padding-bottom:6px;
  display:inline-flex;align-items:baseline;gap:.6em}
.textlink .arw{transition:transform .28s ease;display:inline-block}
.textlink:hover{color:var(--ink);border-bottom-color:var(--ink)}
.textlink:hover .arw{transform:translateX(7px)}
.dark .textlink{color:var(--paper);border-bottom-color:rgba(250,248,245,.5)}
.dark .textlink:hover{border-bottom-color:var(--paper)}
.smalllink{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--brick);text-decoration:none;
  display:inline-flex;gap:.7em;align-items:center;padding-block:7px}
.smalllink:hover{color:var(--ink)}

/* ---------- hero ---------- */
.hero-img img{width:100%;aspect-ratio:12/7}
@media (max-width:767px){.hero-img img{aspect-ratio:3/4}}
.hero-cap{padding-top:clamp(34px,5vw,64px);padding-bottom:clamp(50px,8vw,110px)}
.hero-cap .display{margin-bottom:clamp(20px,2.6vw,30px)}

/* ---------- service rows ---------- */
.svc-list{border-top:1px solid var(--rule-soft)}
.svc{border-bottom:1px solid var(--rule-soft)}
.svc-link{display:grid;grid-template-columns:auto 1fr auto;column-gap:clamp(16px,3vw,44px);
  align-items:baseline;padding-block:clamp(19px,2.3vw,29px);text-decoration:none;color:inherit}
.svc-no{font-size:11px;letter-spacing:.16em;color:var(--mortar);font-variant-numeric:tabular-nums}
.svc-name{font-family:var(--serif);font-size:clamp(1.45rem,3.2vw,2.2rem);line-height:1.12;letter-spacing:-.018em}
.svc-arw{color:var(--mortar);transition:transform .28s ease;font-size:1.1rem}
.svc-detail{grid-column:2;display:grid;grid-template-rows:0fr;opacity:0;margin-top:0;
  transition:grid-template-rows .34s ease,opacity .34s ease,margin-top .34s ease}
.svc-detail>span{overflow:hidden;visibility:hidden;font-size:15px;line-height:1.6;color:var(--mortar);max-width:60ch;display:block}
.svc-link:hover{color:var(--ink)}
.svc-link:focus-visible{color:var(--ink)}
.svc-link:hover .svc-detail{grid-template-rows:1fr;opacity:1;margin-top:11px}
.svc-link:focus-visible .svc-detail{grid-template-rows:1fr;opacity:1;margin-top:11px}
.svc-link:hover .svc-detail>span{visibility:visible}
.svc-link:focus-visible .svc-detail>span{visibility:visible}
.svc-link:hover .svc-arw{transform:translateX(7px);color:var(--brick)}
@media (hover:none){
  .svc-detail{grid-template-rows:1fr;opacity:1;margin-top:11px}
  .svc-detail>span{visibility:visible}
}
@media (prefers-reduced-motion:reduce){
  .svc-detail{transition:none}
  .textlink .arw,.svc-arw{transition:none}
}

/* ---------- figures ---------- */
.figs{display:grid;grid-template-columns:repeat(4,1fr);column-gap:clamp(24px,4vw,72px);row-gap:clamp(38px,5vw,56px)}
.fig-n{font-family:var(--serif);font-size:clamp(2.6rem,5.2vw,4.1rem);line-height:.96;letter-spacing:-.03em}
.fig-n.is-text{font-size:clamp(1.5rem,2.5vw,2rem);line-height:1.14;letter-spacing:-.015em}
.fig-unit{font-size:.4em;letter-spacing:.02em}
.fig-l{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar);margin-top:16px;max-width:22ch}
.dark .fig-l{color:rgba(250,248,245,.62)}
@media (max-width:820px){.figs{grid-template-columns:repeat(2,1fr)}}
@media (max-width:420px){.figs{grid-template-columns:1fr}}

/* ---------- projects ---------- */
.proj-stack>*+*{margin-top:clamp(56px,8vw,120px)}
.proj-img{width:100%}
.proj figcaption{padding-top:clamp(20px,2.4vw,30px)}
.proj-meta{display:flex;flex-wrap:wrap;gap:8px 26px;margin-top:12px}
.proj-meta span{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar)}

/* ---------- quote ---------- */
.quote-rule{width:2px;height:clamp(40px,5vw,60px);background:var(--brick);margin-bottom:clamp(24px,3vw,34px)}
.pullquote{font-family:var(--serif);font-size:clamp(1.7rem,3.9vw,2.9rem);line-height:1.28;
  letter-spacing:-.018em;max-width:20ch;margin:0}
.pullquote-wide{max-width:26ch}
.qcite{font-style:normal;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar);
  display:block;margin-top:clamp(26px,3.4vw,40px)}

/* ---------- dark band ---------- */
.dark{background:var(--ink);color:var(--paper);position:relative;isolation:isolate}
.dark .muted{color:rgba(250,248,245,.66)}
.dark a{color:var(--paper)}
.tex::before{content:"";position:absolute;inset:0;z-index:-1;
  background-image:url("assets/texture-brick.png");background-size:340px;background-repeat:repeat;
  opacity:.05;pointer-events:none}
.cta-band::before{content:"";position:absolute;inset:0;z-index:-1;
  background-image:url("assets/cta-band.jpg");background-size:cover;background-position:center;
  opacity:.26;pointer-events:none}

/* ---------- services page ---------- */
.svc-sec{min-height:100vh;display:flex;align-items:center;padding-block:var(--secy)}
.svc-sec>.sheet{width:100%}
.svc-pair{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  column-gap:var(--gut);align-items:start}
.svc-fig{margin-inline-start:calc(-1 * var(--padx))}
.svc-pair.is-flip .svc-fig{margin-inline-start:0;margin-inline-end:calc(-1 * var(--padx))}
.svc-pair.is-flip .svc-fig{order:2}
.svc-fig img{width:100%}
.svc-fig figcaption{margin-top:14px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar)}
@media (max-width:900px){
  .svc-sec{min-height:0;display:block}
  .svc-pair{grid-template-columns:1fr;row-gap:clamp(28px,5vw,44px)}
  .svc-pair.is-flip .svc-fig{order:0}
  .svc-fig,.svc-pair.is-flip .svc-fig{margin-inline:calc(-1 * var(--padx))}
  .svc-fig figcaption{padding-inline:var(--padx)}
}

/* ---------- gallery ---------- */
.filters{display:flex;flex-wrap:wrap;gap:12px clamp(18px,2.6vw,34px)}
.filter{background:none;border:0;padding:9px 0 5px;font:inherit;font-size:11px;letter-spacing:.18em;
  text-transform:uppercase;color:var(--mortar);cursor:pointer;border-bottom:1px solid transparent}
.filter:hover{color:var(--ink)}
.filter[aria-pressed="true"]{color:var(--ink);border-bottom-color:var(--ink)}
.masonry{columns:2;column-gap:var(--gut)}
.mitem{break-inside:avoid;margin:0 0 var(--gut)}
.mitem button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;font:inherit;text-align:left;color:inherit}
.mitem img{width:100%}
.mcap{padding-top:13px;display:flex;justify-content:space-between;gap:16px;align-items:baseline}
.mcap b{font-weight:500;font-size:15px}
.mcap span{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar);white-space:nowrap}
.is-hidden{display:none}
@media (max-width:700px){.masonry{columns:1}}

/* ---------- lightbox ---------- */
.lb{position:fixed;inset:0;z-index:120;background:var(--ink);display:none;
  grid-template-rows:auto minmax(0,1fr) auto;padding:clamp(14px,2vw,26px);gap:clamp(10px,1.6vw,18px)}
.lb.is-open{display:grid}
.lb[hidden]{display:none!important}
.lb-bar{display:flex;justify-content:space-between;align-items:center;gap:20px;color:var(--paper)}
.lb-bar p{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:rgba(250,248,245,.7)}
.lb-stage{display:grid;place-items:center;min-height:0;min-width:0;overflow:hidden}
.lb-stage img{max-width:100%;max-height:100%;width:auto;object-fit:contain;background:none}
.lb-foot{display:flex;justify-content:space-between;align-items:center;gap:20px;color:var(--paper)}
.lb-foot b{font-family:var(--serif);font-weight:600;font-size:clamp(1.05rem,2vw,1.4rem)}
.lb-btn{background:none;border:0;color:var(--paper);font:inherit;font-size:11px;letter-spacing:.18em;
  text-transform:uppercase;cursor:pointer;padding:8px 0}
.lb-btn:hover{color:rgba(250,248,245,.7)}
.lb-nav{display:flex;gap:clamp(18px,3vw,34px)}

/* ---------- about ---------- */
.crew{display:grid;grid-template-columns:repeat(3,1fr);column-gap:var(--gut);row-gap:clamp(34px,5vw,52px)}
.crew img{width:100%;aspect-ratio:1;object-fit:cover}
.crew h3{margin-top:20px;font-size:1.25rem}
.crew .role{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar);margin-top:9px}
.crew p.bio{margin-top:14px;font-size:15px;line-height:1.62;color:var(--mortar)}
@media (max-width:860px){
  .crew{grid-template-columns:1fr;row-gap:clamp(30px,5vw,44px)}
  .crew>div{display:grid;grid-template-columns:136px 1fr;column-gap:clamp(20px,3vw,32px);align-items:start}
  .crew h3{margin-top:0}
}
@media (max-width:440px){
  .crew>div{grid-template-columns:1fr;row-gap:16px}
  .crew img{max-width:180px}
}
.areas{columns:2;column-gap:var(--gut);max-width:640px}
@media (max-width:430px){.areas{columns:1}}
.areas li{padding-block:9px;border-bottom:1px solid var(--rule-soft);break-inside:avoid;font-size:15px}
.deflist{border-top:1px solid var(--rule-soft)}
.deflist>div{display:grid;grid-template-columns:minmax(150px,26%) 1fr;column-gap:var(--gut);
  padding-block:clamp(18px,2.2vw,26px);border-bottom:1px solid var(--rule-soft)}
.deflist dt{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar)}
.deflist dd{margin:0;max-width:60ch}
@media (max-width:640px){.deflist>div{grid-template-columns:1fr;row-gap:10px}}

/* ---------- contact ---------- */
.tel-xl{font-family:var(--serif);font-size:clamp(2.7rem,10vw,6.2rem);line-height:1;letter-spacing:-.035em;
  color:var(--ink);text-decoration:none;display:inline-block;border-bottom:1px solid var(--rule);padding-bottom:.08em}
.tel-xl:hover{color:var(--brick);border-bottom-color:var(--brick)}
.form-grid{display:grid;grid-template-columns:1fr 1fr;column-gap:var(--gut);row-gap:clamp(30px,3.6vw,44px)}
.f-full{grid-column:1/-1}
.field label{display:block;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar);margin-bottom:9px}
.field input,.field select,.field textarea{
  width:100%;font:inherit;color:var(--ink);background:transparent;border:0;
  border-bottom:1px solid var(--rule);border-radius:0;padding:9px 0;-webkit-appearance:none;appearance:none}
.field textarea{resize:vertical;min-height:112px;line-height:1.6}
.field input::placeholder,.field textarea::placeholder{color:var(--mortar);opacity:1}
.field input:focus,.field select:focus,.field textarea:focus{outline:none;border-bottom-color:var(--ink)}
.field:focus-within label{color:var(--ink)}
.sel-wrap{position:relative}
.sel-wrap::after{content:"";position:absolute;right:2px;top:20px;width:7px;height:7px;
  border-right:1px solid var(--mortar);border-bottom:1px solid var(--mortar);transform:rotate(45deg);pointer-events:none}
.field input[type=file]{padding:12px 0;font-size:14px;color:var(--mortar)}
.field input[type=file]::file-selector-button{font:inherit;font-size:11px;letter-spacing:.18em;text-transform:uppercase;
  background:none;border:0;border-bottom:1px solid var(--ink);color:var(--ink);padding:0 0 4px;margin-right:16px;cursor:pointer;border-radius:0}
.hint{font-size:13px;color:var(--mortar);margin-top:10px}
.submit{background:none;border:0;border-bottom:1px solid var(--brick);color:var(--brick);
  font-family:var(--serif);font-size:clamp(1.3rem,2.4vw,1.7rem);padding:0 0 7px;cursor:pointer;
  display:inline-flex;gap:.6em;align-items:baseline}
.submit:hover{color:var(--ink);border-bottom-color:var(--ink)}
.form-status{margin-top:26px;font-size:15px;border-left:1px solid var(--brick);padding-left:18px}
.form-status:empty{margin:0;padding:0;border:0}
.err{color:var(--brick);font-size:13px;margin-top:8px;display:none}
.err.is-shown{display:block}
.map-embed{border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);aspect-ratio:16/7;
  display:grid;place-content:center;text-align:center;gap:8px;padding:24px}
/* height fallback only where aspect-ratio is unsupported: pairing the two
   makes the box derive a 640px min-content width and overflow small screens */
@supports not (aspect-ratio: 16 / 7){.map-embed{min-height:280px}}
.map-embed p{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar)}
@media (max-width:720px){.form-grid{grid-template-columns:1fr}}

/* ---------- footer ---------- */
.site-foot{border-top:1px solid var(--rule);padding-block:clamp(52px,7vw,88px)}
.foot-grid{display:grid;grid-template-columns:repeat(4,1fr);column-gap:var(--gut);row-gap:44px}
.foot-grid h2{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mortar);
  font-family:var(--sans);font-weight:400;margin-bottom:16px}
.foot-grid li+li{margin-top:2px}
.foot-grid a{color:var(--ink);text-decoration:none;display:inline-block;padding-block:4px}
.foot-grid a:hover{color:var(--brick)}
.foot-note{margin-top:clamp(46px,6vw,74px);padding-top:24px;border-top:1px solid var(--rule-soft);
  display:flex;flex-wrap:wrap;gap:10px 34px}
.foot-note p{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mortar)}
@media (max-width:820px){.foot-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:440px){.foot-grid{grid-template-columns:1fr}}

/* ---------- reveal ---------- */
.js .reveal{opacity:0;transform:translateY(12px)}
.js .reveal.is-in{opacity:1;transform:none;transition:opacity .4s ease,transform .4s ease}
@media (prefers-reduced-motion:reduce){
  .js .reveal{opacity:1;transform:none}
  .js .reveal.is-in{transition:none}
  .head-in,.brand img{transition:none}
}

/* ---------- print ---------- */
@media print{
  .js .reveal{opacity:1!important;transform:none!important}
  .site-head{position:static}
  .dark{background:transparent!important;color:var(--ink)!important}
  .dark *{color:var(--ink)!important}
  .dark .muted,.dark .annot-no,.dark .fig-l{color:var(--mortar)!important}
  .tex::before,.cta-band::before{display:none!important}
  .lb,.skip{display:none!important}
  .svc-detail{grid-template-rows:1fr!important;opacity:1!important;margin-top:11px!important}
  .svc-detail>span{visibility:visible!important}
  .sec,.svc-sec{padding-block:26px!important}
  .svc-sec{min-height:0!important;display:block!important}
  .hero-cap{padding-block:18px!important}
  figure,.svc-sec,.deflist>div,.crew>div{break-inside:avoid}
  .filters,.form-grid button,.textlink .arw{display:none!important}
  img{max-width:100%!important}
}

/* ---------- margin column collapse ---------- */
@media (max-width:900px){
  .grid{grid-template-columns:1fr}
  .grid>*,.grid>.margin-col{grid-column:1}
  .rulehead .annot{display:block;padding-bottom:11px}
  .annot-no{display:block;margin-bottom:3px}
  .annot-icon{margin-bottom:8px}
}
`;

/* ------------------------------------------------------------- fragments */
const NAV = [
  { href: 'services.html', label: 'Services', key: 'services' },
  { href: 'work.html', label: 'Our Work', key: 'work' },
  { href: 'about.html', label: 'About', key: 'about' },
  { href: 'contact.html', label: 'Contact', key: 'contact' },
];

function jsonld(pageUrl) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    additionalType: 'https://schema.org/GeneralContractor',
    '@id': BIZ.site + '/#business',
    name: BIZ.name,
    url: pageUrl,
    logo: BIZ.site + '/assets/logo-primary.svg',
    image: BIZ.site + '/assets/hero-desktop.jpg',
    description:
      'Residential and commercial masonry contractor in ' + BIZ.city + ', ' + BIZ.stateAbbr +
      '. Brick and block laying, chimney repair and rebuild, tuckpointing, stone veneer, retaining walls, patios and hardscape.',
    telephone: BIZ.tel,
    email: BIZ.email,
    priceRange: '$$',
    foundingDate: '2003',
    address: {
      '@type': 'PostalAddress',
      streetAddress: BIZ.street,
      addressLocality: BIZ.city,
      addressRegion: BIZ.stateAbbr,
      postalCode: BIZ.zip,
      addressCountry: 'US',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 42.9134, longitude: -85.7051 },
    areaServed: {
      '@type': 'GeoCircle',
      geoMidpoint: { '@type': 'GeoCoordinates', latitude: 42.9134, longitude: -85.7051 },
      geoRadius: '64373',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '07:00',
        closes: '17:00',
      },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '08:00', closes: '12:00' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Masonry services',
      itemListElement: SERVICES.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.name.replace(/&amp;/g, '&'),
          description: s.short.replace(/&amp;/g, '&').replace(/&mdash;/g, '—'),
          serviceType: s.name.replace(/&amp;/g, '&'),
          areaServed: BIZ.city + ', ' + BIZ.stateAbbr,
          provider: { '@id': BIZ.site + '/#business' },
        },
      })),
    },
  };
  return JSON.stringify(data, null, 2);
}

function head(o) {
  const url = BIZ.site + '/' + (o.file === 'index.html' ? '' : o.file);
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(o.title)}</title>
<meta name="description" content="${h(o.desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#FAF8F5">
<link rel="icon" href="assets/favicon-512.png" sizes="512x512" type="image/png">
<link rel="apple-touch-icon" href="assets/favicon-512.png">
<link rel="icon" href="assets/logo-mark.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BIZ.nameH}">
<meta property="og:title" content="${h(o.ogTitle || o.title)}">
<meta property="og:description" content="${h(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BIZ.site}/assets/${o.ogImage || 'hero-desktop.jpg'}">
<meta property="og:image:alt" content="${h(o.ogAlt || 'A brick and stone home built by ' + BIZ.name + '.')}">
<meta name="twitter:card" content="summary_large_image">
<script>document.documentElement.className+=" js";</script>
<style>${CSS}</style>
<script type="application/ld+json">
${jsonld(url)}
</script>`;
}

function header(active) {
  const links = NAV.map(
    (n) =>
      `        <a href="${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${n.label}</a>`
  ).join('\n');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-head" id="siteHead">
  <div class="sheet">
    <div class="head-in">
      <a class="brand" href="index.html" aria-label="${BIZ.nameH} &mdash; home">
        <img src="assets/logo-primary.svg" alt="" width="660" height="200">
      </a>
      <a class="head-tel" href="tel:${BIZ.telHref}">${BIZ.tel}</a>
      <nav class="nav" aria-label="Primary">
${links}
      </nav>
    </div>
  </div>
</header>`;
}

function footer() {
  return `<footer class="site-foot">
  <div class="sheet">
    <div class="foot-grid">
      <section>
        <h2>Shop</h2>
        <ul>
          <li>${BIZ.street}</li>
          <li>${BIZ.city}, ${BIZ.stateAbbr} ${BIZ.zip}</li>
          <li><a href="tel:${BIZ.telHref}">${BIZ.tel}</a></li>
          <li><a href="mailto:${BIZ.email}">${BIZ.email}</a></li>
        </ul>
      </section>
      <section>
        <h2>Hours</h2>
        <ul>
          <li>Monday&ndash;Friday, 7&ndash;5</li>
          <li>Saturday, 8&ndash;12</li>
          <li>Sunday closed</li>
          <li class="muted">Emergency calls answered daily</li>
        </ul>
      </section>
      <section>
        <h2>Services</h2>
        <ul>
${SERVICES.map((s) => `          <li><a href="services.html#${s.id}">${s.name}</a></li>`).join('\n')}
        </ul>
      </section>
      <section>
        <h2>Company</h2>
        <ul>
          <li><a href="work.html">Our work</a></li>
          <li><a href="about.html">About the crew</a></li>
          <li><a href="contact.html">Request an estimate</a></li>
        </ul>
      </section>
    </div>
    <div class="foot-note">
      <p>&copy; ${new Date().getFullYear()} ${BIZ.nameH}</p>
      <p>MI M&amp;A Contractor Lic. ${BIZ.license}</p>
      <p>$2M general liability &middot; certificate on request</p>
      <p>Serving ${BIZ.city} and West ${BIZ.state} within 40 miles</p>
    </div>
  </div>
</footer>`;
}

const SCRIPT_BASE = `
(function(){
  var head = document.getElementById('siteHead');
  var condensed = false;
  function onScroll(){
    var should = window.scrollY > 40;
    if (should !== condensed) { condensed = should; head.classList.toggle('is-condensed', should); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var targets = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    for (var i = 0; i < targets.length; i++) targets[i].classList.add('is-in');
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  for (var j = 0; j < targets.length; j++) io.observe(targets[j]);
})();`;

function page(o) {
  return `<!doctype html>
<html lang="en">
<head>
${head(o)}
</head>
<body>
${header(o.active)}
<main id="main" tabindex="-1">
${o.body}
</main>
${o.afterMain || ''}
${footer()}
<script>${SCRIPT_BASE}${o.script || ''}
</script>
</body>
</html>
`;
}

/* --------------------------------------------------------- shared blocks */
function ruleHead(no, label, opts) {
  opts = opts || {};
  const noClass = 'annot-no' + (opts.accent ? ' is-accent' : '');
  const icon = opts.icon
    ? `<img class="annot-icon" src="assets/icons/${opts.icon}.svg" alt="" width="18" height="18"${opts.accent ? '' : ' loading="lazy"'}>`
    : '';
  return `  <div class="rulehead${opts.onDark ? ' on-dark' : ''}">
    <div class="sheet">
      <div class="grid">
        <div class="margin-col annot">${icon}<span class="${noClass}">${no}</span><span class="annot-lbl">${label}</span></div>
      </div>
    </div>
  </div>`;
}

function estimateCTA(no) {
  return `${ruleHead(no, 'Estimates', { onDark: true })}
  <section class="sec dark cta-band" aria-label="Request an estimate">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="h2">Tell us what the wall<br>is doing.</h2>
          <p class="big-copy muted">Send a couple of photos and we will tell you straight whether it is a repair, a rebuild, or something worth watching for a season before you spend anything. Estimates are free and we do not sell over the phone.</p>
          <p><a class="textlink" href="contact.html">Request an estimate <span class="arw" aria-hidden="true">&rarr;</span></a></p>
          <p class="kicker">Or call <a href="tel:${BIZ.telHref}">${BIZ.tel}</a> &middot; Monday&ndash;Friday, 7&ndash;5</p>
        </div>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ HOME */
const homeBody = `  <section class="hero-img">
    <picture>
      <source media="(max-width:767px)" srcset="assets/hero-mobile.jpg" width="1200" height="1600">
      <img src="assets/hero-desktop.jpg" width="2400" height="1400" fetchpriority="high" decoding="async"
           alt="A buff brick wall going up to a line on a residential jobsite, with trowels, a level and a mortar bucket set against the last course.">
    </picture>
  </section>
  <div class="sheet hero-cap">
    <div class="grid">
      <div>
        <h1 class="display">${BIZ.nameH}</h1>
        <p class="lede muted">Masonry for ${BIZ.city} homes and buildings &mdash; brick, block and stone, laid straight and pointed clean.</p>
      </div>
    </div>
  </div>

${ruleHead('01', 'Practice')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="sr-only">What we do and where</h2>
          <p class="big-copy">We are a five-man masonry crew working out of a shop on ${BIZ.street.replace(/^\d+\s/, '')} in ${BIZ.city}. We lay brick and block, rebuild chimneys, cut out and repoint old mortar, set stone veneer, and build retaining walls and patios.</p>
          <div class="body-copy measure muted stack-s">
            <p>Nearly all of our work is inside forty miles of the shop, which is deliberate: it means we can get back to a job the week after we finish it if something needs looking at. We run one crew and take one project at a time, so the wall you are paying for is the wall we are standing at.</p>
            <p>Residential and light commercial both. Historic brick, new construction, and everything in between.</p>
          </div>
          <p><a class="smalllink" href="about.html">More about the crew <span aria-hidden="true">&rarr;</span></a></p>
        </div>
      </div>
    </div>
  </section>

${ruleHead('02', 'Services')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <h2 class="sr-only">What we do</h2>
        <ol class="svc-list reveal">
${SERVICES.map(
    (s) => `          <li class="svc">
            <a class="svc-link" href="services.html#${s.id}">
              <span class="svc-no">${s.n}</span>
              <span class="svc-name">${s.name}</span>
              <span class="svc-arw" aria-hidden="true">&rarr;</span>
              <span class="svc-detail"><span>${s.short}</span></span>
            </a>
          </li>`
  ).join('\n')}
        </ol>
      </div>
    </div>
  </section>

${ruleHead('03', 'Standing')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <h2 class="sr-only">Licensing and standing</h2>
        <div class="figs reveal">
          <div>
            <p class="fig-n">${BIZ.years}</p>
            <p class="fig-l">Years laying brick in West ${BIZ.state}</p>
          </div>
          <div>
            <p class="fig-n">400<span aria-hidden="true">+</span><span class="sr-only"> or more</span></p>
            <p class="fig-l">Projects completed since ${BIZ.founded}</p>
          </div>
          <div>
            <p class="fig-n is-text">Licensed<br>&amp; insured</p>
            <p class="fig-l">MI M&amp;A Lic. ${BIZ.license} &middot; $2M liability</p>
          </div>
          <div>
            <p class="fig-n">40<span class="fig-unit"> mi</span></p>
            <p class="fig-l">Service radius from the shop</p>
          </div>
        </div>
      </div>
    </div>
  </section>

${ruleHead('04', 'Recent work')}
  <section class="sec">
    <h2 class="sr-only">Recent work</h2>
    <div class="proj-stack">
          <figure class="proj reveal">
            <img class="proj-img" src="assets/gallery-02.jpg" width="1600" height="1200" loading="lazy" decoding="async"
                 alt="A rebuilt red brick chimney with a new poured crown seen against a gray sky.">
            <figcaption>
              <div class="sheet">
                <div class="grid">
                  <div>
                  <h3 class="h3">Chimney rebuilt above the roofline</h3>
                  <p class="muted measure">Forty-two courses came down to sound brick. New crown poured with a drip edge, counterflashing cut into a reglet, stainless liner to the appliance. The original corbel detail was salvaged and reset.</p>
                  <p class="proj-meta"><span>Heritage Hill</span><span>2025</span><span>Rebuild &amp; reline</span></p>
                  </div>
                </div>
              </div>
            </figcaption>
          </figure>
          <figure class="proj reveal">
            <img class="proj-img" src="assets/gallery-04.jpg" width="1600" height="1200" loading="lazy" decoding="async"
                 alt="A house front faced in coursed limestone veneer with a brick arch over the door.">
            <figcaption>
              <div class="sheet">
                <div class="grid">
                  <div>
                  <h3 class="h3">Full-bed limestone elevation</h3>
                  <p class="muted measure">Every course dry-laid on the driveway first and sorted for size before a stone went on the wall. Real return stones at the corners, no mitered cuts. Drainage plane and weeps behind the whole elevation.</p>
                  <p class="proj-meta"><span>Forest Hills</span><span>2024</span><span>Stone veneer</span></p>
                  </div>
                </div>
              </div>
            </figcaption>
          </figure>
          <figure class="proj reveal">
            <img class="proj-img" src="assets/gallery-05.jpg" width="1600" height="1200" loading="lazy" decoding="async"
                 alt="A two-tier stone retaining wall holding a planted bed beside a driveway.">
            <figcaption>
              <div class="sheet">
                <div class="grid">
                  <div>
                  <h3 class="h3">Terraced retaining wall, engineered</h3>
                  <p class="muted measure">Six-foot grade change taken in two walls instead of one, stamped by an engineer. Geogrid every third course, clean stone backfill, drain tile daylighted to the ditch. The yard above it is usable now.</p>
                  <p class="proj-meta"><span>Cascade Twp.</span><span>2024</span><span>Retaining wall</span></p>
                  </div>
                </div>
              </div>
            </figcaption>
          </figure>
      <div class="sheet">
        <div class="grid">
          <p><a class="smalllink" href="work.html">See all our work <span aria-hidden="true">&rarr;</span></a></p>
        </div>
      </div>
    </div>
  </section>

${ruleHead('05', 'What clients say')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <figure class="reveal">
          <h2 class="sr-only">What clients say</h2>
          <div class="quote-rule" aria-hidden="true"></div>
          <blockquote class="pullquote">
            &ldquo;They ground the old joints out of the whole north wall by hand because a grinder would have chewed the brick faces. It took two extra days and they did not change the price.&rdquo;
          </blockquote>
          <figcaption class="qcite">Dana Reyes &middot; Heritage Hill &middot; 1928 four-square, full repoint</figcaption>
        </figure>
      </div>
    </div>
  </section>

${estimateCTA('06')}`;

/* -------------------------------------------------------------- SERVICES */
const servicesBody = `  <div class="sheet hero-cap">
    <div class="grid">
      <div>
        <h1 class="display">Services</h1>
        <p class="lede muted">Six things we do, done by the same crew that quoted them.</p>
      </div>
    </div>
  </div>

${SERVICES.map((s, i) => {
    const flip = i % 2 === 1;
    return `${ruleHead(s.n, s.name, { icon: s.icon, accent: i === 0 })}
  <section class="svc-sec" id="${s.id}">
    <div class="sheet">
      <div class="grid">
        <div class="svc-pair${flip ? ' is-flip' : ''} reveal">
          <figure class="svc-fig">
            <img src="assets/${s.img}" width="1200" height="900"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" alt="${s.alt}">
            <figcaption>Fig. ${s.n} &middot; ${s.name}</figcaption>
          </figure>
          <div class="stack-m">
            <h2 class="h2">${s.name}</h2>
            <div class="body-copy muted stack-s measure">
${s.body.map((p) => `              <p>${p}</p>`).join('\n')}
            </div>
            <p><a class="smalllink" href="contact.html">Ask about ${s.name.replace(/&amp;/g, 'and').toLowerCase()} <span aria-hidden="true">&rarr;</span></a></p>
          </div>
        </div>
      </div>
    </div>
  </section>`;
  }).join('\n\n')}

${ruleHead('07', 'Estimates', { onDark: true })}
  <section class="sec dark">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="h2">Not sure which one<br>you need?</h2>
          <p class="big-copy muted">Most people call us about a crack and it turns out to be two of the six. Send photos, we will tell you which.</p>
          <p><a class="textlink" href="contact.html">Request an estimate <span class="arw" aria-hidden="true">&rarr;</span></a></p>
        </div>
      </div>
    </div>
  </section>`;

/* ------------------------------------------------------------- OUR WORK */
const workBody = `  <div class="sheet hero-cap">
    <div class="grid">
      <div>
        <h1 class="display">Our work</h1>
        <p class="lede muted">Twelve jobs from recent seasons, all within forty miles of the shop.</p>
      </div>
    </div>
  </div>

${ruleHead('01', 'Filter')}
  <section class="sec-tight">
    <div class="sheet">
      <div class="grid">
        <h2 class="sr-only">Filter projects</h2>
        <div class="filters reveal" role="group" aria-label="Filter projects by service">
${FILTERS.map(
    (f, i) =>
      `          <button class="filter" type="button" data-filter="${f.k}" aria-pressed="${i === 0 ? 'true' : 'false'}">${f.label}</button>`
  ).join('\n')}
        </div>
        <p class="hint" id="galleryCount" role="status" style="margin-top:22px">Showing all 12 projects.</p>
      </div>
    </div>
  </section>

${ruleHead('02', 'Gallery', { accent: true })}
  <section class="sec">
    <div class="sheet">
      <h2 class="sr-only">Project gallery</h2>
      <div class="masonry reveal" id="masonry">
${GALLERY.map(
    (g, i) => `          <figure class="mitem" data-cat="${g.cat}">
            <button type="button" data-index="${i}">
              <span class="sr-only">Open larger image: </span>
              <img src="assets/${g.f}" width="1600" height="1200" loading="lazy" decoding="async" alt="${g.alt}">
            </button>
            <figcaption class="mcap"><b>${g.t}</b><span>${g.loc} &middot; ${g.y}</span></figcaption>
          </figure>`
  ).join('\n')}
      </div>
    </div>
  </section>

${estimateCTA('03')}

`;

const workLightbox = `<div class="lb" id="lightbox" role="dialog" aria-modal="true" aria-label="Project image viewer" hidden>
  <div class="lb-bar">
    <p id="lbCount">1 of 12</p>
    <button class="lb-btn" type="button" id="lbClose">Close <span aria-hidden="true">&times;</span></button>
  </div>
  <div class="lb-stage"><img id="lbImg" alt="" width="1600" height="1200"></div>
  <div class="lb-foot">
    <p><b id="lbTitle"></b><br><span class="kicker" id="lbMeta"></span></p>
    <div class="lb-nav">
      <button class="lb-btn" type="button" id="lbPrev"><span aria-hidden="true">&larr;</span> Prev</button>
      <button class="lb-btn" type="button" id="lbNext">Next <span aria-hidden="true">&rarr;</span></button>
    </div>
  </div>
</div>
`;

const workScript = `
(function(){
  var DATA = ${JSON.stringify(
    GALLERY.map((g) => ({ f: 'assets/' + g.f, t: g.t, m: g.loc + ' · ' + g.y, a: g.alt.replace(/&rsquo;/g, '’') }))
  )};
  var resync = null;
  var items = Array.prototype.slice.call(document.querySelectorAll('.mitem'));
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var count = document.getElementById('galleryCount');
  var visible = items.slice();

  function applyFilter(key){
    visible = [];
    items.forEach(function(it){
      var show = key === 'all' || it.getAttribute('data-cat') === key;
      it.classList.toggle('is-hidden', !show);
      if (show) visible.push(it);
    });
    buttons.forEach(function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === key ? 'true' : 'false');
    });
    var label = key === 'all' ? 'all ' + visible.length + ' projects'
      : visible.length + (visible.length === 1 ? ' project' : ' projects');
    count.textContent = 'Showing ' + label + '.';
    if (resync) resync();
  }
  buttons.forEach(function(b){
    b.addEventListener('click', function(){ applyFilter(b.getAttribute('data-filter')); });
  });

  var lb = document.getElementById('lightbox');
  if (!lb) return;
  var shell = [document.querySelector('.site-head'), document.getElementById('main'),
               document.querySelector('.site-foot')];
  function setInert(on){
    shell.forEach(function(el){
      if (!el) return;
      if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert');
    });
  }
  var lbImg = document.getElementById('lbImg');
  var lbTitle = document.getElementById('lbTitle');
  var lbMeta = document.getElementById('lbMeta');
  var lbCount = document.getElementById('lbCount');
  var lastFocus = null;
  var order = [];
  var pos = 0;

  function show(i){
    pos = (i + order.length) % order.length;
    var d = DATA[order[pos]];
    lbImg.src = d.f;
    lbImg.alt = d.a;
    lbTitle.textContent = d.t;
    lbMeta.textContent = d.m;
    lbCount.textContent = (pos + 1) + ' of ' + order.length;
  }
  function currentOrder(){
    return visible.map(function(it){
      return parseInt(it.querySelector('button').getAttribute('data-index'), 10);
    });
  }
  function open(index){
    order = currentOrder();
    var at = order.indexOf(index);
    if (at < 0) return;
    lastFocus = document.activeElement;
    lb.hidden = false;
    lb.classList.add('is-open');
    setInert(true);
    document.body.style.overflow = 'hidden';
    show(at);
    document.getElementById('lbClose').focus();
  }
  function close(){
    lb.classList.remove('is-open');
    lb.hidden = true;
    setInert(false);
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
    if (lastFocus && lastFocus.offsetParent) lastFocus.focus();
    else {
      var f = document.querySelector('.filter[aria-pressed="true"]');
      if (f) f.focus();
    }
  }
  // keep the open dialog in step with the gallery behind it
  resync = function(){
    if (lb.hidden) return;
    var currentIdx = order[pos];
    order = currentOrder();
    var at = order.indexOf(currentIdx);
    if (at < 0) close(); else show(at);
  };
  items.forEach(function(it){
    it.querySelector('button').addEventListener('click', function(){
      open(parseInt(this.getAttribute('data-index'), 10));
    });
  });
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbPrev').addEventListener('click', function(){ show(pos - 1); });
  document.getElementById('lbNext').addEventListener('click', function(){ show(pos + 1); });
  lb.addEventListener('click', function(e){
    if (e.target === lb || e.target.classList.contains('lb-stage')) close();
  });
  document.addEventListener('keydown', function(e){
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(pos - 1);
    else if (e.key === 'ArrowRight') show(pos + 1);
    else if (e.key === 'Tab') {
      var f = lb.querySelectorAll('button');
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();`;

/* ----------------------------------------------------------------- ABOUT */
const CREW = [
  {
    img: 'avatar-01.jpg',
    name: 'Marcus Webb',
    role: 'Owner &middot; ' + BIZ.years + ' years',
    alt: 'Portrait of Marcus Webb in a hard hat and work overalls on a jobsite.',
    bio: 'Started as a hod carrier in 2003 and took over the shop in 2011. Runs the estimates and is on site for the first day of every job. Does the historic repointing himself on anything laid before the war.',
  },
  {
    img: 'avatar-02.jpg',
    name: 'Tony Alvarez',
    role: 'Foreman &middot; 14 years',
    alt: 'Portrait of Tony Alvarez with arms folded in front of a stone wall.',
    bio: 'Runs the wall. Journeyman bricklayer, third generation, and the reason our chimney work looks like the original. OSHA 30 and the one who will not let anybody work off a ladder to save an hour.',
  },
  {
    img: 'avatar-03.jpg',
    name: 'Ryan Kolb',
    role: 'Mason &middot; 9 years',
    alt: 'Portrait of Ryan Kolb in a hard hat and work jacket at the edge of a site.',
    bio: 'Stone and hardscape. Sorts and dry-lays every veneer elevation before it goes up, which is slow on day one and saves a week at the end. Runs the saw and the base prep.',
  },
];

const aboutBody = `  <div class="sheet hero-cap">
    <div class="grid">
      <div>
        <h1 class="display">About</h1>
        <p class="lede muted">One crew, one job at a time, out of a shop on the southwest side since 2003.</p>
      </div>
    </div>
  </div>

${ruleHead('01', 'The crew')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="sr-only">The crew</h2>
          <p class="big-copy">Five of us total: three on the wall, one on the saw and mixer, and whoever is not laying brick that day is cleaning up the site.</p>
          <div class="crew reveal">
${CREW.map(
    (c) => `            <div>
              <img src="assets/${c.img}" width="400" height="400" loading="lazy" decoding="async" alt="${c.alt}">
              <h3 class="h3">${c.name}</h3>
              <p class="role">${c.role}</p>
              <p class="bio">${c.bio}</p>
            </div>`
  ).join('\n')}
          </div>
          <p class="body-copy muted measure">The two apprentices who round out the crew have been with us four and six years. We do not subcontract the masonry &mdash; if somebody is laying brick on your house, they are on our payroll and they are insured under our policy.</p>
        </div>
      </div>
    </div>
  </section>

  <section aria-label="Our crew on site">
    <img src="assets/about-wide.jpg" width="2000" height="1000" loading="lazy" decoding="async"
         alt="Four members of the crew in hard hats and high-visibility vests reviewing drawings under a stone arch entry.">
  </section>

${ruleHead('02', 'Service area')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="sr-only">Service area</h2>
          <p class="big-copy">We work within about forty miles of ${BIZ.city}. Past that the drive costs you money and costs us the ability to come back quickly.</p>
          <ul class="areas reveal">
${NEIGHBORHOODS.map((n) => `            <li>${n}</li>`).join('\n')}
          </ul>
          <p class="body-copy muted measure">Not on the list? Call anyway. If you are a little outside the radius and the job is big enough to be worth setting up for, we will tell you honestly whether it makes sense.</p>
        </div>
      </div>
    </div>
  </section>

${ruleHead('03', 'Credentials', { accent: true })}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <h2 class="sr-only">License, insurance and training</h2>
        <dl class="deflist reveal">
          <div>
            <dt>License</dt>
            <dd>${BIZ.state} Maintenance &amp; Alteration Contractor, license ${BIZ.license}, carrying the masonry and concrete classifications. Current and verifiable through the ${BIZ.state} Department of Licensing and Regulatory Affairs &mdash; look it up before you hire anybody, us included.</dd>
          </div>
          <div>
            <dt>Insurance</dt>
            <dd>$2,000,000 general liability and full workers&rsquo; compensation on every employee. We send the certificate directly from our agent to you or your GC before we start &mdash; you should never have to take a contractor&rsquo;s word for this.</dd>
          </div>
          <div>
            <dt>Permits</dt>
            <dd>We pull the permits for structural work, chimney rebuilds and walls over four feet, and we schedule the inspections. Permit fees are itemized in the estimate so you can see what the municipality charges and what we charge.</dd>
          </div>
          <div>
            <dt>Training</dt>
            <dd>OSHA 30 for the foreman, OSHA 10 for the crew, silica-exposure control plan on every grinding and cutting job. Scaffold competent-person training renewed every three years.</dd>
          </div>
          <div>
            <dt>Warranty</dt>
            <dd>Two years on workmanship, in writing, on top of whatever the material manufacturer warrants. If a joint we pointed lets go inside two years we come back and redo it.</dd>
          </div>
        </dl>
      </div>
    </div>
  </section>

${ruleHead('04', 'Standards')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="h2">How we leave<br>your property.</h2>
          <div class="body-copy muted measure stack-s">
            <p>Masonry is a dirty trade and there is no way around that. What we can control is how much of it ends up on your grass and how long it stays there.</p>
            <p>Drives and walks get plywood before the mixer goes on them. Beds and shrubs under a work elevation get tarped and staked, not just covered. Cut stations sit on tarps with wet-cutting for anything that makes silica dust, which is the crew&rsquo;s lungs as much as your windows.</p>
            <p>The site gets swept and the debris gets picked up at the end of every day, not at the end of the job &mdash; you should be able to use your driveway on a Wednesday night. Dumpsters go where you tell us to put them. Final clean-down uses the mildest thing that will work, starting with water and a brush, because acid washing is what makes new brick look chalky in three years.</p>
            <p>Nothing gets thrown off a roof. Ever.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

${estimateCTA('05')}`;

/* --------------------------------------------------------------- CONTACT */
const contactBody = `  <div class="sheet hero-cap">
    <div class="grid">
      <div class="stack-m">
        <p class="kicker">Call the shop</p>
        <h1><span class="sr-only">Contact ${BIZ.nameH}. Call </span><a class="tel-xl" href="tel:${BIZ.telHref}">${BIZ.tel}</a></h1>
        <p class="lede muted">Monday to Friday, 7 to 5. Marcus answers, or calls back the same day.</p>
      </div>
    </div>
  </div>

${ruleHead('01', 'Estimate request')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="sr-only">Estimate request</h2>
          <p class="big-copy">Photos help more than anything you can type. A wide shot of the wall and two close-ups of the worst spot will usually tell us what we need.</p>

          <!-- Wire the action attribute below to your form handler or inbox
               service before launch. Until then submissions are handled
               client-side only and are not delivered anywhere. -->
          <form id="estimateForm" class="form-grid reveal" action="#" method="post"
                enctype="multipart/form-data" data-demo="true">
            <div class="field">
              <label for="name">Your name</label>
              <input type="text" id="name" name="name" autocomplete="name" required aria-describedby="err-name">
              <p class="err" id="err-name">Please tell us your name.</p>
            </div>
            <div class="field">
              <label for="phone">Phone</label>
              <input type="tel" id="phone" name="phone" autocomplete="tel" inputmode="tel" required aria-describedby="err-phone">
              <p class="err" id="err-phone">A phone number we can reach you on.</p>
            </div>
            <div class="field">
              <label for="email">Email</label>
              <input type="email" id="email" name="email" autocomplete="email" required aria-describedby="err-email">
              <p class="err" id="err-email">Please check the email address.</p>
            </div>
            <div class="field">
              <label for="service">What kind of work</label>
              <div class="sel-wrap">
                <select id="service" name="service" required aria-describedby="err-service">
                  <option value="">Choose one</option>
${SERVICES.map((s) => `                  <option value="${s.id}">${s.name}</option>`).join('\n')}
                  <option value="unsure">Not sure &mdash; take a look</option>
                </select>
              </div>
              <p class="err" id="err-service">Pick the closest one, or &ldquo;not sure.&rdquo;</p>
            </div>
            <div class="field f-full">
              <label for="detail">The project</label>
              <textarea id="detail" name="detail" rows="5" required aria-describedby="err-detail"
                placeholder="What is the wall doing, how long has it been doing it, and roughly when do you need it done?"></textarea>
              <p class="err" id="err-detail">A sentence or two is plenty.</p>
            </div>
            <div class="field f-full">
              <label for="photos">Photos</label>
              <input type="file" id="photos" name="photos" accept="image/jpeg,image/png" multiple aria-describedby="photos-hint">
              <p class="err" id="err-photos">Up to five images, 8&nbsp;MB each.</p>
              <p class="hint" id="photos-hint">JPG or PNG, up to five files. Optional, but it usually saves a site visit.</p>
            </div>
            <div class="f-full">
              <button class="submit" type="submit">Send it over <span class="arw" aria-hidden="true">&rarr;</span></button>
              <p class="form-status" id="formStatus" role="status" aria-live="polite"></p>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>

${ruleHead('02', 'Emergencies')}
  <section class="sec dark tex">
    <div class="sheet">
      <div class="grid">
        <div class="stack-m">
          <h2 class="h2">Loose chimney or a<br>wall that has moved.</h2>
          <p class="big-copy muted">If masonry is over a walkway, a driveway or a neighbor&rsquo;s property, do not wait for an estimate. Call and say it is urgent.</p>
          <div class="body-copy muted measure stack-s">
            <p>Things that count: a chimney you can rock by hand, brick or stone that has already fallen, a crack that has opened more than a quarter inch in a season, a lintel sagging over a window, or a retaining wall that is leaning toward a structure.</p>
            <p>We will get someone out, usually the same day, to take down what is loose, fence the area off and tell you straight whether it needs an engineer before anybody touches it. The permanent repair gets quoted after, when everybody can think straight.</p>
          </div>
          <p><a class="textlink" href="tel:${BIZ.telHref}">${BIZ.tel} <span class="arw" aria-hidden="true">&rarr;</span></a></p>
        </div>
      </div>
    </div>
  </section>

${ruleHead('03', 'Shop &amp; hours')}
  <section class="sec">
    <div class="sheet">
      <div class="grid">
        <div class="stack-l">
          <h2 class="sr-only">Shop, hours and season</h2>
          <dl class="deflist reveal">
            <div>
              <dt>Shop</dt>
              <dd>${BIZ.street}<br>${BIZ.city}, ${BIZ.stateAbbr} ${BIZ.zip}<br>
                <span class="muted">Yard and office. Come by if you want to look at brick and stone samples in daylight &mdash; call first so somebody is there.</span></dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>Monday to Friday, 7:00 a.m. to 5:00 p.m.<br>Saturday, 8:00 a.m. to noon<br>Sunday closed<br>
                <span class="muted">Emergency calls answered seven days on the same number.</span></dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd><a href="mailto:${BIZ.email}">${BIZ.email}</a><br>
                <span class="muted">Attach photos here if the form gives you trouble.</span></dd>
            </div>
            <div>
              <dt>Season</dt>
              <dd>We lay masonry from roughly April through November in West ${BIZ.state}. Winter is for interior fireplace work, tuckpointing under heat and enclosure, and booking spring. Estimates run year round.</dd>
            </div>
          </dl>

          <!-- Replace this block with your map embed, e.g.
               <iframe title="Map to our shop" src="https://www.google.com/maps/embed?pb=YOUR_EMBED_ID"
                       width="100%" height="420" style="border:0" loading="lazy"
                       referrerpolicy="no-referrer-when-downgrade"></iframe>
          -->
          <div class="map-embed">
            <p>Map embed</p>
            <p class="muted" style="letter-spacing:.02em;text-transform:none;font-size:14px">
              ${BIZ.street}, ${BIZ.city}, ${BIZ.stateAbbr} ${BIZ.zip}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>`;

const contactScript = `
(function(){
  var form = document.getElementById('estimateForm');
  if (!form) return;
  // only suppress native validation once we know JS can take over
  form.setAttribute('novalidate', '');
  var status = document.getElementById('formStatus');
  var photos = document.getElementById('photos');
  var MAX_FILES = 5, MAX_BYTES = 8 * 1024 * 1024;
  function photosOk(){
    if (!photos || !photos.files) return true;
    if (photos.files.length > MAX_FILES) return false;
    for (var i = 0; i < photos.files.length; i++) {
      if (photos.files[i].size > MAX_BYTES) return false;
    }
    return true;
  }
  if (photos) {
    photos.addEventListener('change', function(){
      document.getElementById('err-photos').classList.toggle('is-shown', !photosOk());
    });
  }
  var checks = [
    { id: 'name', test: function(v){ return v.trim().length > 1; } },
    { id: 'phone', test: function(v){ return v.replace(/[^0-9]/g, '').length >= 10; } },
    { id: 'email', test: function(v){ return /^[^@\\s]+@[^@\\s.]+\\.[^@\\s]+$/.test(v.trim()); } },
    { id: 'service', test: function(v){ return v !== ''; } },
    { id: 'detail', test: function(v){ return v.trim().length > 5; } }
  ];
  // clear a field's error as soon as it becomes valid, not on next submit
  checks.forEach(function(c){
    var el = document.getElementById(c.id);
    var ev = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(ev, function(){
      if (c.test(el.value)) {
        document.getElementById('err-' + c.id).classList.remove('is-shown');
        el.setAttribute('aria-invalid', 'false');
        if (!document.querySelector('.err.is-shown')) status.textContent = '';
      }
    });
  });
  form.addEventListener('submit', function(e){
    var firstBad = null, bad = 0;
    checks.forEach(function(c){
      var el = document.getElementById(c.id);
      var err = document.getElementById('err-' + c.id);
      var ok = c.test(el.value);
      err.classList.toggle('is-shown', !ok);
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) { bad++; if (!firstBad) firstBad = el; }
    });
    var pOk = photosOk();
    document.getElementById('err-photos').classList.toggle('is-shown', !pOk);
    if (!pOk) { bad++; if (!firstBad) firstBad = photos; }

    if (firstBad) {
      e.preventDefault();
      status.textContent = bad + (bad === 1 ? ' field needs' : ' fields need') + ' your attention.';
      firstBad.focus();
      return;
    }
    // Until action is wired to a real handler this form delivers nothing, so
    // it must not claim otherwise. Remove data-demo once the action is live.
    if (form.dataset.demo === 'true') {
      e.preventDefault();
      status.textContent = 'This form is not connected to an inbox yet \\u2014 nothing sent from this page reaches us. Please call ${BIZ.tel} or email ${BIZ.email}.';
      return;
    }
    status.textContent = '';
  });
})();`;

/* ------------------------------------------------------------------ emit */
const PAGES = [
  {
    file: 'index.html',
    active: 'home',
    title: BIZ.name + ' — Masonry Contractor in ' + BIZ.city + ', ' + BIZ.stateAbbr,
    ogTitle: BIZ.name + ' — Brick, block and stone in ' + BIZ.city,
    desc:
      'Residential and commercial masonry in ' + BIZ.city + ', ' + BIZ.stateAbbr +
      '. Brick and block laying, chimney rebuilds, tuckpointing, stone veneer, retaining walls and patios. Licensed, insured, ' + BIZ.years + ' years.',
    body: homeBody,
  },
  {
    file: 'services.html',
    active: 'services',
    title: 'Masonry Services — ' + BIZ.name,
    desc:
      'Brick and block laying, chimney repair and rebuild, tuckpointing, stone veneer, retaining walls and patios in ' +
      BIZ.city + ', ' + BIZ.stateAbbr + '. What each job involves and how we do it.',
    ogImage: 'service-01.jpg',
    ogAlt: 'A mason’s level resting on a course of buff brick on a jobsite.',
    body: servicesBody,
  },
  {
    file: 'work.html',
    active: 'work',
    title: 'Our Work — ' + BIZ.name,
    desc:
      'Twelve recent masonry projects around ' + BIZ.city + ', ' + BIZ.stateAbbr +
      ': chimney rebuilds, stone veneer, repointing, retaining walls and patios. Filter by service.',
    ogImage: 'gallery-04.jpg',
    ogAlt: 'A house elevation faced in coursed limestone veneer.',
    body: workBody,
    afterMain: workLightbox,
    script: workScript,
  },
  {
    file: 'about.html',
    active: 'about',
    title: 'About the Crew — ' + BIZ.name,
    desc:
      'A five-man masonry crew in ' + BIZ.city + ', ' + BIZ.stateAbbr +
      ' since 2003. Who we are, the neighborhoods we serve, our license and insurance, and how we leave a site.',
    ogImage: 'about-wide.jpg',
    ogAlt: 'Four masons in hard hats reviewing drawings on a jobsite.',
    body: aboutBody,
  },
  {
    file: 'contact.html',
    active: 'contact',
    title: 'Contact & Estimates — ' + BIZ.name,
    desc:
      'Call ' + BIZ.tel + ' or send photos for a free masonry estimate in ' + BIZ.city + ', ' +
      BIZ.stateAbbr + '. Shop hours, service area, and what counts as an emergency chimney or structural call.',
    ogImage: 'cta-band.jpg',
    ogAlt: 'A dark brick wall.',
    body: contactBody,
    script: contactScript,
  },
];

fs.mkdirSync(OUT, { recursive: true });
PAGES.forEach((p) => {
  const html = page(p);
  fs.writeFileSync(path.join(OUT, p.file), html);
  console.log('wrote', p.file, (html.length / 1024).toFixed(1) + ' KB');
});
