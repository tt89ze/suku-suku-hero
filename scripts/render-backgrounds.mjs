// Renders the background SVGs into high-resolution WebP paintings with paper grain and soft light.
// The SVG files stay as the editable originals. Needs Microsoft Edge (or CHROME_PATH) and ffmpeg.
// Run: node scripts/render-backgrounds.mjs
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = process.env.CHROME_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const width = 2400;
const backgrounds = [
  'garden', 'studio', 'morning/bedroom', 'morning/kitchen-doorway', 'morning/dining-room',
  'classroom/classroom', 'pe/playground', 'rewards/bedroom',
];
const work = mkdtempSync(join(tmpdir(), 'paint-'));

for (const name of backgrounds) {
  const source = resolve('src/art', `${name}.svg`);
  const [, , boxWidth, boxHeight] = readFileSync(source, 'utf8').match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const height = Math.round(width * boxHeight / boxWidth);
  const page = join(work, 'page.html');
  const shot = join(work, 'shot.png');
  writeFileSync(page, `<!doctype html><body style="margin:0;overflow:hidden">
<div style="position:relative;width:${width}px;height:${height}px;isolation:isolate">
  <img src="${pathToFileURL(source)}" style="display:block;width:100%;height:100%">
  <div style="position:absolute;inset:0;mix-blend-mode:soft-light;background:radial-gradient(60% 70% at 24% 12%,#fff3c4,transparent 70%),linear-gradient(200deg,transparent 45%,#2b3a67aa)"></div>
  <div style="position:absolute;inset:0;background:radial-gradient(120% 100% at 50% 42%,transparent 62%,#3a241433)"></div>
  <svg width="${width}" height="${height}" style="position:absolute;inset:0;mix-blend-mode:soft-light;opacity:.55">
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="7"/><feColorMatrix type="saturate" values="0"/></filter>
    <rect width="100%" height="100%" filter="url(#grain)"/>
  </svg>
</div>`);
  // The headless window is a little shorter than asked for, so shoot extra and crop.
  execFileSync(browser, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${width},${height + 200}`, `--screenshot=${shot}`, String(pathToFileURL(page))], { stdio: 'ignore' });
  const output = resolve('src/art', `${name}.webp`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', shot, '-vf', `crop=${width}:${height}:0:0`,
    '-c:v', 'libwebp', '-quality', '80', output]);
  console.log(name, `${width}x${height}`, Math.round(statSync(output).size / 1024) + ' KB');
}
rmSync(work, { recursive: true, force: true });
