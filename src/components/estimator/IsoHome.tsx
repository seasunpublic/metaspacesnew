/**
 * Isometric line illustration of an apartment (cut-away, two bedrooms, kitchen, living),
 * drawn from simple boxes so it stays tiny and crisp. Brand accents mark furniture;
 * `highlight` tints the rooms relevant to the current step.
 */
type Box = { x: number; y: number; w: number; d: number; h: number; fill?: string; top?: string; z?: number };

const S = 17; // px per grid unit
const C = 0.866;
const pt = (x: number, y: number, z: number) => `${((x - y) * C * S).toFixed(1)},${((x + y) * 0.5 * S - z * S).toFixed(1)}`;

const INK = 'var(--c-ink)';
const WALL = '#ffffff';
const ACC = 'var(--c-accent)';
const SOFT = 'var(--c-accent-soft)';
const SAND = 'var(--c-sand)';

function box({ x, y, w, d, h, fill = WALL, top, z = 0 }: Box, key: string) {
  const X = x + w;
  const Y = y + d;
  const Z = z + h;
  return (
    <g key={key} stroke={INK} strokeWidth={0.8} strokeLinejoin="round">
      {/* left face (y = Y) */}
      <polygon points={[pt(x, Y, z), pt(X, Y, z), pt(X, Y, Z), pt(x, Y, Z)].join(' ')} fill={fill} />
      {/* right face (x = X) */}
      <polygon points={[pt(X, y, z), pt(X, Y, z), pt(X, Y, Z), pt(X, y, Z)].join(' ')} fill={fill} style={{ filter: 'brightness(0.94)' }} />
      {/* top */}
      <polygon points={[pt(x, y, Z), pt(X, y, Z), pt(X, Y, Z), pt(x, Y, Z)].join(' ')} fill={top ?? fill} />
    </g>
  );
}

export type IsoRoom = 'kitchen' | 'living' | 'bedrooms';

export function IsoHome({ highlight = [], className }: { highlight?: IsoRoom[]; className?: string }) {
  const H = 2.4; // wall height
  const T = 0.15; // wall thickness
  const on = (r: IsoRoom) => highlight.includes(r);
  const floorTint = (r: IsoRoom) => (on(r) ? SOFT : '#faf8f4');

  const parts: Box[] = [
    // floors per room (thin slabs)
    { x: 0, y: 0, w: 5, d: 5, h: 0.05, fill: floorTint('bedrooms') },
    { x: 5, y: 0, w: 3.5, d: 4.5, h: 0.05, fill: floorTint('kitchen') },
    { x: 8.5, y: 0, w: 4, d: 4.5, h: 0.05, fill: floorTint('bedrooms') },
    { x: 0, y: 5, w: 5, d: 4, h: 0.05, fill: floorTint('living') },
    { x: 5, y: 4.5, w: 7.5, d: 4.5, h: 0.05, fill: floorTint('living') },
    // back walls
    { x: 0, y: 0, w: 12.5, d: T, h: H },
    { x: 0, y: 0, w: T, d: 9, h: H },
    // bedroom 1: wardrobe, bed, side table
    { x: T, y: 0.4, w: 0.7, d: 1.9, h: 2.1, fill: SAND },
    { x: 1.6, y: T, w: 2.2, d: 2.8, h: 0.45 },
    { x: 1.6, y: 1.7, w: 2.2, d: 1.25, h: 0.12, z: 0.45, fill: ACC },
    { x: 1.75, y: 0.3, w: 0.8, d: 0.55, h: 0.18, z: 0.45 },
    { x: 2.95, y: 0.3, w: 0.8, d: 0.55, h: 0.18, z: 0.45 },
    { x: 4.1, y: T, w: 0.6, d: 0.6, h: 0.6, fill: SAND },
    // partitions around bedroom 1
    { x: 5, y: T, w: T, d: 4.85, h: H },
    { x: T, y: 5, w: 2.6, d: T, h: H },
    // kitchen: L counter + tall unit + island
    { x: 5.15, y: T, w: 2.6, d: 0.7, h: 0.95, fill: SAND, top: '#ffffff' },
    { x: 7.75, y: T, w: 0.6, d: 0.7, h: 2.1, fill: SAND },
    { x: 5.15, y: 0.85, w: 0.7, d: 1.8, h: 0.95, fill: SAND, top: '#ffffff' },
    { x: 6.3, y: 2.6, w: 1.6, d: 0.8, h: 0.95, fill: ACC, top: '#ffffff' },
    // partition between kitchen and bedroom 2
    { x: 8.5, y: T, w: T, d: 2.6, h: H },
    // bedroom 2: bed, wardrobe
    { x: 9.4, y: T, w: 2.2, d: 2.6, h: 0.45 },
    { x: 9.4, y: 1.55, w: 2.2, d: 1.2, h: 0.12, z: 0.45, fill: ACC },
    { x: 11.7, y: 0.5, w: 0.7, d: 1.9, h: 2.1, fill: SAND },
    // living: TV unit on back wall, rug, sofa, coffee table, plant
    { x: T, y: 6.2, w: 0.5, d: 2.2, h: 0.5, fill: SAND },
    { x: T + 0.05, y: 6.6, w: 0.08, d: 1.4, h: 0.85, z: 0.9, fill: INK },
    { x: 1.6, y: 6.1, w: 2.6, d: 2.3, h: 0.02, fill: SOFT },
    { x: 2.3, y: 6.8, w: 1.0, d: 0.9, h: 0.35 },
    { x: 4.6, y: 5.8, w: 0.9, d: 3, h: 0.75, fill: ACC },
    { x: 3.9, y: 5.8, w: 0.7, d: 3, h: 0.42, fill: ACC },
    { x: 7.5, y: 6.2, w: 1.4, d: 1.4, h: 0.75, fill: SAND },
    { x: 11.6, y: 5.2, w: 0.5, d: 0.5, h: 0.5, fill: WALL },
    { x: 11.55, y: 5.15, w: 0.6, d: 0.6, h: 0.7, z: 0.5, fill: '#8fa58a' },
  ];

  // Parts are listed back-to-front (painter's order), room by room.
  const ordered = parts;

  return (
    <svg viewBox="-165 -55 380 260" className={className} role="img" aria-label="Illustration of a furnished apartment">
      {ordered.map((b, i) => box(b, String(i)))}
    </svg>
  );
}
