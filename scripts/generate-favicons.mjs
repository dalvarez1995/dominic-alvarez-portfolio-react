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

// Social card (Open Graph / X), 1200×630: the "da." mark, name and role on the site's dark surface.
const mark = svg
  .replace(/^﻿/, '')
  .replace(/<svg[^>]*>/, '')
  .replace(/<title>[^<]*<\/title>/, '')
  .replace('</svg>', '');
const tags = ['.NET', 'NestJS', 'React', 'TypeScript', 'ISO 8583', 'Azure'];
let tx = 80;
const tagEls = tags
  .map((t) => {
    const w = 26 + t.length * 12.4;
    const el = `<rect x="${tx}" y="470" width="${w}" height="44" rx="8" fill="#111113" stroke="#27272a"/><text x="${tx + w / 2}" y="499" text-anchor="middle" font-family="Cascadia Mono, Consolas, monospace" font-size="20" fill="#a1a1aa">${t}</text>`;
    tx += w + 12;
    return el;
  })
  .join('');
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="0.85" cy="0.1" r="0.55"><stop offset="0" stop-color="#22d3ee" stop-opacity="0.18"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#ffffff" fill-opacity="0.07"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="#09090b"/>
  <rect width="1200" height="630" fill="url(#dots)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <svg x="80" y="72" width="64" height="64" viewBox="0 0 64 64">${mark}</svg>
  <text x="164" y="113" font-family="Cascadia Mono, Consolas, monospace" font-size="22" fill="#a1a1aa">dominic-alvarez.dev</text>
  <text x="76" y="352" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="76" font-weight="700" letter-spacing="-3" fill="#fafafa">Dominic Alvarez</text>
  <text x="80" y="414" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="34" font-weight="500" letter-spacing="-0.6" fill="#d4d4d8">Software Technical Lead in payments <tspan fill="#22d3ee">·</tspan> Founder of Syncita</text>
  ${tagEls}
</svg>`;
await mkdir(path.join(root, 'public', 'og'), { recursive: true });
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(path.join(root, 'public', 'og', 'dominic-alvarez-og.png'));
console.log('Social card generated in public/og/');
