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
  --paper:#FAF7F2;
  --sand:#F1EADF;
  --card:#FFFDFA;
  --ink:#171310;
  --slate:#46403A;
  --mortar:#6B645C;
  --brick:#8A3623;
  --brick-deep:#6B2617;
  --brass:#B08D57;
  --brass-text:#8A6A3A;
  --brass-dim:rgba(176,141,87,.34);
  --ember:#C2703F;
  --line:rgba(23,19,16,.10);
  --line-strong:rgba(23,19,16,.18);
  --sh-sm:0 1px 1px rgba(23,19,16,.03),0 1px 3px rgba(23,19,16,.04);
  --sh-md:0 2px 6px rgba(23,19,16,.05),0 10px 30px rgba(23,19,16,.07);
  --sh-lg:0 4px 12px rgba(23,19,16,.06),0 24px 60px rgba(23,19,16,.10);
  --ease:cubic-bezier(.16,1,.3,1);
  --serif:"Iowan Old Style","Sitka Text",Charter,"Bitstream Charter","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Times New Roman",serif;
  --sans:-apple-system,BlinkMacSystemFont,"Segoe UI","Helvetica Neue",Helvetica,Arial,"Noto Sans",sans-serif;
  --sheet:1200px;
  --padx:clamp(20px,5vw,40px);
  --gut:clamp(24px,3.2vw,48px);
  --secy:clamp(78px,9.5vw,164px);
  --r:3px;
  --scrollpad:104px;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth;scroll-padding-top:var(--scrollpad)}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--paper);color:var(--slate);font-family:var(--sans);
  font-size:17px;line-height:1.7;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
