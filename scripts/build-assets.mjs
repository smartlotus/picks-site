import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;
const OUT = new URL('../public/media/', import.meta.url).pathname;
const up = (p) => join(ROOT, 'pickup-ios-website/site/assets', p);
const plan = (p) => join(ROOT, 'pickplan-ios-website/site/assets', p);
const bank = (p) => join(ROOT, 'pickbank-ios-web', p);

const jobs = [
  [up('icon.png'), 'icon-pickup.webp', { w: 256 }],
  [plan('icon.png'), 'icon-pickplan.webp', { w: 256 }],
  [bank('public/assets/icon-512.png'), 'icon-pickbank.webp', { w: 256 }],
  ...['journal', 'timeline', 'revisit', 'datavault', 'mono'].map((n) => [up(`screens/iphone-${n}.png`), `pickup-${n}.webp`, { w: 588, q: 84 }]),
  [up('screens/ipad-splitview.png'), 'pickup-ipad.webp', { w: 1366, q: 84 }],
  [up('video-poster.png'), 'poster-pickup.webp', { w: 1440, q: 78 }],
  [plan('video-poster.jpg'), 'poster-pickplan.webp', { w: 1440, q: 78 }],
  [bank('video/out/still-720.png'), 'poster-pickbank.webp', { w: 1440, q: 78 }],
  [bank('video/out/still-390.png'), 'still-pickbank-ledger.webp', { w: 1440, q: 78 }],
  [bank('public/assets/pets/rooms/cat_night.jpg'), 'room-cat-night.webp', { w: 540, q: 80 }],
  [bank('public/assets/pets/rooms/cat_day.jpg'), 'room-cat-day.webp', { w: 540, q: 80 }],
  ...[0, 1, 2, 3, 4, 5].map((i) => [bank(`public/assets/pets/frames/pet_stage_young_cat_ball_play_0${i}.png`), `cat-play-${i}.webp`, { lossless: true }]),
  ...['cat', 'dog', 'lamb', 'fish', 'calf', 'horse', 'panda', 'rabbit'].map((n) => [bank(`public/assets/pets/portraits/${n}_base.png`), `pet-${n}.webp`, { lossless: true }]),
];

await mkdir(OUT, { recursive: true });
for (const [src, name, o] of jobs) {
  let img = sharp(src);
  if (o.w) img = img.resize({ width: o.w, withoutEnlargement: true });
  await img.webp(o.lossless ? { lossless: true } : { quality: o.q ?? 86, effort: 6 }).toFile(join(OUT, name));
  const meta = await sharp(join(OUT, name)).metadata();
  console.log(name.padEnd(30), `${meta.width}x${meta.height}`, (meta.size / 1024).toFixed(1) + 'KB');
}
