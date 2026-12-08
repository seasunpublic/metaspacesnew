/**
 * A 2BHK apartment rendered as an architect's white scale model (maquette) with
 * Three.js. No downloaded 3D assets — the plan below is built from simple boxes,
 * so it loads fast and reads like a design studio's model.
 *
 * The scene is driven by a single progress value (0 → 1) that the page maps from
 * scroll position:
 *   0.00–0.25  top-down floor plan                (Consultation / space planning)
 *   0.25–0.50  camera tilts, walls rise           (Design & Quote)
 *   0.50–0.78  furniture builds, modular units    (Production)
 *   0.78–1.00  camera orbits, warm light          (Installation & handover)
 *
 * Units are metres. The plan is 12 m × 9 m.
 */
import * as THREE from 'three';

const PALETTE = {
  wall: 0xf4f1eb,
  floor: 0xe9e3d8,
  furniture: 0xd8d0c3,
  soft: 0xcfc4b3,
  accent: 0x1f2f6b, // Metaspaces modular units (kitchen, wardrobes, TV unit)
  accentDark: 0x17235a,
  edge: 0x29251f,
};

const WALL_H = 2.7;
const WALL_T = 0.14;
const CENTER = new THREE.Vector3(6, 0, 4.5);

type Seg = [x1: number, z1: number, x2: number, z2: number];

/** Wall runs; gaps in the runs are doors and windows. */
const WALLS: Seg[] = [
  // exterior (window openings on the front façade)
  [0, 0, 1.6, 0], [3.9, 0, 7.6, 0], [10.4, 0, 12, 0],
  [12, 0, 12, 9], [0, 9, 4.2, 9], [6.2, 9, 12, 9], [0, 0, 0, 9],
  // interior partitions
  [0, 5, 4.4, 5], [5.4, 5, 6, 5],
  [6, 5, 6, 9],
  [7, 0, 7, 1.6],
  [7, 4, 7.5, 4], [8.6, 4, 12, 4],
];

/** Low sills under the window openings. */
const SILLS: Seg[] = [[1.6, 0, 3.9, 0], [7.6, 0, 10.4, 0], [4.2, 9, 6.2, 9]];

interface Block { x: number; z: number; w: number; d: number; h: number; color: number; accent?: boolean; delay: number }

