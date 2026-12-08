/**
 * Image pipeline — converts the original photography in /assets-src into
 * responsive WebP renditions under /public/images and writes a manifest
 * (src/data/images.generated.json) with intrinsic sizes, available widths
 * and a dominant colour used as a placeholder (prevents CLS + blank flashes).
 *
 * Run: npm run images   (only needed when source photos change)
 */
import sharp from 'sharp';
import { mkdir, writeFile, copyFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'assets-src');
const OUT = path.join(ROOT, 'public', 'images');
const MANIFEST = path.join(ROOT, 'src', 'data', 'images.generated.json');
const WIDTHS = [480, 768, 1080, 1440, 1920];

/** Source file -> public image key. Byte-identical duplicates on the old site are omitted. */
const IMAGES = {
  'banner1.jpg': 'hero-kitchen',
  'banner2.jpg': 'hero-living',
  'banner3.jpg': 'hero-bedroom-mural',
  'banner4.jpg': 'hero-bedroom-walnut',
  'kitchen.jpg': 'kitchen-blush-island',
  'kitchen-2.jpg': 'kitchen-sage-lshape',
  'kitchen-big.jpg': 'kitchen-plum-island',
  'wardrobe.jpg': 'wardrobe-sliding-chevron',
  'wardrobe-big.jpg': 'wardrobe-glass-display',
  'living.jpg': 'living-tv-wall',
  'living-big.jpg': 'living-feature-wall',
  'bedroom.jpg': 'bedroom-quilted',
  'bedroom-big.jpg': 'bedroom-chandelier',
  'home.jpg': 'home-living-dining',
  'ceiling.jpg': 'ceiling-chandelier-living',
  'pooja-2.jpg': 'units-arch-breakfast',
  'before.jpg': 'before-room',
  'after.jpg': 'after-room',
  'studio.jpg': 'studio-storefront',
  'project-01.jpg': 'project-01',
  'project-02.jpg': 'project-02',
  'project-03.jpg': 'project-03',
  'project-04.jpg': 'project-04',
  'project-05.jpg': 'project-05',
  'project-06.jpg': 'project-06',
  'project-07.jpg': 'project-07',
  'project-08.jpg': 'project-08',
  'project-09.jpg': 'project-09',
  'ba-1.jpg': 'ba-kitchen',
  'ba-2.jpg': 'ba-bedroom',
  'ba-3.jpg': 'ba-living',
};

/** Combined side-by-side before/after shots are split into halves for the comparison slider. */
const SPLIT = new Set(['ba-1.jpg', 'ba-2.jpg', 'ba-3.jpg']);

const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');

async function renditions(input, key, manifest) {
  const meta = await sharp(input).metadata();
  const { dominant } = await sharp(input).stats();
  const widths = WIDTHS.filter((w) => w < meta.width);
  widths.push(Math.min(meta.width, 2400));
  for (const w of widths) {
    await sharp(input).resize({ width: w }).webp({ quality: w > 1200 ? 72 : 76, effort: 5 }).toFile(path.join(OUT, `${key}-${w}.webp`));
  }
  manifest[key] = { width: meta.width, height: meta.height, widths, color: hex(dominant) };
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const manifest = {};
  for (const [file, key] of Object.entries(IMAGES)) {
    const src = path.join(SRC, file);
    if (!existsSync(src)) throw new Error(`Missing source image ${file}`);
    if (SPLIT.has(file)) {
      const { width, height } = await sharp(src).metadata();
      const half = Math.floor(width / 2);
      const before = await sharp(src).extract({ left: 0, top: 0, width: half, height }).toBuffer();
      const after = await sharp(src).extract({ left: width - half, top: 0, width: half, height }).toBuffer();
      await renditions(before, `${key}-before`, manifest);
      await renditions(after, `${key}-after`, manifest);
    }
    await renditions(src, key, manifest);
    process.stdout.write('.');
  }

  // Social share image (JPEG for maximum crawler compatibility).
  await sharp(path.join(SRC, 'banner2.jpg')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT, 'og-default.jpg'));

  // Logo: dark-ink original for light surfaces, and a light-ink variant for dark surfaces.
  const logo = sharp(path.join(SRC, 'logo.png')).trim();
  await logo.clone().resize({ width: 480 }).webp({ quality: 90 }).toFile(path.join(OUT, 'logo.webp'));
  await logo.clone().resize({ width: 960 }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'logo.png')); // email / schema; the site itself uses public/images/logo.svg
  const { data, info } = await sharp(path.join(SRC, 'logo.png')).trim().resize({ width: 480 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (r < 90 && g < 90 && b < 90) { data[i] = 0xf7; data[i + 1] = 0xf5; data[i + 2] = 0xf0; }
  }
  await sharp(data, { raw: info }).webp({ quality: 90 }).toFile(path.join(OUT, 'logo-light.webp'));
  const logoMeta = await sharp(path.join(OUT, 'logo.png')).metadata();
  manifest.__logo = { width: logoMeta.width, height: logoMeta.height, widths: [logoMeta.width], color: '#f7f5f0' };

  // Favicon + touch icon.
  await copyFile(path.join(SRC, 'favicon.ico'), path.join(ROOT, 'public', 'favicon.ico'));

  // Testimonial videos (kept as MP4; served with preload="none").
  await mkdir(path.join(ROOT, 'public', 'videos'), { recursive: true });
  for (const f of await readdir(SRC)) if (f.endsWith('.mp4')) await copyFile(path.join(SRC, f), path.join(ROOT, 'public', 'videos', f));

  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2));
  console.log(`\nWrote ${Object.keys(manifest).length} image entries.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
