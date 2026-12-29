// Generates every sound effect as a small 16-bit mono WAV in assets/sfx.
// Source of the sounds: this script (synthesised tones), so they are original.
// Run: node scripts/gen-sfx.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sfx');
mkdirSync(OUT, { recursive: true });

const wave = { sine: (p) => Math.sin(2 * Math.PI * p), square: (p) => (p % 1 < 0.5 ? 1 : -1) * 0.6, saw: (p) => (2 * (p % 1) - 1) * 0.7, tri: (p) => 1 - 4 * Math.abs((p % 1) - 0.5) };

// notes: [start ms, frequency Hz, length ms, wave, volume]
function render(notes) {
  const total = Math.max(...notes.map(([at, , ms]) => at + ms)) + 30;
  const buf = new Float32Array(Math.ceil((total / 1000) * RATE));
  for (const [at, f, ms, type = 'square', vol = 0.5] of notes) {
    const n = Math.floor((ms / 1000) * RATE), off = Math.floor((at / 1000) * RATE);
    for (let i = 0; i < n; i++) {
      const env = Math.min(1, i / 60) * Math.exp((-5 * i) / n);
      buf[off + i] += wave[type]((f * i) / RATE) * env * vol;
    }
  }
  return buf;
}

function save(name, notes) {
  const buf = render(notes), data = Buffer.alloc(44 + buf.length * 2);
  data.write('RIFF', 0); data.writeUInt32LE(36 + buf.length * 2, 4); data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34);
  data.write('data', 36); data.writeUInt32LE(buf.length * 2, 40);
  buf.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2));
  writeFileSync(join(OUT, `${name}.wav`), data);
  console.log(name, data.length);
}

// Coins knocking in the bag.
save('rattle', [0, 45, 95, 150, 205, 250].map((ms, i) => [ms, [1180, 940, 1420, 1050, 1300, 880][i], 55, 'tri', 0.28]));
save('land', [[0, 640, 200, 'tri', 0.55], [0, 1280, 120, 'sine', 0.25]]);
// One rising note for each number checked in a claim, and a low one for a number still in the bag.
[0, 1, 2, 3, 4].forEach((i) => save(`hit${i}`, [[0, [392, 440, 494, 587, 659][i], 190, 'tri', 0.55]]));
save('miss', [[0, 196, 260, 'sine', 0.7]]);
save('tap', [[0, 300, 80, 'tri', 0.5]]);
// Dhol: a low boom and a dry high tap, in a bhangra-like pattern.
const boom = (ms) => [[ms, 78, 260, 'sine', 0.95], [ms, 150, 60, 'tri', 0.4]], tak = (ms) => [[ms, 420, 70, 'tri', 0.5], [ms, 910, 30, 'square', 0.12]];
save('dhol', [...boom(0), ...tak(200), ...boom(400), ...tak(520), ...tak(640), ...boom(900), ...tak(1100), ...boom(1200), ...boom(1500)]);
