// Subsets Noto Serif SC (variable) to exactly the CJK glyphs a site uses.
// node scripts/subset-cjk.mjs [outFile] [htmlFiles...]   (defaults: the Picks company site)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const SRC = process.env.CJK_SRC || '/tmp/picks-tools/fonts/NotoSerifSC.ttf';
const PY = process.env.FT_PY || '/tmp/picks-tools/venv/bin/pyftsubset';
const [outArg, ...htmlArgs] = process.argv.slice(2);
const out = outArg ? join(root, outArg) : join(root, 'public/fonts/picks-serif-sc.woff2');
const files = htmlArgs.length ? htmlArgs : ['index.html', 'en/index.html', 'public/404.html'];
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
files.push(...walk(join(root, 'src')).filter((f) => /\.(js|css)$/.test(f)).map((f) => f.slice(root.length)));

let text = '';
for (const f of files) { try { text += readFileSync(join(root, f), 'utf8'); } catch {} }
const chars = new Set();
for (const ch of text) {
  const c = ch.codePointAt(0);
  if ((c >= 0x3000 && c <= 0x303f) || (c >= 0x4e00 && c <= 0x9fff) || (c >= 0xff00 && c <= 0xffef) || (c >= 0x2010 && c <= 0x206f)) chars.add(ch);
}
const glyphs = [...chars].join('') + '拾日计账';
execFileSync(PY, [SRC, `--text=${glyphs}`, '--flavor=woff2', '--layout-features=*', '--no-hinting', `--output-file=${out}`]);
console.log(`CJK subset ${outArg || 'picks'}: ${chars.size} glyphs → ${(statSync(out).size / 1024).toFixed(1)} KB`);