/** Furniture as [x, z] corner + width (x) × depth (z) × height. */
const FURNITURE: Block[] = [
  // Living
  { x: 0.4, z: 0.6, w: 3, d: 0.9, h: 0.75, color: PALETTE.soft, delay: 0.0 },
  { x: 0.4, z: 1.5, w: 0.9, d: 1.7, h: 0.75, color: PALETTE.soft, delay: 0.04 },
  { x: 1.7, z: 1.9, w: 1.3, d: 0.75, h: 0.38, color: PALETTE.furniture, delay: 0.08 },
  { x: 1.3, z: 1.6, w: 2.8, d: 2.2, h: 0.02, color: PALETTE.soft, delay: 0.02 },
  { x: 0.6, z: 4.45, w: 3.4, d: 0.42, h: 0.55, color: PALETTE.accent, accent: true, delay: 0.5 },
  // Dining
  { x: 4.4, z: 2.0, w: 1.7, d: 0.95, h: 0.75, color: PALETTE.furniture, delay: 0.12 },
  { x: 4.6, z: 1.45, w: 0.45, d: 0.45, h: 0.45, color: PALETTE.soft, delay: 0.16 },
  { x: 5.45, z: 1.45, w: 0.45, d: 0.45, h: 0.45, color: PALETTE.soft, delay: 0.18 },
  { x: 4.6, z: 3.1, w: 0.45, d: 0.45, h: 0.45, color: PALETTE.soft, delay: 0.2 },
  { x: 5.45, z: 3.1, w: 0.45, d: 0.45, h: 0.45, color: PALETTE.soft, delay: 0.22 },
  // Kitchen (L-shaped modular + tall unit)
  { x: 7.15, z: 0.14, w: 4.7, d: 0.62, h: 0.9, color: PALETTE.accent, accent: true, delay: 0.42 },
  { x: 11.24, z: 0.76, w: 0.62, d: 2.4, h: 0.9, color: PALETTE.accent, accent: true, delay: 0.46 },
  { x: 11.24, z: 3.16, w: 0.62, d: 0.7, h: 2.2, color: PALETTE.accentDark, accent: true, delay: 0.54 },
  { x: 8.4, z: 1.9, w: 1.8, d: 0.9, h: 0.9, color: PALETTE.furniture, delay: 0.3 },
  // Master bedroom
  { x: 1.6, z: 6.6, w: 2.0, d: 2.2, h: 0.5, color: PALETTE.furniture, delay: 0.24 },
  { x: 1.6, z: 8.65, w: 2.0, d: 0.2, h: 1.1, color: PALETTE.soft, delay: 0.28 },
  { x: 1.05, z: 8.25, w: 0.45, d: 0.45, h: 0.5, color: PALETTE.soft, delay: 0.3 },
  { x: 3.7, z: 8.25, w: 0.45, d: 0.45, h: 0.5, color: PALETTE.soft, delay: 0.32 },
  { x: 0.14, z: 5.3, w: 0.62, d: 2.6, h: 2.2, color: PALETTE.accent, accent: true, delay: 0.58 },
  // Second bedroom
  { x: 8.6, z: 6.4, w: 1.8, d: 2.0, h: 0.5, color: PALETTE.furniture, delay: 0.34 },
  { x: 8.6, z: 8.65, w: 1.8, d: 0.2, h: 1.0, color: PALETTE.soft, delay: 0.38 },
  { x: 11.24, z: 4.3, w: 0.62, d: 2.4, h: 2.2, color: PALETTE.accent, accent: true, delay: 0.62 },
  { x: 6.3, z: 8.1, w: 1.5, d: 0.6, h: 0.75, color: PALETTE.furniture, delay: 0.4 },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

function boxWithEdges(w: number, h: number, d: number, color: number, edgeOpacity = 0.18) {
  const geo = new THREE.BoxGeometry(w, h, d);
  geo.translate(0, h / 2, 0); // grow from the floor
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo, 30),
    new THREE.LineBasicMaterial({ color: PALETTE.edge, transparent: true, opacity: edgeOpacity }),
  );
  mesh.add(edges);
  return mesh;
}

export interface ApartmentScene {
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  resize: () => void;
  start: () => void;
  stop: () => void;
  dispose: () => void;
}

