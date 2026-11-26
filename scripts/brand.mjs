// favicon.svg + apple-touch-icon.png from the wave mark
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
import { WAVE_PATH } from '../src/brand/wave.js';
const tile = (bg = '#0d0d0d', fg = '#f4f2ec', r = 34) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 156 156"><defs><clipPath id="c"><rect width="156" height="156" rx="${r}"/></clipPath></defs><g clip-path="url(#c)"><rect width="156" height="156" fill="${bg}"/><path fill="${fg}" d="${WAVE_PATH}"/></g></svg>`;
writeFileSync('public/favicon.svg', tile());
writeFileSync('public/mark.svg', tile());
await sharp(Buffer.from(tile('#0d0d0d', '#f4f2ec', 0)), { density: 600 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
console.log('brand assets ok');
