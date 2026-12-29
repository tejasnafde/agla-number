// Prints JSON of the licence text of every npm package that is in the Android bundle (read from its source map), plus the fonts.
// The Android workflow runs it after the build; copy licences.json from its package-lock artifact to src/licences.json.
const fs = require('fs'), path = require('path');
const map = 'android/app/build/generated/sourcemaps/react/release/index.android.bundle.map';
const dirs = new Set();
for (const s of JSON.parse(fs.readFileSync(map, 'utf8')).sources) {
  const m = s.replace(/\\/g, '/').match(/^(?:.*?\/)?(node_modules\/(?:.*\/node_modules\/)?(?:@[^/]+\/)?[^/]+)\//);
  if (m) dirs.add(m[1]);
}
const groups = new Map(), missing = [];
for (const d of [...dirs].sort()) {
  let pkg; try { pkg = JSON.parse(fs.readFileSync(path.join(d, 'package.json'), 'utf8')); } catch { continue; }
  const files = fs.readdirSync(d).filter((f) => /^(licen[sc]e|copying|notice)/i.test(f) && fs.statSync(path.join(d, f)).isFile());
  const by = typeof pkg.author === 'string' ? pkg.author : pkg.author?.name ?? '';
  if (!files.length) missing.push(pkg.name);
  // React Native's own small packages ship without the file; the text is React Native's.
  if (!files.length && d.includes('/@react-native/')) files.push('../../react-native/LICENSE');
  const text = files.length ? files.map((f) => fs.readFileSync(path.join(d, f), 'utf8').replace(/\r/g, '').trim()).join('\n\n') : `${pkg.license ?? 'see package'} licence. ${by}`.trim();
  if (!groups.has(text)) groups.set(text, new Set());
  groups.get(text).add(pkg.name);
}
console.error(`${dirs.size} packages, ${groups.size} texts, no licence file: ${missing.join(', ')}`);
process.stdout.write(JSON.stringify([...groups].map(([text, n]) => ({ names: [...n].join(', '), text })), null, 1));