export function createApartmentScene(container: HTMLElement, opts: { reducedMotion: boolean }): ApartmentScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

  // Lighting: soft sky fill + a warm low sun that casts the model's shadows.
  const hemi = new THREE.HemisphereLight(0xffffff, 0xe6d9c6, 1.15);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1e0, 2.2);
  sun.position.set(-6, 14, -4);
  sun.target.position.copy(CENTER);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -11;
  sun.shadow.camera.right = 11;
  sun.shadow.camera.top = 11;
  sun.shadow.camera.bottom = -11;
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);
  const warm = new THREE.PointLight(0xffb56b, 0, 14, 1.6);
  warm.position.set(6, 2.2, 4.5);
  scene.add(warm);

  // Ground shadow catcher + floor slab.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.copy(CENTER).setY(-0.16);
  ground.receiveShadow = true;
  scene.add(ground);

  const model = new THREE.Group();
  scene.add(model);
  const slab = boxWithEdges(12.3, 0.16, 9.3, PALETTE.floor, 0.25);
  slab.position.set(6, -0.16, 4.5);
  model.add(slab);

  // Walls
  const walls: THREE.Mesh[] = [];
  for (const [x1, z1, x2, z2] of WALLS) {
    const horiz = z1 === z2;
    const len = horiz ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const m = boxWithEdges(horiz ? len + WALL_T : WALL_T, WALL_H, horiz ? WALL_T : len + WALL_T, PALETTE.wall, 0.28);
    m.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    walls.push(m);
    model.add(m);
  }
  for (const [x1, z1, x2, z2] of SILLS) {
    const horiz = z1 === z2;
    const len = horiz ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const m = boxWithEdges(horiz ? len : WALL_T, 0.9, horiz ? WALL_T : len, PALETTE.wall, 0.28);
    m.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    walls.push(m);
    model.add(m);
  }

  // Furniture
  const pieces = FURNITURE.map((b) => {
    const m = boxWithEdges(b.w, b.h, b.d, b.color, b.accent ? 0.3 : 0.16);
    m.position.set(b.x + b.w / 2, 0, b.z + b.d / 2);
    model.add(m);
    return { mesh: m, block: b };
  });

  // State
  let progress = opts.reducedMotion ? 1 : 0;
  let shown = progress;
  const pointer = new THREE.Vector2(0, 0);
  const smoothPointer = new THREE.Vector2(0, 0);
  let running = false;
  let raf = 0;
  let fit = 1;
  const clock = new THREE.Clock();

  function apply(p: number, t: number) {
    // Walls rise between 0.22 and 0.5.
    const wallT = easeOut(range(p, 0.22, 0.5));
    for (const w of walls) w.scale.y = Math.max(0.015, wallT);

    // Furniture builds between 0.48 and 0.8, each piece on its own delay; accents last.
    for (const { mesh, block } of pieces) {
      const start = 0.48 + block.delay * 0.42;
      const s = easeOut(range(p, start, start + 0.12));
      mesh.scale.y = Math.max(0.001, s);
      mesh.visible = s > 0.002;
    }

    // Camera: top-down plan → three-quarter view → slow orbit.
    const tilt = easeInOut(range(p, 0.18, 0.55));
    const orbit = easeInOut(range(p, 0.72, 1));
    const polar = THREE.MathUtils.lerp(0.02, 0.98, tilt) + smoothPointer.y * 0.06;
    const azimuth = THREE.MathUtils.lerp(0, -0.55, tilt) + THREE.MathUtils.lerp(0, -0.75, orbit) + smoothPointer.x * 0.12 + (opts.reducedMotion ? 0 : Math.sin(t * 0.15) * 0.02);
    const radius = (THREE.MathUtils.lerp(24, 25, tilt) - orbit * 1.5) * fit;
    camera.position.set(
      CENTER.x + radius * Math.sin(polar) * Math.sin(azimuth),
      CENTER.y + radius * Math.cos(polar),
      CENTER.z + radius * Math.sin(polar) * Math.cos(azimuth) * -1,
    );
    camera.lookAt(CENTER.x, 0.6 * tilt, CENTER.z);

    // Evening warmth for the handover.
    warm.intensity = orbit * 22;
    hemi.intensity = 1.15 - orbit * 0.2;
  }

  function frame() {
    if (!running) return;
    const t = clock.getElapsedTime();
    shown += (progress - shown) * 0.08;
    smoothPointer.lerp(pointer, 0.05);
    apply(shown, t);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    // Keep the whole 12 m plan in frame: pull the camera back on narrow canvases.
    camera.fov = 32;
    fit = Math.max(1, 1.45 / Math.min(1.45, w / h));
    camera.updateProjectionMatrix();
    apply(shown, 0);
    renderer.render(scene, camera);
  }

  resize();

  return {
    setProgress: (p) => {
      progress = opts.reducedMotion ? 1 : clamp01(p);
    },
    setPointer: (x, y) => pointer.set(opts.reducedMotion ? 0 : x, opts.reducedMotion ? 0 : y),
    resize,
    start: () => {
      if (running) return;
      running = true;
      clock.start();
      raf = requestAnimationFrame(frame);
    },
    stop: () => {
      running = false;
      cancelAnimationFrame(raf);
    },
    dispose: () => {
      running = false;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
