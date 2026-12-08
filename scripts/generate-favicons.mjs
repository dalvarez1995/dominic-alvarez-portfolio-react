// Generates every favicon / app-icon size from public/favicon.svg.
// Usage: node scripts/generate-favicons.mjs
import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'public', 'favicon.svg');
const out = path.join(root, 'public', 'favicon');
await mkdir(out, { recursive: true });

const svg = await readFile(src, 'utf8');

// Full-bleed variant (square background, glyphs scaled into the maskable safe zone)
// for iOS home screen and Android adaptive icons, which apply their own mask.
const fullBleed = (scale) =>
  svg
    .replace(/<rect[^>]*rx="14"[^>]*\/>/, '<rect width="64" height="64" fill="#0B1220"/>')
    .replace(/(<path[\s\S]*<\/svg>)/, (m) => {
      const t = (64 - 64 * scale) / 2;
      const body = m.replace('</svg>', '');
      return `<g transform="translate(${t} ${t}) scale(${scale})">${body}</g></svg>`;
    });

const render = (input, size) =>
  sharp(Buffer.from(input), { density: Math.ceil((72 * size) / 64) * 4 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

const files = {
  'favicon-96x96.png': [svg, 96],
  'apple-touch-icon.png': [fullBleed(0.8), 180],
  'web-app-manifest-192x192.png': [fullBleed(0.72), 192],
  'web-app-manifest-512x512.png': [fullBleed(0.72), 512],
};
for (const [name, [input, size]] of Object.entries(files)) {
  await writeFile(path.join(out, name), await render(input, size));
}

// favicon.ico with 16, 32 and 48 px PNG entries.
const icoSizes = [16, 32, 48];
const pngs = await Promise.all(icoSizes.map((s) => render(svg, s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const entries = pngs.map((png, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(icoSizes[i], 0);
  e.writeUInt8(icoSizes[i], 1);
  e.writeUInt8(0, 2);
  e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(png.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += png.length;
  return e;
});
await writeFile(path.join(out, 'favicon.ico'), Buffer.concat([header, ...entries, ...pngs]));

console.log('Favicons generated in public/favicon/');
