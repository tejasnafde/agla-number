// Store screenshots, 1080 x 1920: a real phone capture without its system bars and ad strip, under one line of text.
// Usage: node scripts/gen-shots.mjs <folder with the 1080 x 2340 captures>. Like gen-icon.mjs, it uses what is already on this Mac.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/Users/tejas/Desktop/projects/switchboard/')('playwright');
const raw = process.argv[2], out = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'store', 'shots');
const TOP = 83, NAV = 2214, AD = 2078; // where the status bar ends, and the navigation bar and the ad strip start
const SHOTS = [
  ['call', 'Calls every number out loud', '#FFB71B', '#2A0A20', NAV],
  ['tickets', 'A proper ticket for everyone', '#B5124F', '#FFF6E3', AD],
  ['share', 'Send tickets as pictures', '#0B5559', '#FFF6E3', NAV],
  ['check', 'Checks the claim for you', '#FFB71B', '#2A0A20', NAV],
  ['win', 'Every win gets a garland', '#B5124F', '#FFF6E3', NAV],
  ['board', 'All 90 numbers on one board', '#CDE2AE', '#2A0A20', NAV],
  ['start', 'Four voices, English and Hindi', '#0B5559', '#FFF6E3', NAV],
];
const b = await chromium.launch({ executablePath: '/Applications/Chromium.app/Contents/MacOS/Chromium' });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [i, [name, text, bg, ink, end]] of SHOTS.entries()) {
  const h = end - TOP, k = 1560 / (NAV - TOP), src = readFileSync(join(raw, `r-${name}.png`)).toString('base64');
  await p.setContent(`<!doctype html><link href="https://fonts.googleapis.com/css2?family=Yatra+One&display=swap" rel="stylesheet">
<body style="margin:0;width:1080px;height:1920px;background:${bg};display:flex;flex-direction:column;align-items:center">
<div style="height:300px;display:flex;align-items:center;text-align:center;padding:0 90px;color:${ink};font:400 88px/1.08 'Yatra One';text-wrap:balance">${text}</div>
<div style="width:${1080 * k}px;height:${h * k}px;border-radius:44px;background:url(data:image/png;base64,${src}) 0 ${-TOP * k}px/${1080 * k}px auto"></div>`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, `${i + 1}-${name}.png`) });
}
await b.close();
