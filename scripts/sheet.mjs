import sharp from 'sharp';
import { readdirSync } from 'node:fs';
const [dir, prefix, out, cols = '6', w = '300'] = process.argv.slice(2);
const files = readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith('.png')).sort();
const W = +w; const imgs = await Promise.all(files.map((f) => sharp(`${dir}/${f}`).resize({ width: W }).toBuffer({ resolveWithObject: true })));
const H = Math.max(...imgs.map((i) => i.info.height));
const C = +cols, R = Math.ceil(imgs.length / C), gap = 8;
await sharp({ create: { width: C * (W + gap), height: R * (H + gap), channels: 3, background: '#777' } })
  .composite(imgs.map((im, k) => ({ input: im.data, left: (k % C) * (W + gap), top: Math.floor(k / C) * (H + gap) })))
  .png().toFile(out);
console.log(files.length, 'images →', out);
