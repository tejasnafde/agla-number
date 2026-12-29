// Draws the app icons as PNG in assets/. Original artwork: the potli (coin bag) from design/screens.html.
// Uses a Chromium and Playwright that are already on this Mac (nothing is installed): node scripts/gen-icon.mjs
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/Users/tejas/Desktop/projects/switchboard/')('playwright');
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const body = 'M66 58C22 84 4 134 18 172C30 204 230 204 242 172C256 134 238 84 194 58Z', neck = 'M72 54C64 40 54 26 44 14Q60 20 70 7Q84 18 98 4Q114 16 130 3Q146 16 162 4Q176 18 190 7Q200 20 216 14C206 26 196 40 188 54Z';
const bag = (cloth, dark, cord, coin, ink) => `<path d="${body}" fill="${cloth}"/><path d="${neck}" fill="${cloth}"/>
<path d="M84 50C80 36 76 26 71 18M108 52C106 36 104 24 100 14M130 52V14M152 52C154 36 156 24 160 14M176 50C180 36 184 26 189 18" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M68 56Q130 70 192 56" stroke="${cord}" stroke-width="11" fill="none" stroke-linecap="round"/>
<circle cx="130" cy="128" r="50" fill="${coin}"/><circle cx="130" cy="128" r="42" fill="none" stroke="${dark}" stroke-width="4" stroke-dasharray="1 9.5" stroke-linecap="round"/>
<text x="130" y="147" text-anchor="middle" font-family="Anek Latin, Arial Black, sans-serif" font-weight="800" font-size="52" fill="${ink}">90</text>`;
const page = (bg, w, art) => `<!doctype html><body style="margin:0;width:1024px;height:1024px;background:${bg};display:grid;place-items:center"><svg width="${w}" viewBox="0 0 260 200">${art}</svg>`;
const b = await chromium.launch({ executablePath: '/Applications/Chromium.app/Contents/MacOS/Chromium' });
const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
const shot = async (name, html, omitBackground = false) => { await p.setContent(html); await p.screenshot({ path: join(out, name), omitBackground }); };
const colour = bag('#B5124F', '#8C0A3A', '#FFF6E3', '#FFF6E3', '#2A0A20');
await shot('icon.png', page('#FFB71B', 800, colour));
await shot('android-icon-foreground.png', page('transparent', 560, colour), true); // inside the middle two thirds
await shot('android-icon-monochrome.png', page('transparent', 560, bag('#000', '#0000', '#0000', '#0000', '#0000').replace(/<path d="M68[^>]+>/, '').replace(`<path d="${body}" fill="#000"/>`, `<path fill-rule="evenodd" d="${body}M130 82a46 46 0 1 0 .1 0Z" fill="#000"/>`)), true);
await b.close();