img,svg,picture,video{display:block;max-width:100%}
img{height:auto;background:#EFE9E1}
h1,h2,h3,h4{font-family:var(--serif);font-weight:600;letter-spacing:-.02em;margin:0;line-height:1.12;color:var(--ink)}
p{margin:0}
figure,blockquote,dl,dd,fieldset{margin:0}
ul,ol{margin:0;padding:0;list-style:none}
a{color:var(--brick);text-underline-offset:.2em}
a:hover{color:var(--brick-deep)}
:focus-visible{outline:3px solid var(--brick);outline-offset:3px;border-radius:2px}
::selection{background:var(--brick);color:#fff}
strong{color:var(--ink);font-weight:600}

/* ---------- layout ---------- */
.sheet{max-width:var(--sheet);margin-inline:auto;padding-inline:var(--padx)}
.sheet-wide{max-width:1400px;margin-inline:auto;padding-inline:var(--padx)}
.sec{padding-block:var(--secy)}
.sec-sand{background:var(--sand)}
.sec-tight{padding-block:clamp(44px,5vw,72px)}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;
  clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.skip{position:absolute;left:-9999px}
.skip:focus{left:var(--padx);top:10px;z-index:200;background:var(--ink);color:#fff;
  padding:12px 20px;border-radius:var(--r)}
.stack-s>*+*{margin-top:12px}
.stack-m>*+*{margin-top:22px}
.stack-l>*+*{margin-top:clamp(28px,3.5vw,44px)}

/* ---------- type ---------- */
.display{font-size:clamp(2.7rem,6.2vw,4.9rem);line-height:1.02;letter-spacing:-.033em}
.h2{font-size:clamp(2rem,4.1vw,3.35rem);line-height:1.08;letter-spacing:-.026em}
.h3{font-size:clamp(1.28rem,2.05vw,1.62rem);line-height:1.2}
.h4{font-size:1.12rem;line-height:1.32}
.eyebrow{display:inline-flex;align-items:center;gap:.85em;font-size:11px;font-weight:600;
  letter-spacing:.24em;text-transform:uppercase;color:var(--brick)}
.eyebrow::before{content:"";width:26px;height:1px;background:var(--brass);flex:none}
.sec-head.is-centered .eyebrow::after{content:"";width:26px;height:1px;background:var(--brass);flex:none}
.lead{font-size:clamp(1.08rem,1.45vw,1.24rem);line-height:1.72;color:var(--slate);max-width:60ch}
.muted{color:var(--mortar)}
.measure{max-width:62ch}
.sec-head{max-width:780px;margin-bottom:clamp(46px,5.5vw,84px)}
.sec-head.is-centered{margin-inline:auto;text-align:center}
.sec-head.is-centered .lead{margin-inline:auto}
.sec-head .eyebrow{margin-bottom:24px}
.sec-head .lead{margin-top:26px}

/* ---------- buttons ---------- */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.55em;
  min-height:64px;padding:0 clamp(32px,3.4vw,48px);border-radius:var(--r);
  font-family:var(--sans);font-size:14.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;
  text-decoration:none;border:1px solid transparent;cursor:pointer;white-space:nowrap;
  transition:background .45s var(--ease),color .45s var(--ease),box-shadow .45s var(--ease),
    transform .45s var(--ease),border-color .45s var(--ease)}
.btn:hover{transform:translateY(-2px)}
.btn svg{flex:none;width:18px;height:18px}
.btn-primary{background:var(--brick);color:#fff;
  box-shadow:0 2px 6px rgba(107,38,23,.22),0 10px 26px rgba(107,38,23,.24)}
.btn-primary:hover{background:var(--brick-deep);color:#fff;
  box-shadow:0 4px 10px rgba(107,38,23,.26),0 16px 40px rgba(107,38,23,.3)}
.btn-ghost{background:transparent;color:var(--ink);border-color:rgba(23,19,16,.34);border-width:1.5px}
.btn-ghost:hover{background:var(--ink);color:#fff;border-color:var(--ink)}
.btn-light{background:#fff;color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.16),0 12px 30px rgba(0,0,0,.2)}
.btn-light:hover{background:#fff;color:var(--brick);box-shadow:0 4px 12px rgba(0,0,0,.2),0 18px 44px rgba(0,0,0,.26)}
.btn-onDark{background:transparent;color:#fff;border-color:rgba(255,255,255,.45)}
.btn-onDark:hover{background:#fff;color:var(--ink);border-color:#fff}
.btn-sm{min-height:52px;font-size:12.5px;letter-spacing:.1em;padding:0 26px}
.btn-lg{min-height:74px;font-size:16px;letter-spacing:.09em;padding:0 clamp(36px,4vw,58px)}
.btn-lg svg{width:20px;height:20px}
/* the big CTAs must never outgrow a narrow viewport */
@media (max-width:520px){
  .btn{font-size:13.5px;padding:0 24px}
  .btn-lg{min-height:66px;font-size:14.5px;letter-spacing:.07em;padding:0 24px}
  .btn-lg svg{width:18px;height:18px}
}
@media (max-width:400px){
  .btn{white-space:normal;text-align:center;padding:14px 18px;line-height:1.35}
  .btn-lg{padding:16px 18px}
}
.btn-row{display:flex;flex-wrap:wrap;gap:16px}
.arrowlink{display:inline-flex;align-items:center;gap:.7em;font-weight:600;font-size:12px;
  letter-spacing:.14em;text-transform:uppercase;color:var(--brick);text-decoration:none;padding-block:8px}
.arrowlink .arw{transition:transform .45s var(--ease)}
.arrowlink:hover .arw{transform:translateX(5px)}
@media (prefers-reduced-motion:reduce){
  .btn:hover{transform:none}
  .arrowlink:hover .arw{transform:none}
}

/* ---------- header ---------- */
.site-head{position:sticky;top:0;z-index:70;background:rgba(250,247,242,.97);
  border-bottom:1px solid var(--line);transition:box-shadow .5s var(--ease)}
.site-head.is-condensed{box-shadow:var(--sh-sm)}
.head-in{display:flex;align-items:center;gap:clamp(16px,2.6vw,44px);
  padding-block:20px;transition:padding-block .5s var(--ease)}
.site-head.is-condensed .head-in{padding-block:9px}
.brand{display:inline-block;line-height:0;margin-right:auto}
.brand img{height:46px;width:auto;background:none;transition:height .5s var(--ease)}
.site-head.is-condensed .brand img{height:34px}
.nav{display:flex;gap:clamp(14px,1.8vw,30px)}
.nav a{position:relative;display:inline-flex;align-items:center;min-height:42px;
  font-size:12px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;
  color:var(--slate);text-decoration:none;transition:color .4s var(--ease)}
.nav a:hover{color:var(--brick)}
.nav a[aria-current="page"]{color:var(--ink);font-weight:600}
.nav a[aria-current="page"]::after{content:"";position:absolute;left:0;right:0;bottom:7px;
  height:1px;background:var(--brass)}
.head-cta{display:flex;align-items:center;gap:14px}
.head-tel{display:inline-flex;align-items:center;gap:.6em;font-size:16.5px;font-weight:600;
  color:var(--ink);text-decoration:none;white-space:nowrap;padding-block:8px}
.head-tel:hover{color:var(--brick)}
.head-tel .lbl{font-size:10px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;
  color:var(--mortar);display:block;line-height:1.3}
.head-tel .num{display:block;line-height:1.2}
@media (max-width:1040px){.head-cta .btn{display:none}}
@media (max-width:880px){
  .head-in{flex-wrap:wrap;padding-block:11px;row-gap:8px}
  .site-head.is-condensed .head-in{padding-block:7px}
  .brand img,.site-head.is-condensed .brand img{height:36px}
  .nav{order:3;flex-basis:100%;justify-content:space-between;gap:6px;
    border-top:1px solid var(--line);padding-top:2px}
  .nav a{font-size:13.5px;min-height:38px}
}
@media (max-width:400px){.nav a{font-size:12.5px}}

/* ---------- hero ---------- */
.hero{position:relative;isolation:isolate;display:flex;align-items:flex-end;
  min-height:min(92vh,880px);color:#fff;overflow:hidden}
.hero-media,.hero-media img{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
.hero-media img{object-fit:cover;background:#2A2521}
.hero::after{content:"";position:absolute;inset:0;z-index:-1;
  background:linear-gradient(180deg,rgba(18,15,13,.42) 0%,rgba(18,15,13,.46) 12%,rgba(18,15,13,.82) 25%,rgba(18,15,13,.94) 100%)}
.hero-in{padding-block:clamp(60px,8.5vw,120px);width:100%}
.hero h1{color:#fff;max-width:15ch;text-shadow:0 2px 30px rgba(0,0,0,.32)}
.hero .eyebrow{display:inline-flex;align-items:center;gap:.85em;color:#fff;
  background:rgba(18,15,13,.6);border:1px solid rgba(176,141,87,.5);
  padding:11px 22px;border-radius:100px;letter-spacing:.2em}
.hero .eyebrow::before{background:var(--brass)}
.hero-sub{margin-top:26px;font-size:clamp(1.06rem,1.55vw,1.28rem);line-height:1.7;
  color:rgba(255,255,255,.92);max-width:46ch;text-shadow:0 1px 16px rgba(0,0,0,.4)}
.hero .btn-row{margin-top:clamp(36px,4.2vw,54px);gap:18px}
.hero-page{min-height:min(52vh,440px)}
.hero-page h1{max-width:22ch}
.trust-strip{margin-top:clamp(38px,4.6vw,58px);padding-top:32px;
  border-top:1px solid rgba(176,141,87,.4);display:flex;flex-wrap:wrap;gap:16px clamp(26px,3.6vw,58px)}
.trust-item{display:flex;align-items:center;gap:11px;font-size:12.5px;font-weight:500;
  letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.94)}
.trust-item svg{flex:none;width:19px;height:19px;color:var(--brass)}

/* ---------- proof bar ---------- */
.proofbar{background:var(--ink);color:rgba(255,255,255,.9)}
.proofbar ul{display:grid;grid-template-columns:repeat(4,1fr);gap:26px 0;
  padding-block:clamp(34px,4vw,54px)}
.proofbar li{display:flex;align-items:center;gap:15px;font-size:13.5px;line-height:1.5;
  padding-inline:clamp(16px,2.4vw,34px);border-left:1px solid rgba(176,141,87,.26)}
.proofbar li:first-child{border-left:0;padding-left:0}
.proofbar svg{flex:none;width:26px;height:26px;color:var(--brass)}
.proofbar b{display:block;color:#fff;font-size:15px;font-weight:600;letter-spacing:.005em;margin-bottom:2px}
@media (max-width:900px){
  .proofbar ul{grid-template-columns:repeat(2,1fr)}
  .proofbar li:nth-child(odd){border-left:0;padding-left:0}
}
@media (max-width:460px){
  .proofbar ul{grid-template-columns:1fr}
  .proofbar li{border-left:0;padding-left:0}
}

/* ---------- cards ---------- */
.grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--gut)}
.grid-2{display:grid;grid-template-columns:repeat(2,1fr);gap:var(--gut)}
@media (max-width:980px){.grid-3{grid-template-columns:repeat(2,1fr)}}
@media (max-width:660px){.grid-3,.grid-2{grid-template-columns:1fr}}
.card{position:relative;display:flex;flex-direction:column;background:var(--card);
  border:1px solid var(--line);border-radius:var(--r);overflow:hidden;box-shadow:var(--sh-sm);
  transition:box-shadow .6s var(--ease),transform .6s var(--ease),border-color .6s var(--ease)}
.card:hover{box-shadow:var(--sh-md);transform:translateY(-5px);border-color:var(--brass-dim)}
.card:focus-within{box-shadow:var(--sh-md);border-color:var(--brass)}
.card-media{aspect-ratio:4/3;overflow:hidden;background:#EFE9E1}
.card-media img{width:100%;height:100%;object-fit:cover;transition:transform 1.1s var(--ease)}
.card:hover .card-media img{transform:scale(1.06)}
.card-body{padding:clamp(26px,2.8vw,38px);display:flex;flex-direction:column;gap:14px;flex:1}
.card-body .h3 a{color:inherit;text-decoration:none}
.card-body .h3 a::after{content:"";position:absolute;inset:0}
.card-body p{font-size:15.5px;line-height:1.72;color:var(--slate)}
.card-foot{margin-top:auto;padding-top:4px}
.card-ico{width:34px;height:34px;color:var(--brick)}
@media (prefers-reduced-motion:reduce){
  .card:hover{transform:none}
  .card:hover .card-media img{transform:none}
}

/* ---------- value props ---------- */
.vp{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(26px,3vw,44px)}
@media (max-width:900px){.vp{grid-template-columns:repeat(2,1fr)}}
@media (max-width:520px){.vp{grid-template-columns:1fr}}
.vp-item{display:flex;flex-direction:column;gap:14px}
.vp-item{padding-top:28px;border-top:1px solid var(--brass-dim)}
.vp-ico{display:grid;place-items:center;width:44px;height:44px;color:var(--brick)}
.vp-ico svg{width:27px;height:27px}
.vp-item p{font-size:15.5px;line-height:1.72}

/* ---------- process ---------- */
.steps{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(26px,3vw,40px);counter-reset:step}
@media (max-width:900px){.steps{grid-template-columns:repeat(2,1fr)}}
@media (max-width:520px){.steps{grid-template-columns:1fr}}
.step{position:relative;padding-top:30px;border-top:1px solid var(--line)}
.step.is-first{border-top-color:var(--brass)}
.step .step-n{font-family:var(--serif);font-size:clamp(2.1rem,2.8vw,2.8rem);line-height:1;
  color:var(--brass-text);letter-spacing:-.025em;margin:0 0 22px}
.step p{font-size:15.5px;line-height:1.72;margin-top:12px}

/* ---------- stats ---------- */
.stats{position:relative;isolation:isolate;background:var(--ink);color:#fff;overflow:hidden}
.stats::before{content:"";position:absolute;inset:0;z-index:-1;
  background-image:url("assets/texture-brick.png");background-size:340px;opacity:.05}
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(30px,4vw,56px)}
@media (max-width:860px){.stats-grid{grid-template-columns:repeat(2,1fr)}}
.stat-n{font-family:var(--serif);font-size:clamp(2.9rem,5.2vw,4.4rem);line-height:1;
  color:#fff;letter-spacing:-.035em}
.stat-n .unit{font-size:.36em;letter-spacing:.02em;margin-left:.14em;color:var(--brass)}
.stat-l{margin-top:20px;padding-top:18px;border-top:1px solid rgba(176,141,87,.32);
  font-size:11.5px;letter-spacing:.16em;text-transform:uppercase;line-height:1.6;color:rgba(255,255,255,.72)}

/* ---------- featured projects ---------- */
.feat{display:grid;grid-template-columns:1.15fr 1fr;gap:clamp(28px,4vw,64px);align-items:center}
.feat.is-flip .feat-media{order:2}
.feat-media img{width:100%;border-radius:var(--r);box-shadow:var(--sh-lg)}
.feat-meta{display:flex;flex-wrap:wrap;gap:8px 10px;margin-top:18px}
.pill{display:inline-flex;align-items:center;padding:8px 18px;border-radius:100px;
  background:transparent;border:1px solid var(--brass-dim);
  font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--slate)}
@media (max-width:860px){
  .feat{grid-template-columns:1fr;gap:24px}
  .feat.is-flip .feat-media{order:0}
}

/* ---------- testimonials ---------- */
.quote-card{display:flex;flex-direction:column;gap:22px;background:var(--card);
  border:1px solid var(--line);border-radius:var(--r);padding:clamp(28px,3vw,42px);
  box-shadow:var(--sh-sm)}
.stars{display:flex;gap:4px;color:var(--brass)}
.stars svg{width:16px;height:16px}
.quote-card blockquote{font-family:var(--serif);font-size:clamp(1.12rem,1.5vw,1.32rem);
  line-height:1.58;color:var(--ink);letter-spacing:-.014em}
.quote-who{margin-top:auto;display:flex;align-items:center;gap:15px;
  padding-top:22px;border-top:1px solid var(--brass-dim)}
.quote-who img{width:46px;height:46px;border-radius:50%;object-fit:cover;flex:none}
.quote-who b{display:block;color:var(--ink);font-size:15px;font-weight:600}
.quote-who span{display:block;font-size:12.5px;letter-spacing:.06em;color:var(--mortar)}

/* ---------- FAQ ---------- */
.faq{max-width:820px;border-top:1px solid var(--line)}
.faq details{border-bottom:1px solid var(--line)}
.faq summary{display:flex;align-items:center;justify-content:space-between;gap:20px;
  padding-block:30px;cursor:pointer;list-style:none;font-family:var(--serif);
  font-size:clamp(1.12rem,1.6vw,1.36rem);font-weight:600;color:var(--ink);line-height:1.35}
.faq summary::-webkit-details-marker{display:none}
.faq summary:hover{color:var(--brick)}
.faq summary .ind{flex:none;position:relative;width:20px;height:20px}
.faq summary .ind::before,.faq summary .ind::after{content:"";position:absolute;
  background:var(--brass);transition:transform .5s var(--ease),opacity .5s var(--ease)}
.faq summary .ind::before{top:9px;left:0;width:20px;height:2px}
.faq summary .ind::after{left:9px;top:0;width:2px;height:20px}
.faq details[open] summary .ind::after{transform:rotate(90deg);opacity:0}
.faq-a{padding-bottom:32px;font-size:16px;line-height:1.78;max-width:62ch}
@media (prefers-reduced-motion:reduce){.faq summary .ind::before,.faq summary .ind::after{transition:none}}

/* ---------- CTA band ---------- */
.cta{position:relative;isolation:isolate;background:var(--ink);color:#fff;overflow:hidden}
.cta::before{content:"";position:absolute;inset:0;z-index:-2;
  background-image:url("assets/cta-band.jpg");background-size:cover;background-position:center;opacity:.26}
.cta::after{content:"";position:absolute;inset:0;z-index:-1;
  background:linear-gradient(90deg,rgba(20,17,15,.93) 0%,rgba(20,17,15,.74) 100%)}
.cta h2{color:#fff}
.cta-eyebrow{color:var(--brass)}
.cta-eyebrow::before{background:var(--brass)}
.cta .lead{color:rgba(255,255,255,.85)}
.cta-in{max-width:720px}
.cta-note{margin-top:34px;padding-top:26px;border-top:1px solid rgba(176,141,87,.3);
  font-size:13px;letter-spacing:.06em;color:rgba(255,255,255,.78)}
.cta-note a{border-bottom:1px solid rgba(176,141,87,.6);padding-bottom:2px}
.cta-note a{color:#fff;font-weight:600}

/* ---------- service detail sections ---------- */
.svc-sec{padding-block:var(--secy);border-bottom:1px solid var(--line)}
.svc-sec:nth-child(even){background:var(--sand)}
.svc-pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  gap:clamp(28px,4vw,60px);align-items:center}
.svc-pair.is-flip .svc-fig{order:2}
.svc-fig img{width:100%;border-radius:var(--r);box-shadow:var(--sh-lg)}
.svc-badge{display:inline-flex;align-items:center;gap:13px;margin-bottom:24px;padding-bottom:16px;
  border-bottom:1px solid var(--brass-dim);
  font-size:11px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:var(--brick)}
.svc-badge svg{width:20px;height:20px}
.checks{display:grid;gap:11px;margin-top:8px}
.checks li{display:flex;gap:14px;font-size:15.5px;line-height:1.65}
.checks svg{flex:none;width:20px;height:20px;color:var(--brick);margin-top:2px}
@media (max-width:860px){
  .svc-pair{grid-template-columns:1fr}
  .svc-pair.is-flip .svc-fig{order:0}
}

/* ---------- gallery ---------- */
.filters{display:flex;flex-wrap:wrap;gap:10px}
.filter{min-height:46px;padding:0 24px;border-radius:100px;border:1px solid var(--line-strong);
  background:transparent;font:inherit;font-size:11.5px;font-weight:600;letter-spacing:.14em;
  text-transform:uppercase;color:var(--slate);cursor:pointer;
  transition:background .45s var(--ease),color .45s var(--ease),border-color .45s var(--ease)}
.filter:hover{border-color:var(--brass);color:var(--ink)}
.filter[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:#fff}
.masonry{columns:3;column-gap:var(--gut)}
@media (max-width:980px){.masonry{columns:2}}
@media (max-width:640px){.masonry{columns:1}}
.mitem{break-inside:avoid;margin:0 0 var(--gut)}
.mitem button{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in;
  font:inherit;text-align:left;color:inherit;border-radius:var(--r);overflow:hidden;
  box-shadow:var(--sh-sm);transition:box-shadow .6s var(--ease),transform .6s var(--ease)}
.mitem button:hover{box-shadow:var(--sh-md);transform:translateY(-4px)}
.mitem img{transition:transform 1.1s var(--ease)}
.mitem button:hover img{transform:scale(1.05)}
.mitem img{width:100%}
.mcap{padding:20px 2px 0}
.mcap b{display:block;color:var(--ink);font-size:16px;font-weight:600;letter-spacing:-.008em}
.mcap span{display:block;margin-top:7px;font-size:11.5px;letter-spacing:.13em;
  text-transform:uppercase;color:var(--mortar)}
.is-hidden{display:none}
@media (prefers-reduced-motion:reduce){.mitem button:hover{transform:none}}

/* ---------- lightbox ---------- */
.lb{position:fixed;inset:0;z-index:120;background:rgba(16,14,12,.97);display:none;
  grid-template-rows:auto minmax(0,1fr) auto;padding:clamp(14px,2vw,26px);gap:clamp(10px,1.6vw,18px)}
.lb.is-open{display:grid}
.lb[hidden]{display:none!important}
.lb-bar{display:flex;justify-content:space-between;align-items:center;gap:20px;color:#fff}
.lb-bar p{font-size:13.5px;color:rgba(255,255,255,.7)}
.lb-stage{display:grid;place-items:center;min-height:0;min-width:0;overflow:hidden}
.lb-stage img{max-width:100%;max-height:100%;width:auto;background:none;border-radius:var(--r)}
.lb-foot{display:flex;justify-content:space-between;align-items:center;gap:20px;color:#fff}
.lb-foot b{font-family:var(--serif);font-weight:600;font-size:clamp(1.05rem,2vw,1.3rem);color:#fff}
.lb-foot span{font-size:13.5px;color:rgba(255,255,255,.68)}
.lb-btn{min-height:44px;padding:0 16px;background:none;border:1.5px solid rgba(255,255,255,.3);
  border-radius:var(--r);color:#fff;font:inherit;font-size:14.5px;font-weight:600;cursor:pointer}
.lb-btn:hover{background:#fff;color:var(--ink);border-color:#fff}
.lb-nav{display:flex;gap:12px}

/* ---------- crew + about ---------- */
.crew{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--gut)}
@media (max-width:860px){.crew{grid-template-columns:1fr}}
.crew-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);
  overflow:hidden;box-shadow:var(--sh-sm)}
.crew-card img{width:100%;aspect-ratio:1;object-fit:cover}
.crew-body{padding:clamp(20px,2.2vw,26px)}
.crew-body .role{margin-top:9px;padding-top:9px;border-top:1px solid var(--brass-dim);
  display:inline-block;font-size:11px;font-weight:600;letter-spacing:.18em;
  text-transform:uppercase;color:var(--brick)}
.crew-body p.bio{margin-top:14px;font-size:15.5px;line-height:1.62}
@media (max-width:860px){
  .crew-card{display:grid;grid-template-columns:150px 1fr}
  .crew-card img{aspect-ratio:1;height:100%}
}
@media (max-width:460px){.crew-card{grid-template-columns:1fr}}
.areas{columns:3;column-gap:var(--gut);max-width:840px}
@media (max-width:720px){.areas{columns:2}}
@media (max-width:420px){.areas{columns:1}}
.areas li{display:flex;gap:10px;align-items:baseline;padding-block:8px;font-size:15.5px;break-inside:avoid}
.areas li::before{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:var(--brick);opacity:.55}
.deflist{display:grid;gap:0}
.deflist>div{display:grid;grid-template-columns:minmax(160px,24%) 1fr;gap:var(--gut);
  padding-block:clamp(18px,2vw,26px);border-bottom:1px solid var(--line)}
.deflist>div:first-child{border-top:1px solid var(--line)}
.deflist dt{font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--brick)}
.deflist dd{margin:0;max-width:64ch;font-size:16px;line-height:1.66}
@media (max-width:640px){.deflist>div{grid-template-columns:1fr;gap:8px}}

/* ---------- contact ---------- */
.contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(32px,4vw,70px);align-items:start}
@media (max-width:900px){.contact-grid{grid-template-columns:1fr}}
.tel-xl{display:inline-flex;align-items:center;gap:.4em;font-family:var(--serif);
  font-size:clamp(2.1rem,5.4vw,3.4rem);line-height:1.1;letter-spacing:-.03em;
  color:var(--ink);text-decoration:none}
.tel-xl:hover{color:var(--brick)}
.tel-xl svg{width:.72em;height:.72em;color:var(--brick)}
.form-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);
  padding:clamp(28px,3.4vw,52px);box-shadow:var(--sh-md)}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.f-full{grid-column:1/-1}
@media (max-width:560px){.form-grid{grid-template-columns:1fr}}
.field label{display:block;font-size:11px;font-weight:600;letter-spacing:.16em;
  text-transform:uppercase;color:var(--mortar);margin-bottom:10px}
.field input,.field select,.field textarea{width:100%;font:inherit;font-size:16px;color:var(--ink);
  background:transparent;border:1px solid var(--line-strong);border-radius:var(--r);
  padding:15px 16px;-webkit-appearance:none;appearance:none;
  transition:border-color .45s var(--ease),box-shadow .45s var(--ease)}
.field textarea{resize:vertical;min-height:120px;line-height:1.6}
.field input::placeholder,.field textarea::placeholder{color:var(--mortar)}
.field input:focus,.field select:focus,.field textarea:focus{outline:none;
  border-color:var(--brass);box-shadow:0 0 0 3px rgba(176,141,87,.2)}
.sel-wrap{position:relative}
.sel-wrap::after{content:"";position:absolute;right:16px;top:19px;width:8px;height:8px;
  border-right:2px solid var(--mortar);border-bottom:2px solid var(--mortar);
  transform:rotate(45deg);pointer-events:none}
.field input[type=file]{padding:11px 14px;font-size:14.5px;color:var(--mortar)}
.field input[type=file]::file-selector-button{font:inherit;font-size:11px;font-weight:600;
  letter-spacing:.12em;text-transform:uppercase;background:var(--sand);border:1px solid var(--line);
  color:var(--ink);padding:10px 16px;margin-right:16px;cursor:pointer;border-radius:var(--r)}
.hint{font-size:13.5px;color:var(--mortar);margin-top:8px}
.err{color:var(--brick);font-size:13.5px;font-weight:500;margin-top:7px;display:none}
.err.is-shown{display:block}
.submit{width:100%}
.form-status{margin-top:18px;font-size:15px;line-height:1.6;background:var(--sand);
  border-left:3px solid var(--brick);border-radius:0 var(--r) var(--r) 0;padding:14px 18px}
.form-status:empty{display:none}
.form-assure{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:18px}
.form-assure{padding-top:20px;border-top:1px solid var(--brass-dim)}
.form-assure span{display:inline-flex;align-items:center;gap:8px;font-size:11.5px;
  letter-spacing:.1em;text-transform:uppercase;color:var(--mortar)}
.form-assure svg{width:16px;height:16px;color:var(--brass);flex:none}
.map-embed{border:1px solid var(--line);border-radius:var(--r);background:var(--sand);
  aspect-ratio:16/9;display:grid;place-content:center;text-align:center;gap:8px;padding:24px}
@supports not (aspect-ratio: 16 / 9){.map-embed{min-height:300px}}
.map-embed p:first-child{font-size:13px;font-weight:600;letter-spacing:.1em;
  text-transform:uppercase;color:var(--brick)}
.alert{display:flex;gap:18px;background:rgba(138,54,35,.05);border:1px solid rgba(138,54,35,.18);
  border-left:2px solid var(--brick);border-radius:var(--r);padding:clamp(24px,2.8vw,34px)}
.alert svg{flex:none;width:26px;height:26px;color:var(--brick)}

/* ---------- sticky mobile call bar ---------- */
.callbar{position:fixed;left:0;right:0;bottom:0;z-index:80;display:none;gap:10px;
  padding:10px 12px calc(10px + env(safe-area-inset-bottom));
  background:rgba(251,249,246,.98);border-top:1px solid var(--line);box-shadow:0 -4px 18px rgba(26,23,20,.1)}
.callbar .btn{flex:1;min-height:54px;font-size:12px;letter-spacing:.11em;padding:0 10px}
.callbar .btn svg{width:16px;height:16px}
@media (max-width:880px){
  .callbar{display:flex}
  body{padding-bottom:76px}
  .lb{padding-bottom:calc(clamp(14px,2vw,26px) + 72px)}
}

/* ---------- footer ---------- */
.site-foot{background:var(--ink);color:rgba(255,255,255,.74);padding-block:clamp(60px,7vw,104px)}
.foot-grid{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:clamp(28px,3.4vw,52px)}
@media (max-width:900px){.foot-grid{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.foot-grid{grid-template-columns:1fr}}
.foot-grid h2{font-family:var(--sans);font-size:11px;font-weight:600;letter-spacing:.22em;
  text-transform:uppercase;color:var(--brass);margin-bottom:22px;
  padding-bottom:14px;border-bottom:1px solid rgba(176,141,87,.24)}
.foot-grid li+li{margin-top:4px}
.foot-grid a{color:rgba(255,255,255,.72);text-decoration:none;display:inline-block;padding-block:5px;font-size:15px}
.foot-grid a:hover{color:#fff}
.foot-brand img{height:46px;width:auto;background:none;margin-bottom:18px}
.foot-blurb{font-size:15px;line-height:1.65;max-width:34ch}
.foot-tel{display:inline-flex;align-items:center;gap:.5em;margin-top:18px;
  font-family:var(--serif);font-size:1.5rem;color:#fff!important;text-decoration:none}
.foot-tel svg{flex:none;width:1.05em;height:1.05em}
.foot-tel:hover{color:var(--brass)!important}
.foot-note{margin-top:clamp(46px,5.5vw,72px);padding-top:30px;
  border-top:1px solid rgba(176,141,87,.24);display:flex;flex-wrap:wrap;gap:10px 34px}
.foot-note p{font-size:11.5px;letter-spacing:.11em;text-transform:uppercase;color:rgba(255,255,255,.58)}

/* ---------- reveal ---------- */
.js .reveal{opacity:0;transform:translateY(22px)}
.js .reveal.is-in{opacity:1;transform:none;
  transition:opacity .95s var(--ease),transform .95s var(--ease)}
.js .stagger>*{opacity:0;transform:translateY(22px)}
.js .stagger.is-in>*{opacity:1;transform:none;
  transition:opacity .95s var(--ease),transform .95s var(--ease)}
.js .stagger.is-in>*:nth-child(2){transition-delay:.09s}
.js .stagger.is-in>*:nth-child(3){transition-delay:.18s}
.js .stagger.is-in>*:nth-child(4){transition-delay:.27s}
.js .stagger.is-in>*:nth-child(5){transition-delay:.36s}
.js .stagger.is-in>*:nth-child(6){transition-delay:.45s}
@media (prefers-reduced-motion:reduce){
  .js .reveal,.js .stagger>*{opacity:1;transform:none}
  .js .reveal.is-in,.js .stagger.is-in>*{transition:none;transition-delay:0s}
  .head-in,.brand img{transition:none}
}

/* ---------- print ---------- */
@media print{
  .js .reveal,.js .stagger>*{opacity:1!important;transform:none!important}
  .site-head{position:static;box-shadow:none}
  .hero{min-height:0!important;color:var(--ink)!important;display:block}
  .hero::after,.hero-media,.cta::before,.cta::after,.stats::before{display:none!important}
  .hero h1,.hero-sub,.hero .eyebrow,.trust-item{color:var(--ink)!important;text-shadow:none!important}
  .cta,.stats,.proofbar,.site-foot{background:transparent!important;color:var(--ink)!important}
  .cta *,.stats *,.proofbar *,.site-foot *{color:var(--ink)!important}
  .lb,.skip,.callbar,.filters{display:none!important}
  body{padding-bottom:0!important}
  .faq details>.faq-a{display:block!important}
  .faq summary .ind{display:none}
  .card,.quote-card,.form-card,.crew-card{box-shadow:none!important;border:1px solid #ccc!important}
  .sec,.svc-sec{padding-block:24px!important}
  .card,.quote-card,.feat,.svc-pair,.crew-card,.step{break-inside:avoid}
  img{max-width:100%!important}
}
`;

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

/* ---------------------------------------------------------------- icons */
const SVG = (d, extra) =>
  '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
  'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
  (extra || '') + d + '</svg>';

const ICON = {
  shield: SVG('<path d="M12 2.8 4.6 5.9v5.5c0 4.6 3.1 8.4 7.4 9.8 4.3-1.4 7.4-5.2 7.4-9.8V5.9Z"/><path d="m9.2 11.9 2 2 3.6-3.9"/>'),
  check: SVG('<path d="m4.8 12.4 4.6 4.6 9.8-10.2"/>'),
  checkCircle: SVG('<circle cx="12" cy="12" r="9.2"/><path d="m8.2 12.2 2.6 2.6 5.1-5.5"/>'),
  phone: SVG('<path d="M6.3 3.4h3.2l1.6 4-2 1.3a10.9 10.9 0 0 0 5.4 5.4l1.3-2 4 1.6v3.2a1.8 1.8 0 0 1-2 1.8C11.4 18.1 5.4 12.1 4.5 5.4a1.8 1.8 0 0 1 1.8-2Z"/>'),
  clock: SVG('<circle cx="12" cy="12" r="9.2"/><path d="M12 6.8V12l3.4 2"/>'),
  award: SVG('<circle cx="12" cy="9.2" r="5.6"/><path d="M8.4 13.6 7 21.4l5-2.6 5 2.6-1.4-7.8"/>'),
  users: SVG('<circle cx="9.4" cy="8.4" r="3.6"/><path d="M3.2 19.4a6.2 6.2 0 0 1 12.4 0"/><path d="M16.6 5.2a3.6 3.6 0 0 1 0 6.9"/><path d="M18 14.4a6.2 6.2 0 0 1 3 5"/>'),
  pin: SVG('<path d="M12 21.4c4-4.2 6-7.4 6-10a6 6 0 1 0-12 0c0 2.6 2 5.8 6 10Z"/><circle cx="12" cy="11.2" r="2.3"/>'),
  alert: SVG('<path d="M12 3.6 21.4 20H2.6Z"/><path d="M12 9.8v4.4"/><path d="M12 17.4h.01"/>'),
  doc: SVG('<path d="M6.2 2.8h7.4l4.2 4.3v14.1H6.2Z"/><path d="M13.4 2.8v4.5h4.4"/><path d="M9 12.6h6"/><path d="M9 16.2h6"/>'),
  star: '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false"><path d="m12 2.6 2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9Z"/></svg>',
};
const stars = (n) =>
  '<div class="stars" role="img" aria-label="' + n + ' out of 5 stars">' +
  ICON.star.repeat(n) + '</div>';

/* ----------------------------------------------------------------- nav */
const NAV = [
  { href: 'services.html', label: 'Services', key: 'services' },
  { href: 'work.html', label: 'Our Work', key: 'work' },
  { href: 'about.html', label: 'About', key: 'about' },
  { href: 'contact.html', label: 'Contact', key: 'contact' },
];

const FAQS = [
  {
    q: 'What does masonry work cost?',
    a: 'It depends entirely on access, scope and what we find behind the first few brick, so anyone quoting you a number over the phone is guessing. As a rough shape: repointing runs by the square foot, chimney rebuilds by the course, and patios and walls by the square foot of finished surface. You get a written, itemized, fixed price before we start — not a range, and not an hourly rate that grows.',
  },
  {
    q: 'Do you charge for estimates?',
    a: 'No. We come out, look at the actual wall, and give you a written scope and price at no cost. If the answer is that you can leave it alone for another season, we will tell you that too — we would rather do the job when it actually needs doing than sell you something twice.',
  },
  {
    q: 'How long does a chimney rebuild take?',
    a: 'A rebuild from the roofline up is usually three to five working days once staging is set, plus a day either side for setup and cleanup. Weather moves it — we do not lay masonry in the rain or below about 40 degrees without enclosure and heat. We give you a start date and a finish date in writing, and we call you if either one moves.',
  },
  {
    q: 'Are you licensed and insured?',
    a: 'Yes. We carry a Michigan Maintenance &amp; Alteration Contractor license with masonry and concrete classifications, $2,000,000 general liability, and workers&rsquo; compensation on every employee. We have our agent send the certificate directly to you or your general contractor before we start. You should never have to take a contractor&rsquo;s word for this.',
  },
  {
    q: 'Do you work through the winter?',
    a: 'We lay masonry roughly April through November. Through the winter we do interior fireplace work, repointing under enclosure and heat, and emergency make-safe calls. Estimates run year round, and booking in January usually means a better spot in the spring schedule.',
  },
  {
    q: 'What happens if something goes wrong afterward?',
    a: 'You get two years on workmanship in writing, on top of whatever the material manufacturer warrants. If a joint we pointed lets go inside two years, we come back and redo it at no charge. We work within forty miles of the shop specifically so coming back is easy.',
  },
];

/* -------------------------------------------------------------- schema */
function jsonld(pageUrl, opts) {
  opts = opts || {};
  const biz = {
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
    foundingDate: String(BIZ.founded),
    slogan: 'Masonry that outlasts the people who built it.',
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
      { '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '07:00', closes: '17:00' },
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
  const blocks = [biz];
  if (opts.faq) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q.replace(/&amp;/g, '&'),
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a.replace(/&amp;/g, '&').replace(/&mdash;/g, '—')
            .replace(/&rsquo;/g, '’').replace(/&nbsp;/g, ' '),
        },
      })),
    });
  }
  return blocks.map((b) => JSON.stringify(b, null, 2)).join('\n</script>\n<script type="application/ld+json">\n');
}

function head(o) {
  const url = BIZ.site + '/' + (o.file === 'index.html' ? '' : o.file);
  if (o.noindex) {
    return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(o.title)}</title>
<meta name="description" content="${h(o.desc)}">
<meta name="robots" content="noindex,follow">
<meta name="theme-color" content="#FAF7F2">
<link rel="icon" href="assets/favicon-512.png" sizes="512x512" type="image/png">
<link rel="apple-touch-icon" href="assets/favicon-512.png">
<link rel="icon" href="assets/logo-mark.svg" type="image/svg+xml">
<script>document.documentElement.className+=" js";</script>
<style>${CSS}</style>`;
  }
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(o.title)}</title>
<meta name="description" content="${h(o.desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#FBF9F6">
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
${jsonld(url, { faq: o.faq })}
</script>`;
}

function header(active) {
  const links = NAV.map(
    (n) => `          <a href="${n.href}"${n.key === active ? ' aria-current="page"' : ''}>${n.label}</a>`
  ).join('\n');
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-head" id="siteHead">
  <div class="sheet-wide">
    <div class="head-in">
      <a class="brand" href="index.html" aria-label="${BIZ.nameH} &mdash; home">
        <img src="assets/logo-primary.svg" alt="" width="660" height="200">
      </a>
      <nav class="nav" aria-label="Primary">
${links}
      </nav>
      <div class="head-cta">
        <a class="head-tel" href="tel:${BIZ.telHref}">
          ${ICON.phone}
          <span><span class="lbl">Call the shop</span><span class="num">${BIZ.tel}</span></span>
        </a>
        <a class="btn btn-primary btn-sm" href="contact.html">Free estimate</a>
      </div>
    </div>
  </div>
</header>`;
}

function footer() {
  return `<footer class="site-foot">
  <div class="sheet">
    <div class="foot-grid">
      <section class="foot-brand">
        <h2 class="sr-only">${BIZ.nameH}</h2>
        <img src="assets/logo-primary.svg" alt="${BIZ.nameH}" width="660" height="200" loading="lazy" decoding="async">
        <p class="foot-blurb">Brick, block and stone for ${BIZ.city} homes and buildings. One crew, one job at a time, since ${BIZ.founded}.</p>
        <a class="foot-tel" href="tel:${BIZ.telHref}">${ICON.phone} ${BIZ.tel}</a>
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
          <li><a href="index.html#faq">Common questions</a></li>
          <li><a href="contact.html">Request an estimate</a></li>
        </ul>
      </section>
      <section>
        <h2>Shop &amp; hours</h2>
        <ul>
          <li>${BIZ.street}</li>
          <li>${BIZ.city}, ${BIZ.stateAbbr} ${BIZ.zip}</li>
          <li><a href="mailto:${BIZ.email}">${BIZ.email}</a></li>
          <li>Mon&ndash;Fri 7&ndash;5 &middot; Sat 8&ndash;12</li>
          <li>Emergency calls answered daily</li>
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
</footer>
<div class="callbar">
  <a class="btn btn-primary" href="tel:${BIZ.telHref}">${ICON.phone} Call now</a>
  <a class="btn btn-ghost" href="contact.html">Free estimate</a>
</div>`;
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
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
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

/* ------------------------------------------------------ shared blocks */
function heroPage(o) {
  return `  <section class="hero hero-page">
    <div class="hero-media">
      <img src="assets/${o.img}" width="${o.w}" height="${o.h}" fetchpriority="high" decoding="async" alt="${o.alt}">
    </div>
    <div class="sheet hero-in">
      <p class="eyebrow">${o.eyebrow}</p>
      <h1 class="display">${o.title}</h1>
      <p class="hero-sub">${o.sub}</p>
    </div>
  </section>`;
}

const PROOFBAR = `  <section class="proofbar" aria-label="Why homeowners hire us">
    <div class="sheet">
      <ul>
        <li>${ICON.shield}<span><b>Licensed &amp; insured</b>MI Lic. ${BIZ.license} &middot; $2M liability</span></li>
        <li>${ICON.award}<span><b>2-year workmanship warranty</b>In writing, on every job</span></li>
        <li>${ICON.doc}<span><b>Written fixed price</b>Itemized before we start</span></li>
        <li>${ICON.clock}<span><b>Same-day emergency response</b>Loose chimney or fallen masonry</span></li>
      </ul>
    </div>
  </section>`;

function ctaBand(opts) {
  opts = opts || {};
  return `  <section class="sec cta" aria-labelledby="cta-h">
    <div class="sheet">
      <div class="cta-in">
        <p class="eyebrow cta-eyebrow">${opts.eyebrow || 'Free, no-obligation estimate'}</p>
        <h2 class="h2" id="cta-h" style="margin-top:14px">${opts.title || 'Tell us what the wall is doing.'}</h2>
        <p class="lead" style="margin-top:20px">${opts.body || 'Send a couple of photos and we will tell you straight whether it is a repair, a rebuild, or something worth watching for a season before you spend anything. We do not sell over the phone.'}</p>
        <div class="btn-row" style="margin-top:32px">
          <a class="btn btn-primary btn-lg" href="contact.html">Get my free estimate ${ICON.check}</a>
          <a class="btn btn-onDark btn-lg" href="tel:${BIZ.telHref}">${ICON.phone} ${BIZ.tel}</a>
        </div>
        <p class="cta-note">Most estimates booked within two business days &middot; Monday&ndash;Friday, 7&ndash;5 &middot; <a href="work.html">See recent work</a></p>
      </div>
    </div>
  </section>`;
}

const FAQ_BLOCK = `  <section class="sec sec-sand" id="faq" aria-labelledby="faq-h">
    <div class="sheet">
      <div class="sec-head is-centered reveal">
        <p class="eyebrow">Common questions</p>
        <h2 class="h2" id="faq-h">The things people ask before they call</h2>
        <p class="lead">Straight answers, including the ones about money.</p>
      </div>
      <div class="faq reveal" style="margin-inline:auto">
${FAQS.map((f) => `        <details>
          <summary>${f.q}<span class="ind" aria-hidden="true"></span></summary>
          <div class="faq-a">${f.a}</div>
        </details>`).join('\n')}
      </div>
      <p style="text-align:center;margin-top:38px">
        <a class="arrowlink" href="contact.html">Still have a question? Ask us directly <span class="arw" aria-hidden="true">&rarr;</span></a>
      </p>
    </div>
  </section>`;

/* ------------------------------------------------------------------ HOME */
const TESTIMONIALS = [
  { n: 5, q: 'They ground the old joints out of the whole north wall by hand because a grinder would have chewed the brick faces. Two extra days, and they did not change the price.',
    who: 'Dana Reyes', where: 'Heritage Hill &middot; Full repoint, 1928 four-square', img: 'avatar-01.jpg',
    alt: 'Portrait of Dana Reyes.' },
  { n: 5, q: 'Our chimney had been leaning for two winters and three other outfits quoted us off a photo. Grounded got on the roof, showed me the cracked crown, and rebuilt it in four days.',
    who: 'Michael Osei', where: 'Ada &middot; Chimney rebuild and stainless liner', img: 'avatar-02.jpg',
    alt: 'Portrait of Michael Osei.' },
  { n: 5, q: 'The base prep took longer than the paving did. Three seasons on and the patio has not moved a millimetre — no dishing, no creeping edges.',
    who: 'Priya Raman', where: 'Cascade Twp. &middot; Bluestone patio and seat wall', img: 'avatar-03.jpg',
    alt: 'Portrait of Priya Raman.' },
];

const STEPS = [
  { t: 'Call or send photos', b: 'A wide shot of the wall and two close-ups of the worst spot usually tells us what we need. Same-day callback, Monday to Friday.' },
  { t: 'We look at the actual wall', b: 'On site, we pull a brick or two if we have to. The backup wall and the flashing decide the job, and you cannot see either from a photo.' },
  { t: 'Written scope, fixed price', b: 'Itemized, in writing, with a brick or stone sample laid up on site so you can look at it in daylight before we order a truckload.' },
  { t: 'We build. You inspect.', b: 'One crew, start to finish, on a written start and finish date. Site swept every evening. Two-year workmanship warranty when we hand it back.' },
];

const VALUE_PROPS = [
  { i: 'users', t: 'One crew, one job at a time', b: 'We do not subcontract the masonry or run three sites at once. The people who quoted your job are the people standing at your wall.' },
  { i: 'doc', t: 'A fixed price, not a range', b: 'You get an itemized written scope before we start. Permit fees are broken out so you can see what the municipality charges and what we charge.' },
  { i: 'shield', t: 'Licensed, insured, verifiable', b: 'Our agent sends the insurance certificate directly to you before we start. You should never have to take a contractor&rsquo;s word for it.' },
  { i: 'pin', t: 'Forty miles, deliberately', b: 'We stay close to the shop so that coming back the week after we finish is easy. That is what makes a two-year warranty mean something.' },
];

const homeBody = `  <section class="hero">
    <div class="hero-media">
      <picture>
        <source media="(max-width:767px)" srcset="assets/hero-mobile.jpg" width="1200" height="1600">
        <img src="assets/hero-desktop.jpg" width="2400" height="1400" fetchpriority="high" decoding="async"
             alt="A buff brick wall going up to a line on a residential jobsite, with trowels, a level and a mortar bucket set against the last course.">
      </picture>
    </div>
    <div class="sheet hero-in">
      <p class="eyebrow">${BIZ.city}, ${BIZ.stateAbbr} &middot; Masonry since ${BIZ.founded}</p>
      <h1 class="display" style="margin-top:16px">Masonry that outlasts the people who built it.</h1>
      <p class="hero-sub">Brick, block and stone for West ${BIZ.state} homes and buildings. Chimney rebuilds, tuckpointing, stone veneer, retaining walls and patios &mdash; laid straight, pointed clean, and priced in writing before we start.</p>
      <div class="btn-row">
        <a class="btn btn-primary btn-lg" href="contact.html">Get my free estimate ${ICON.check}</a>
        <a class="btn btn-light btn-lg" href="tel:${BIZ.telHref}">${ICON.phone} ${BIZ.tel}</a>
      </div>
      <div class="trust-strip">
        <span class="trust-item">${ICON.shield} Licensed &amp; insured</span>
        <span class="trust-item">${ICON.award} ${BIZ.years} years in West ${BIZ.state}</span>
        <span class="trust-item">${ICON.checkCircle} 400+ projects completed</span>
        <span class="trust-item">${ICON.clock} Free estimates, no pressure</span>
      </div>
    </div>
  </section>

${PROOFBAR}

  <section class="sec" aria-labelledby="svc-h">
    <div class="sheet">
      <div class="sec-head is-centered reveal">
        <p class="eyebrow">What we do</p>
        <h2 class="h2" id="svc-h">Six trades, one crew, forty miles</h2>
        <p class="lead">Residential and light commercial. Historic brick, new construction, and everything in between.</p>
      </div>
      <div class="grid-3 reveal stagger">
${SERVICES.map((s) => `        <article class="card">
          <div class="card-media">
            <img src="assets/${s.img}" width="1200" height="900" loading="lazy" decoding="async" alt="${s.alt}">
          </div>
          <div class="card-body">
            <h3 class="h3"><a href="services.html#${s.id}">${s.name}</a></h3>
            <p>${s.short}</p>
            <p class="card-foot"><span class="arrowlink">What this involves <span class="arw" aria-hidden="true">&rarr;</span></span></p>
          </div>
        </article>`).join('\n')}
      </div>
      <p style="text-align:center;margin-top:44px">
        <a class="btn btn-ghost" href="services.html">See how each job is done</a>
      </p>
    </div>
  </section>

  <section class="sec sec-sand" aria-labelledby="why-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">Why homeowners hire us</p>
        <h2 class="h2" id="why-h">The parts of the job you cannot see are the parts that fail</h2>
        <p class="lead">Anybody can stack brick. What you are paying for is the flashing behind it, the base under it, and the mortar matched to the wall it is going into.</p>
      </div>
      <div class="vp reveal stagger">
${VALUE_PROPS.map((v) => `        <div class="vp-item">
          <span class="vp-ico">${ICON[v.i]}</span>
          <h3 class="h4">${v.t}</h3>
          <p>${v.b}</p>
        </div>`).join('\n')}
      </div>
    </div>
  </section>

  <section class="sec" aria-labelledby="how-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">How it works</p>
        <h2 class="h2" id="how-h">Four steps, no surprises</h2>
        <p class="lead">From the first phone call to the day we hand it back.</p>
      </div>
      <div class="steps reveal stagger">
${STEPS.map((s, i) => `        <div class="step${i === 0 ? ' is-first' : ''}">
          <p class="step-n">${String(i + 1).padStart(2, '0')}</p>
          <h3 class="h4">${s.t}</h3>
          <p>${s.b}</p>
        </div>`).join('\n')}
      </div>
    </div>
  </section>

  <section class="sec stats" aria-labelledby="stats-h">
    <div class="sheet">
      <h2 class="sr-only" id="stats-h">By the numbers</h2>
      <div class="stats-grid reveal stagger">
        <div><p class="stat-n">${BIZ.years}</p><p class="stat-l">Years laying brick in West ${BIZ.state}</p></div>
        <div><p class="stat-n">400<span class="unit">+</span></p><p class="stat-l">Projects completed since ${BIZ.founded}</p></div>
        <div><p class="stat-n">2<span class="unit">yr</span></p><p class="stat-l">Written workmanship warranty</p></div>
        <div><p class="stat-n">40<span class="unit">mi</span></p><p class="stat-l">Service radius from the shop</p></div>
      </div>
    </div>
  </section>

  <section class="sec" aria-labelledby="work-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">Recent work</p>
        <h2 class="h2" id="work-h">Three jobs from this season and last</h2>
      </div>
      <div class="stack-l">
        <article class="feat reveal">
          <div class="feat-media">
            <img src="assets/gallery-02.jpg" width="1600" height="1200" loading="lazy" decoding="async"
                 alt="A rebuilt red brick chimney with a new poured crown seen against a gray sky.">
          </div>
          <div>
            <h3 class="h2" style="font-size:clamp(1.5rem,2.4vw,2rem)">Chimney rebuilt above the roofline</h3>
            <p class="lead" style="margin-top:16px;font-size:1.06rem">Forty-two courses came down to sound brick. New crown poured with a drip edge, counterflashing cut into a reglet, stainless liner to the appliance. The original corbel detail was salvaged and reset.</p>
            <p class="feat-meta"><span class="pill">Heritage Hill</span><span class="pill">2025</span><span class="pill">4 days on site</span></p>
          </div>
        </article>
        <article class="feat is-flip reveal">
          <div class="feat-media">
            <img src="assets/gallery-04.jpg" width="1600" height="1200" loading="lazy" decoding="async"
                 alt="A house front faced in coursed limestone veneer with a brick arch over the door.">
          </div>
          <div>
            <h3 class="h2" style="font-size:clamp(1.5rem,2.4vw,2rem)">Full-bed limestone elevation</h3>
            <p class="lead" style="margin-top:16px;font-size:1.06rem">Every course dry-laid on the driveway first and sorted for size before a stone went on the wall. Real return stones at the corners, no mitered cuts. Drainage plane and weeps behind the whole elevation.</p>
            <p class="feat-meta"><span class="pill">Forest Hills</span><span class="pill">2024</span><span class="pill">Stone veneer</span></p>
          </div>
        </article>
        <article class="feat reveal">
          <div class="feat-media">
            <img src="assets/gallery-05.jpg" width="1600" height="1200" loading="lazy" decoding="async"
                 alt="A two-tier stone retaining wall holding a planted bed beside a driveway.">
          </div>
          <div>
            <h3 class="h2" style="font-size:clamp(1.5rem,2.4vw,2rem)">Terraced retaining wall, engineered</h3>
            <p class="lead" style="margin-top:16px;font-size:1.06rem">Six-foot grade change taken in two walls instead of one, stamped by an engineer. Geogrid every third course, clean stone backfill, drain tile daylighted to the ditch. The yard above it is usable now.</p>
            <p class="feat-meta"><span class="pill">Cascade Twp.</span><span class="pill">2024</span><span class="pill">Engineer stamped</span></p>
          </div>
        </article>
      </div>
      <p style="text-align:center;margin-top:52px">
        <a class="btn btn-ghost" href="work.html">Browse all twelve projects</a>
      </p>
    </div>
  </section>

  <section class="sec sec-sand" aria-labelledby="tst-h">
    <div class="sheet">
      <div class="sec-head is-centered reveal">
        <p class="eyebrow">What clients say</p>
        <h2 class="h2" id="tst-h">Neighbours who let us on their roof</h2>
      </div>
      <div class="grid-3 reveal stagger">
${TESTIMONIALS.map((t) => `        <figure class="quote-card">
          ${stars(t.n)}
          <blockquote>&ldquo;${t.q}&rdquo;</blockquote>
          <figcaption class="quote-who">
            <img src="assets/${t.img}" width="400" height="400" loading="lazy" decoding="async" alt="${t.alt}">
            <span><b>${t.who}</b><span>${t.where}</span></span>
          </figcaption>
        </figure>`).join('\n')}
      </div>
    </div>
  </section>

${FAQ_BLOCK}

${ctaBand()}`;

/* -------------------------------------------------------------- SERVICES */
const servicesBody = `${heroPage({
  img: 'service-01.jpg', w: 1200, h: 900,
  alt: 'A mason&rsquo;s line and level set against a half-laid buff brick wall on a residential jobsite.',
  eyebrow: 'Our services',
  title: 'Six trades. One crew that does all of them.',
  sub: 'What each job involves, when a homeowner actually needs it, and exactly how we do it. No pricing tables &mdash; every wall is different, and we quote the one in front of us.',
})}

${PROOFBAR}

${SERVICES.map((s, i) => {
  const flip = i % 2 === 1;
  return `  <section class="svc-sec" id="${s.id}" aria-labelledby="svc-${s.id}">
    <div class="sheet">
      <div class="svc-pair${flip ? ' is-flip' : ''} reveal">
        <figure class="svc-fig">
          <img src="assets/${s.img}" width="1200" height="900"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" alt="${s.alt}">
        </figure>
        <div>
          <p class="svc-badge"><img src="assets/icons/${s.icon}.svg" alt="" width="20" height="20"${i === 0 ? '' : ' loading="lazy"'}> Service ${s.n}</p>
          <h2 class="h2" id="svc-${s.id}">${s.name}</h2>
          <div class="stack-m measure" style="margin-top:22px">
${s.body.map((p) => `            <p>${p}</p>`).join('\n')}
          </div>
          <div class="btn-row" style="margin-top:30px">
            <a class="btn btn-primary btn-sm" href="contact.html">Get a price for this</a>
            <a class="btn btn-ghost btn-sm" href="tel:${BIZ.telHref}">${ICON.phone} Ask a question</a>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}).join('\n\n')}

  <section class="sec sec-sand" aria-labelledby="inc-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">On every job</p>
        <h2 class="h2" id="inc-h">What is included, whatever the trade</h2>
        <p class="lead">These are not upsells. They are in the number we give you.</p>
      </div>
      <ul class="checks grid-2 reveal stagger" style="gap:16px var(--gut)">
        <li>${ICON.checkCircle}<span>Written, itemized fixed price before a tool comes off the truck</span></li>
        <li>${ICON.checkCircle}<span>Permits pulled and inspections scheduled for structural work</span></li>
        <li>${ICON.checkCircle}<span>Insurance certificate sent to you directly by our agent</span></li>
        <li>${ICON.checkCircle}<span>Plywood on drives and walks, beds tarped and staked</span></li>
        <li>${ICON.checkCircle}<span>Wet-cutting for anything that makes silica dust</span></li>
        <li>${ICON.checkCircle}<span>Site swept and debris cleared at the end of every day</span></li>
        <li>${ICON.checkCircle}<span>Brick or stone sample laid up on site before we order</span></li>
        <li>${ICON.checkCircle}<span>Two-year workmanship warranty, in writing</span></li>
      </ul>
    </div>
  </section>

${ctaBand({
  eyebrow: 'Not sure which one you need?',
  title: 'Most people call about a crack and it turns out to be two of the six.',
  body: 'Send photos and we will tell you which trade it actually is, whether it is urgent, and what it costs. Free, and we do not sell over the phone.',
})}`;

/* -------------------------------------------------------------- OUR WORK */
const workBody = `${heroPage({
  img: 'gallery-04.jpg', w: 1600, h: 1200,
  alt: 'A house front faced in coursed limestone veneer with a brick arch over the door.',
  eyebrow: 'Our work',
  title: 'Twelve jobs you can go and look at.',
  sub: 'Every one of these is within forty miles of the shop. Filter by trade, or click any photo to see it larger.',
})}

${PROOFBAR}

  <section class="sec" aria-labelledby="gal-h">
    <div class="sheet">
      <div class="sec-head reveal" style="margin-bottom:32px">
        <p class="eyebrow">Portfolio</p>
        <h2 class="h2" id="gal-h">Recent projects</h2>
      </div>
      <div class="filters reveal" role="group" aria-label="Filter projects by service">
${FILTERS.map((f, i) => `        <button class="filter" type="button" data-filter="${f.k}" aria-pressed="${i === 0 ? 'true' : 'false'}">${f.label}</button>`).join('\n')}
      </div>
      <p class="hint" id="galleryCount" role="status" style="margin-top:18px">Showing all 12 projects.</p>
      <div class="masonry reveal" id="masonry" style="margin-top:38px">
${GALLERY.map((g, i) => `        <figure class="mitem" data-cat="${g.cat}">
          <button type="button" data-index="${i}">
            <span class="sr-only">Open larger image: </span>
            <img src="assets/${g.f}" width="1600" height="1200" loading="lazy" decoding="async" alt="${g.alt}">
          </button>
          <figcaption class="mcap"><b>${g.t}</b><span>${g.loc} &middot; ${g.y}</span></figcaption>
        </figure>`).join('\n')}
      </div>
    </div>
  </section>

  <section class="sec sec-sand" aria-labelledby="wtst-h">
    <div class="sheet">
      <div class="sec-head is-centered reveal">
        <p class="eyebrow">What clients say</p>
        <h2 class="h2" id="wtst-h">The people who own these walls</h2>
      </div>
      <div class="grid-3 reveal stagger">
${TESTIMONIALS.map((t) => `        <figure class="quote-card">
          ${stars(t.n)}
          <blockquote>&ldquo;${t.q}&rdquo;</blockquote>
          <figcaption class="quote-who">
            <img src="assets/${t.img}" width="400" height="400" loading="lazy" decoding="async" alt="${t.alt}">
            <span><b>${t.who}</b><span>${t.where}</span></span>
          </figcaption>
        </figure>`).join('\n')}
      </div>
    </div>
  </section>

${ctaBand({
  eyebrow: 'Free, no-obligation estimate',
  title: 'Want yours on this page next season?',
  body: 'Send a couple of photos of what the wall is doing. We will tell you whether it is a repair or a rebuild, and what it costs, in writing.',
})}`;

const workLightbox = `<div class="lb" id="lightbox" role="dialog" aria-modal="true" aria-label="Project image viewer" hidden>
  <div class="lb-bar">
    <p id="lbCount">1 of 12</p>
    <button class="lb-btn" type="button" id="lbClose">Close</button>
  </div>
  <div class="lb-stage"><img id="lbImg" alt="" width="1600" height="1200"></div>
  <div class="lb-foot">
    <p><b id="lbTitle"></b><br><span id="lbMeta"></span></p>
    <div class="lb-nav">
      <button class="lb-btn" type="button" id="lbPrev"><span aria-hidden="true">&larr;</span> Prev</button>
      <button class="lb-btn" type="button" id="lbNext">Next <span aria-hidden="true">&rarr;</span></button>
    </div>
  </div>
</div>`;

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
/* ----------------------------------------------------------------- ABOUT */
const aboutBody = `${heroPage({
  img: 'about-wide.jpg', w: 2000, h: 1000,
  alt: 'Four members of the crew in hard hats and high-visibility vests reviewing drawings under a stone arch entry.',
  eyebrow: 'About us',
  title: 'Five people, one shop, since ' + BIZ.founded + '.',
  sub: 'We run one crew and take one job at a time. The people who quoted your project are the people standing at your wall.',
})}

${PROOFBAR}

  <section class="sec" aria-labelledby="crew-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">The crew</p>
        <h2 class="h2" id="crew-h">Who turns up at your house</h2>
        <p class="lead">Three on the wall, one on the saw and mixer, and whoever is not laying brick that day is cleaning up the site. We do not subcontract the masonry &mdash; everybody on your property is on our payroll and insured under our policy.</p>
      </div>
      <div class="crew reveal stagger">
${CREW.map((c) => `        <article class="crew-card">
          <img src="assets/${c.img}" width="400" height="400" loading="lazy" decoding="async" alt="${c.alt}">
          <div class="crew-body">
            <h3 class="h3">${c.name}</h3>
            <p class="role">${c.role}</p>
            <p class="bio">${c.bio}</p>
          </div>
        </article>`).join('\n')}
      </div>
      <p class="lead reveal" style="margin-top:38px">The two apprentices who round out the crew have been with us four and six years.</p>
    </div>
  </section>

  <section class="sec sec-sand" aria-labelledby="cred-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">Credentials</p>
        <h2 class="h2" id="cred-h">Everything you should check before hiring anybody</h2>
        <p class="lead">Including us. All of it is verifiable, and we send the paperwork without being asked.</p>
      </div>
      <dl class="deflist reveal">
        <div>
          <dt>License</dt>
          <dd>${BIZ.state} Maintenance &amp; Alteration Contractor, license ${BIZ.license}, carrying the masonry and concrete classifications. Current and verifiable through the ${BIZ.state} Department of Licensing and Regulatory Affairs &mdash; look it up before you hire anybody, us included.</dd>
        </div>
        <div>
          <dt>Insurance</dt>
          <dd>$2,000,000 general liability and full workers&rsquo; compensation on every employee. We have our agent send the certificate directly to you or your general contractor before we start.</dd>
        </div>
        <div>
          <dt>Permits</dt>
          <dd>We pull the permits for structural work, chimney rebuilds and walls over four feet, and we schedule the inspections. Permit fees are itemized in the estimate so you can see what the municipality charges and what we charge.</dd>
        </div>
        <div>
          <dt>Training</dt>
          <dd>OSHA 30 for the foreman, OSHA 10 for the crew, and a silica-exposure control plan on every grinding and cutting job. Scaffold competent-person training renewed every three years.</dd>
        </div>
        <div>
          <dt>Warranty</dt>
          <dd>Two years on workmanship, in writing, on top of whatever the material manufacturer warrants. If a joint we pointed lets go inside two years we come back and redo it at no charge.</dd>
        </div>
      </dl>
    </div>
  </section>

  <section class="sec" aria-labelledby="std-h">
    <div class="sheet">
      <div class="grid-2" style="gap:clamp(32px,4vw,70px);align-items:start">
        <div class="reveal">
          <p class="eyebrow">Site standards</p>
          <h2 class="h2" id="std-h" style="margin-top:14px">How we leave your property</h2>
          <div class="stack-m measure" style="margin-top:22px">
            <p>Masonry is a dirty trade and there is no way around that. What we can control is how much of it ends up on your grass and how long it stays there.</p>
            <p>The site gets swept and the debris picked up at the end of every day, not at the end of the job. You should be able to use your driveway on a Wednesday night.</p>
            <p>Final clean-down uses the mildest thing that will work, starting with water and a brush, because acid washing is what makes new brick look chalky in three years.</p>
          </div>
        </div>
        <ul class="checks reveal" style="gap:14px">
          <li>${ICON.checkCircle}<span>Plywood down on drives and walks before the mixer goes on them</span></li>
          <li>${ICON.checkCircle}<span>Beds and shrubs under a work elevation tarped and staked, not just covered</span></li>
          <li>${ICON.checkCircle}<span>Cut stations on tarps, wet-cutting for anything that makes silica dust</span></li>
          <li>${ICON.checkCircle}<span>Dumpsters go where you tell us to put them</span></li>
          <li>${ICON.checkCircle}<span>Scaffold rather than working off a ladder, and the roof tarped</span></li>
          <li>${ICON.checkCircle}<span>Nothing gets thrown off a roof. Ever.</span></li>
        </ul>
      </div>
    </div>
  </section>

  <section class="sec sec-sand" aria-labelledby="area-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">Service area</p>
        <h2 class="h2" id="area-h">Forty miles of ${BIZ.city}, deliberately</h2>
        <p class="lead">Past that the drive costs you money and costs us the ability to come back quickly &mdash; which is what makes a two-year warranty worth anything.</p>
      </div>
      <ul class="areas reveal">
${NEIGHBORHOODS.map((n) => `        <li>${n}</li>`).join('\n')}
      </ul>
      <p class="lead reveal" style="margin-top:32px">Not on the list? Call anyway. If you are a little outside the radius and the job is big enough to be worth setting up for, we will tell you honestly whether it makes sense.</p>
    </div>
  </section>

${ctaBand({
  eyebrow: 'Free, no-obligation estimate',
  title: 'Come and look at the samples.',
  body: 'The yard is open Monday to Friday. Call first so somebody is there, and bring a photo of the wall you are worried about.',
})}`;

/* --------------------------------------------------------------- CONTACT */
const contactBody = `  <section class="sec sec-tight" style="padding-top:clamp(44px,6vw,80px)">
    <div class="sheet">
      <div class="contact-grid">
        <div>
          <p class="eyebrow">Contact us</p>
          <h1 class="display" style="margin-top:14px;font-size:clamp(2rem,4.2vw,3.1rem)">Free estimates. Straight answers.</h1>
          <p class="lead" style="margin-top:20px">Photos help more than anything you can type. A wide shot of the wall and two close-ups of the worst spot will usually tell us what we need.</p>

          <p style="margin-top:34px"><a class="tel-xl" href="tel:${BIZ.telHref}">${ICON.phone}${BIZ.tel}</a></p>
          <p class="muted" style="margin-top:12px">Monday to Friday, 7 to 5. Marcus answers, or calls back the same day.</p>

          <div class="alert" style="margin-top:36px">
            ${ICON.alert}
            <div>
              <h2 class="h4">Loose chimney or a wall that has moved?</h2>
              <p style="margin-top:10px;font-size:15.5px;line-height:1.6">If masonry is over a walkway, a driveway or a neighbor&rsquo;s property, do not wait for an estimate. Call and say it is urgent. We will get someone out, usually the same day, to take down what is loose, fence the area off and tell you straight whether it needs an engineer before anybody touches it.</p>
              <p style="margin-top:14px"><a class="arrowlink" href="tel:${BIZ.telHref}">Call ${BIZ.tel} now <span class="arw" aria-hidden="true">&rarr;</span></a></p>
            </div>
          </div>
        </div>

        <div class="form-card reveal">
          <h2 class="h3">Request your free estimate</h2>
          <p class="muted" style="margin-top:10px;font-size:15.5px">Most estimates are booked within two business days.</p>

          <!-- Wire the action attribute below to your form handler or inbox
               service before launch, then delete data-demo="true". Until then
               submissions are handled client-side only and are not delivered. -->
          <form id="estimateForm" class="form-grid" action="#" method="post"
                enctype="multipart/form-data" data-demo="true" style="margin-top:26px">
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
            <div class="field f-full">
              <label for="email">Email</label>
              <input type="email" id="email" name="email" autocomplete="email" required aria-describedby="err-email">
              <p class="err" id="err-email">Please check the email address.</p>
            </div>
            <div class="field f-full">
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
              <textarea id="detail" name="detail" rows="4" required aria-describedby="err-detail"
                placeholder="What is the wall doing, how long has it been doing it, and roughly when do you need it done?"></textarea>
              <p class="err" id="err-detail">A sentence or two is plenty.</p>
            </div>
            <div class="field f-full">
              <label for="photos">Photos <span class="muted" style="font-weight:400">(optional)</span></label>
              <input type="file" id="photos" name="photos" accept="image/jpeg,image/png" multiple aria-describedby="photos-hint">
              <p class="err" id="err-photos">Up to five images, 8&nbsp;MB each.</p>
              <p class="hint" id="photos-hint">JPG or PNG, up to five files. Optional, but it usually saves a site visit.</p>
            </div>
            <div class="f-full">
              <button class="btn btn-primary btn-lg submit" type="submit">Get my free estimate ${ICON.check}</button>
              <p class="form-status" id="formStatus" role="status" aria-live="polite"></p>
              <div class="form-assure">
                <span>${ICON.shield} No obligation</span>
                <span>${ICON.checkCircle} We never sell your details</span>
                <span>${ICON.clock} Same-day callback</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>

${PROOFBAR}

  <section class="sec" aria-labelledby="shop-h">
    <div class="sheet">
      <div class="sec-head reveal">
        <p class="eyebrow">Shop &amp; hours</p>
        <h2 class="h2" id="shop-h">Come and look at samples in daylight</h2>
      </div>
      <div class="grid-2" style="gap:clamp(30px,4vw,60px);align-items:start">
        <dl class="deflist reveal">
          <div>
            <dt>Shop</dt>
            <dd>${BIZ.street}<br>${BIZ.city}, ${BIZ.stateAbbr} ${BIZ.zip}<br>
              <span class="muted">Yard and office. Call first so somebody is there.</span></dd>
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
            <dd>We lay masonry from roughly April through November in West ${BIZ.state}. Winter is for interior fireplace work, repointing under heat and enclosure, and booking spring. Estimates run year round.</dd>
          </div>
        </dl>

        <!-- Replace this block with your map embed, e.g.
             <iframe title="Map to our shop" src="https://www.google.com/maps/embed?pb=YOUR_EMBED_ID"
                     width="100%" height="420" style="border:0" loading="lazy"
                     referrerpolicy="no-referrer-when-downgrade"></iframe>
        -->
        <div class="map-embed reveal">
          <p>Map embed</p>
          <p class="muted" style="font-size:15px">${BIZ.street}, ${BIZ.city}, ${BIZ.stateAbbr} ${BIZ.zip}</p>
        </div>
      </div>
    </div>
  </section>

${FAQ_BLOCK}`;

const notFoundBody = `  <section class="sec" style="padding-block:clamp(84px,12vw,180px)">
    <div class="sheet">
      <div class="sec-head" style="margin-bottom:0">
        <p class="eyebrow">Error 404</p>
        <h1 class="h2" style="margin-top:22px">That page is not here.</h1>
        <p class="lead">The link may be out of date, or we may have moved something. Everything below will get you where you were going &mdash; or call the shop and we will point you at it.</p>
        <div class="btn-row" style="margin-top:36px">
          <a class="btn btn-primary btn-lg" href="contact.html">Get my free estimate ${ICON.check}</a>
          <a class="btn btn-ghost btn-lg" href="tel:${BIZ.telHref}">${ICON.phone} ${BIZ.tel}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="sec sec-sand" aria-labelledby="nf-h">
    <div class="sheet">
      <div class="sec-head">
        <p class="eyebrow">Where you might be headed</p>
        <h2 class="h2" id="nf-h">Our six trades</h2>
      </div>
      <div class="grid-3">
${SERVICES.map((s) => `        <article class="card">
          <div class="card-body">
            <h3 class="h3"><a href="services.html#${s.id}">${s.name}</a></h3>
            <p>${s.short}</p>
          </div>
        </article>`).join('\n')}
      </div>
      <p style="margin-top:44px">
        <a class="arrowlink" href="index.html">Back to the home page <span class="arw" aria-hidden="true">&rarr;</span></a>
      </p>
    </div>
  </section>`;

/* ------------------------------------------------------------------ emit */
const PAGES = [
  {
    file: 'index.html', active: 'home', faq: true,
    title: 'Masonry Contractor in ' + BIZ.city + ', ' + BIZ.stateAbbr + ' | ' + BIZ.name,
    ogTitle: BIZ.name + ' — Brick, block and stone in ' + BIZ.city,
    desc: 'Licensed masonry contractor in ' + BIZ.city + ', ' + BIZ.stateAbbr +
      '. Chimney rebuilds, tuckpointing, brickwork, stone veneer, retaining walls and patios. Free written estimates, 2-year warranty, ' + BIZ.years + ' years.',
    body: homeBody,
  },
  {
    file: 'services.html', active: 'services',
    title: 'Masonry Services — Chimneys, Tuckpointing, Stone & Patios | ' + BIZ.name,
    desc: 'Brick and block laying, chimney repair and rebuild, tuckpointing, stone veneer, retaining walls and patios in ' +
      BIZ.city + ', ' + BIZ.stateAbbr + '. What each job involves and exactly how we do it.',
    ogImage: 'service-01.jpg',
    ogAlt: 'A mason’s level resting on a course of buff brick on a jobsite.',
    body: servicesBody,
  },
  {
    file: 'work.html', active: 'work',
    title: 'Our Work — Recent Masonry Projects in ' + BIZ.city + ' | ' + BIZ.name,
    desc: 'Twelve recent masonry projects around ' + BIZ.city + ', ' + BIZ.stateAbbr +
      ': chimney rebuilds, stone veneer, repointing, retaining walls and patios. Filter by trade.',
    ogImage: 'gallery-04.jpg',
    ogAlt: 'A house front faced in coursed limestone veneer.',
    body: workBody, afterMain: workLightbox, script: workScript,
  },
  {
    file: 'about.html', active: 'about',
    title: 'About the Crew — Licensed Masons in ' + BIZ.city + ' | ' + BIZ.name,
    desc: 'A five-person masonry crew in ' + BIZ.city + ', ' + BIZ.stateAbbr + ' since ' + BIZ.founded +
      '. Our crew, service area, license and insurance, and how we leave a site.',
    ogImage: 'about-wide.jpg',
    ogAlt: 'Four masons in hard hats reviewing drawings on a jobsite.',
    body: aboutBody,
  },
  {
    file: 'contact.html', active: 'contact', faq: true,
    title: 'Free Masonry Estimate in ' + BIZ.city + ' | ' + BIZ.name,
    desc: 'Call ' + BIZ.tel + ' or send photos for a free masonry estimate in ' + BIZ.city + ', ' +
      BIZ.stateAbbr + '. Shop hours, service area, and same-day emergency response.',
    ogImage: 'cta-band.jpg',
    ogAlt: 'A dark brick wall.',
    body: contactBody, script: contactScript,
  },
  {
    file: '404.html', active: '', noindex: true,
    title: 'Page not found | ' + BIZ.name,
    desc: 'That page could not be found. Browse our masonry services or call ' + BIZ.tel + '.',
    body: notFoundBody,
  },
];

fs.mkdirSync(OUT, { recursive: true });
PAGES.forEach((p) => {
  const html = page(p);
  fs.writeFileSync(path.join(OUT, p.file), html);
  console.log('wrote', p.file, (html.length / 1024).toFixed(1) + ' KB');
});

const today = new Date().toISOString().slice(0, 10);
const indexable = PAGES.filter((p) => !p.noindex);

fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  indexable.map((p) => {
    const loc = BIZ.site + '/' + (p.file === 'index.html' ? '' : p.file);
    const priority = p.file === 'index.html' ? '1.0'
      : (p.file === 'contact.html' || p.file === 'services.html') ? '0.9' : '0.8';
    return '  <url>\n' +
      '    <loc>' + loc + '</loc>\n' +
      '    <lastmod>' + today + '</lastmod>\n' +
      '    <changefreq>monthly</changefreq>\n' +
      '    <priority>' + priority + '</priority>\n' +
      '  </url>';
  }).join('\n') + '\n</urlset>\n');
console.log('wrote sitemap.xml', indexable.length, 'urls');

fs.writeFileSync(path.join(OUT, 'robots.txt'),
  'User-agent: *\n' +
  'Allow: /\n' +
  '\n' +
  '# Build tooling is not content.\n' +
  'Disallow: /tools/\n' +
  '\n' +
  'Sitemap: ' + BIZ.site + '/sitemap.xml\n');
console.log('wrote robots.txt');
