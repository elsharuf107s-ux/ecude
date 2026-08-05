#!/usr/bin/env node
/*
 * Renders stand-in photography at the exact dimensions the design expects,
 * so the layout can be reviewed before the real jobsite photos land.
 * Every file here is meant to be overwritten with a real photo of the same
 * name and size.
 */
const { chromium } = require('playwright');
const path = require('path');

const OUT = process.argv[2] || '.';

const SHOTS = [
  ['hero-desktop.jpg', 2400, 1400, 'Hero — jobsite, wall going up to a line'],
  ['hero-mobile.jpg', 1200, 1600, 'Hero — portrait crop'],
  ['service-01.jpg', 1200, 900, 'Brickwork'],
  ['service-02.jpg', 1200, 900, 'Chimney'],
  ['service-03.jpg', 1200, 900, 'Tuckpointing'],
  ['service-04.jpg', 1200, 900, 'Stone veneer'],
  ['service-05.jpg', 1200, 900, 'Retaining wall'],
  ['service-06.jpg', 1200, 900, 'Patio'],
  ['about-wide.jpg', 2000, 1000, 'Crew on site'],
  ['cta-band.jpg', 2400, 800, 'Dark brick band', true],
  ['gallery-01.jpg', 1600, 1200, 'Garage rebuild'],
  ['gallery-02.jpg', 1600, 1200, 'Chimney rebuild'],
  ['gallery-03.jpg', 1600, 1200, 'Paver walk'],
  ['gallery-04.jpg', 1600, 1200, 'Limestone elevation'],
  ['gallery-05.jpg', 1600, 1200, 'Terraced wall'],
  ['gallery-06.jpg', 1600, 1200, 'Bluestone patio'],
  ['gallery-07.jpg', 1600, 1200, 'Arched entry'],
  ['gallery-08.jpg', 1600, 1200, 'Fireplace surround'],
  ['gallery-09.jpg', 1600, 1200, 'Pillars & courtyard'],
  ['gallery-10.jpg', 1600, 1200, 'Crown & flashing'],
  ['gallery-11.jpg', 1600, 1200, 'Seat wall'],
  ['gallery-12.jpg', 1600, 1200, 'Full repoint'],
  ['avatar-01.jpg', 400, 400, 'Marcus Webb'],
  ['avatar-02.jpg', 400, 400, 'Tony Alvarez'],
  ['avatar-03.jpg', 400, 400, 'Ryan Kolb'],
];

function markup(name, w, h, label, dark) {
  const bg = dark ? '#221F1D' : '#E3DACE';
  const fg = dark ? 'rgba(250,248,245,.5)' : 'rgba(107,101,96,.85)';
  const line = dark ? 'rgba(250,248,245,.16)' : 'rgba(107,101,96,.3)';
  const scale = Math.min(w, h) / 400;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0}
    body{width:${w}px;height:${h}px;background:${bg};
      font-family:-apple-system,"Helvetica Neue",Helvetica,Arial,sans-serif;
      display:grid;place-items:center;color:${fg}}
    .frame{position:absolute;inset:${Math.round(18 * scale)}px;border:1px solid ${line}}
    .mid{position:absolute;left:0;right:0;top:50%;border-top:1px solid ${line}}
    .ctr{position:absolute;top:0;bottom:0;left:50%;border-left:1px solid ${line}}
    .t{position:relative;text-align:center;line-height:1.9;background:${bg};padding:${Math.round(14 * scale)}px ${Math.round(26 * scale)}px}
    .a{font-size:${Math.round(15 * scale)}px;letter-spacing:${0.18 * scale}em;text-transform:uppercase}
    .b{font-size:${Math.round(11 * scale)}px;letter-spacing:${0.2 * scale}em;text-transform:uppercase;opacity:.72}
  </style></head><body>
    <div class="frame"></div><div class="mid"></div><div class="ctr"></div>
    <div class="t"><div class="a">${label}</div><div class="b">${name} &middot; ${w}&times;${h}</div></div>
  </body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const [name, w, h, label, dark] of SHOTS) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(markup(name, w, h, label, dark));
    await page.screenshot({
      path: path.join(OUT, name),
      type: 'jpeg',
      quality: 82,
    });
    await page.close();
    console.log('placeholder', name, w + 'x' + h);
  }
  await browser.close();
})();
