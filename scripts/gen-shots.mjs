// Store screenshots: the app's own screen, without system bars and ad strip, under one line of text.
// Play, 1080 x 1920:      node scripts/gen-shots.mjs <folder with 1080 x 2340 phone captures r-<name>.png>
// App Store, 1320 x 2868: node scripts/gen-shots.mjs <folder with 1320 x 2574 captures of the browser build> ios
// Like gen-icon.mjs, it uses what is already on this Mac.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/Users/tejas/Desktop/projects/switchboard/')('playwright');
const raw = process.argv[2], ios = process.argv[3] === 'ios', out = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'store', ios ? 'shots-ios' : 'shots');
const [W, H, CW, CAP, FH, TOP, NAV, AD] = ios ? [1320, 2868, 1320, 440, 2340, 0, 2574, 2418] : [1080, 1920, 1080, 300, 1560, 83, 2214, 2078]; // where the status bar ends, and the navigation bar and the ad strip start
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
const p = await b.newPage({ viewport: { width: W, height: H } });
for (const [i, [name, text, bg, ink, end]] of SHOTS.entries()) {
  const h = end - TOP, k = FH / (NAV - TOP), src = readFileSync(join(raw, `r-${name}.png`)).toString('base64');
  await p.setContent(`<!doctype html><link href="https://fonts.googleapis.com/css2?family=Yatra+One&display=swap" rel="stylesheet">
<body style="margin:0;width:${W}px;height:${H}px;background:${bg};display:flex;flex-direction:column;align-items:center">
<div style="height:${CAP}px;display:flex;align-items:center;text-align:center;padding:0 90px;color:${ink};font:400 ${W * 0.0815}px/1.08 'Yatra One';text-wrap:balance">${text}</div>
<div style="width:${CW * k}px;height:${h * k}px;border-radius:44px;background:url(data:image/png;base64,${src}) 0 ${-TOP * k}px/${CW * k}px auto"></div>`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(out, `${i + 1}-${name}.png`) });
}
await b.close();
