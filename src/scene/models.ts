import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import glyphs from './letters.json';

type Vec3 = [number, number, number];

const materials = new Map<string, THREE.MeshLambertMaterial>();

/** Shared flat-shaded paint, one material per colour. */
export const paint = (color: string): THREE.MeshLambertMaterial => {
  let material = materials.get(color);
  if (!material) {
    material = new THREE.MeshLambertMaterial({ color, flatShading: true });
    materials.set(color, material);
  }
  return material;
};

export const glow = (color: string) => new THREE.MeshBasicMaterial({ color });

export const mesh = (
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: Vec3 = [0, 0, 0],
  rotation: Vec3 = [0, 0, 0]
) => {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...position);
  m.rotation.set(...rotation);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};

export const box = (size: Vec3, color: string, position?: Vec3, rotation?: Vec3) =>
  mesh(new THREE.BoxGeometry(...size), paint(color), position, rotation);

const soft = (size: Vec3, radius: number, color: string, position?: Vec3, rotation?: Vec3) =>
  mesh(new RoundedBoxGeometry(...size, 2, radius), paint(color), position, rotation);

const rod = (from: THREE.Vector3, to: THREE.Vector3, radius: number, color: string) => {
  const m = mesh(new THREE.CylinderGeometry(radius, radius, from.distanceTo(to), 5), paint(color));
  m.position.copy(from).lerp(to, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return m;
};

export const group = (...children: THREE.Object3D[]) => {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
};

/* ---------- Livestock ---------- */

/** A Holstein, feet at y = 0, facing +x. */
export const cow = (): THREE.Group => {
  const white = '#fbf7ee';
  const black = '#23211f';
  const pink = '#eba49a';
  const patch = (position: Vec3, scale: Vec3) => {
    const m = mesh(new THREE.IcosahedronGeometry(0.5, 1), paint(black), position);
    m.scale.set(...scale);
    return m;
  };
  const leg = (x: number, z: number) =>
    group(
      box([0.24, 0.7, 0.24], white, [x, 0.42, z]),
      box([0.27, 0.16, 0.27], black, [x, 0.08, z])
    );
  const head = group(
    soft([0.62, 0.56, 0.56], 0.14, white),
    soft([0.3, 0.36, 0.5], 0.1, pink, [0.36, -0.08, 0]),
    patch([-0.05, 0.08, 0.26], [0.5, 0.55, 0.14]),
    box([0.08, 0.1, 0.08], black, [0.2, 0.12, 0.27]),
    box([0.08, 0.1, 0.08], black, [0.2, 0.12, -0.27]),
    box([0.12, 0.14, 0.34], black, [-0.14, 0.16, 0.42], [0.35, 0, 0]),
    box([0.12, 0.14, 0.34], white, [-0.14, 0.16, -0.42], [-0.35, 0, 0]),
    box([0.08, 0.24, 0.08], '#d8c59a', [-0.08, 0.36, 0.16], [0.25, 0, 0]),
    box([0.08, 0.24, 0.08], '#d8c59a', [-0.08, 0.36, -0.16], [-0.25, 0, 0])
  );
  head.position.set(1.15, 1.52, 0);
  return group(
    soft([1.95, 1, 0.98], 0.24, white, [0, 1.2, 0]),
    patch([-0.42, 1.36, 0.34], [0.95, 0.8, 0.42]),
    patch([0.42, 1.12, 0.38], [0.6, 0.62, 0.34]),
    patch([0.12, 1.4, -0.34], [1.15, 0.72, 0.42]),
    patch([-0.72, 1.08, -0.38], [0.5, 0.6, 0.32]),
    soft([0.44, 0.24, 0.42], 0.1, pink, [-0.42, 0.68, 0]),
    leg(0.72, 0.3),
    leg(0.72, -0.3),
    leg(-0.72, 0.3),
    leg(-0.72, -0.3),
    box([0.08, 0.78, 0.08], white, [-1.03, 1.16, 0], [0, 0, -0.2]),
    box([0.16, 0.2, 0.16], black, [-1.1, 0.74, 0]),
    head
  );
};

export const parachute = (): THREE.Group => {
  const canopy = new THREE.Group();
  const colors = ['#c4382a', '#fff7ea'];
  for (let i = 0; i < 8; i++) {
    const panel = new THREE.Mesh(
      new THREE.SphereGeometry(1.7, 3, 5, (i / 8) * Math.PI * 2, Math.PI / 4, 0, Math.PI / 2.4),
      new THREE.MeshLambertMaterial({ color: colors[i % 2], side: THREE.DoubleSide, flatShading: true })
    );
    canopy.add(panel);
    const a = (i / 8) * Math.PI * 2;
    canopy.add(
      rod(new THREE.Vector3(Math.cos(a) * 1.62, 0.45, Math.sin(a) * 1.62), new THREE.Vector3(0, -2, 0), 0.015, '#e9e4d6')
    );
  }
  canopy.position.y = 3.6;
  return canopy;
};

/** A golden retriever, sitting, facing -x. `tail` is exposed so it can wag. */
export const dog = () => {
  const gold = '#d99a45';
  const cream = '#f0c98a';
  const dark = '#2a211c';
  const tail = group(soft([0.9, 0.24, 0.24], 0.1, cream, [0.42, 0, 0], [0, 0, 0.35]));
  tail.position.set(0.72, 0.36, 0);
  const root = group(
    soft([0.95, 1.5, 0.8], 0.26, gold, [0.2, 0.95, 0], [0, 0, 0.42]),
    soft([0.5, 0.95, 0.62], 0.2, cream, [-0.26, 1.15, 0], [0, 0, 0.2]),
    soft([0.95, 0.5, 1.05], 0.2, gold, [0.3, 0.28, 0]),
    box([0.22, 1, 0.22], gold, [-0.42, 0.5, 0.24]),
    box([0.22, 1, 0.22], gold, [-0.42, 0.5, -0.24]),
    soft([0.5, 0.8, 0.55], 0.18, gold, [-0.2, 1.65, 0], [0, 0, 0.3]),
    soft([0.75, 0.66, 0.68], 0.2, gold, [-0.34, 2, 0]),
    soft([0.48, 0.32, 0.4], 0.12, cream, [-0.78, 1.9, 0]),
    box([0.12, 0.13, 0.17], dark, [-1.02, 1.99, 0]),
    box([0.06, 0.12, 0.1], dark, [-0.72, 2.12, 0.2]),
    box([0.06, 0.12, 0.1], dark, [-0.72, 2.12, -0.2]),
    soft([0.36, 0.58, 0.14], 0.06, '#b87830', [-0.2, 1.92, 0.4], [0.16, 0, 0]),
    soft([0.36, 0.58, 0.14], 0.06, '#b87830', [-0.2, 1.92, -0.4], [-0.16, 0, 0]),
    box([0.28, 0.06, 0.2], '#e0685f', [-0.86, 1.71, 0]),
    tail
  );
  return { root, tail };
};

/* ---------- The visitor ---------- */

export const ufo = () => {
  const hull = new THREE.MeshPhongMaterial({
    color: '#b9cdd1',
    specular: '#ffffff',
    shininess: 70,
    flatShading: true,
    side: THREE.DoubleSide
  });
  const profile = [
    [0, -0.55],
    [0.9, -0.55],
    [1.25, -0.4],
    [2.5, -0.08],
    [2.72, 0.05],
    [2.5, 0.2],
    [1.35, 0.55],
    [1.05, 0.62]
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = mesh(new THREE.LatheGeometry(profile, 28), hull);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.06, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhongMaterial({
      color: '#bff3ea',
      specular: '#ffffff',
      shininess: 120,
      transparent: true,
      opacity: 0.38,
      depthWrite: false
    })
  );
  dome.position.y = 0.6;

  const skin = '#8fd16a';
  const eye = (z: number) => {
    const m = mesh(new THREE.SphereGeometry(0.13, 8, 8), paint('#10201b'), [0.3, 0.1, z]);
    m.scale.set(0.6, 1.25, 0.9);
    return m;
  };
  const skull = mesh(new THREE.SphereGeometry(0.42, 12, 10), paint(skin));
  skull.scale.set(0.92, 1.1, 1);
  const pilot = group(skull, eye(0.18), eye(-0.18), mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.4, 8), paint(skin), [0, -0.5, 0]));
  pilot.position.y = 1.02;
  pilot.rotation.y = -Math.PI / 2; // face the camera

  const bulbs: THREE.MeshBasicMaterial[] = [];
  const ship = group(body, dome, pilot);
  for (let i = 0; i < 14; i++) {
    const material = glow('#ffffff');
    bulbs.push(material);
    const a = (i / 14) * Math.PI * 2;
    ship.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), material).translateX(Math.cos(a) * 2.1).translateZ(Math.sin(a) * 2.1).translateY(0.36));
  }
  const hatch = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), glow('#fdffd2'));
  hatch.rotation.x = Math.PI / 2;
  hatch.position.y = -0.57;
  ship.add(hatch);
  return { ship, pilot, bulbs, hatch };
};

/* ---------- Farm ---------- */

export const barn = (): THREE.Group => {
  const red = '#b5301f';
  const trim = '#fff3e2';
  const roof = '#4a4f52';
  const shape = new THREE.Shape(
    [
      [-3.4, 0],
      [3.4, 0],
      [3.4, 3.4],
      [2.3, 5.2],
      [0, 6.3],
      [-2.3, 5.2],
      [-3.4, 3.4]
    ].map(([x, y]) => new THREE.Vector2(x, y))
  );
  const length = 8;
  const slab = (x1: number, y1: number, x2: number, y2: number) => {
    const width = Math.hypot(x2 - x1, y2 - y1) + 0.3;
    return box([width, 0.22, length + 0.8], roof, [(x1 + x2) / 2, (y1 + y2) / 2 + 0.1, -length / 2], [0, 0, Math.atan2(y2 - y1, x2 - x1)]);
  };
  const window = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), glow('#ffd98a'));
  window.position.set(0, 4.5, 0.06);
  return group(
    mesh(new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false }), paint(red), [0, 0, -length]),
    slab(-3.6, 3.2, -2.3, 5.2),
    slab(-2.3, 5.2, 0, 6.3),
    slab(0, 6.3, 2.3, 5.2),
    slab(2.3, 5.2, 3.6, 3.2),
    box([2.9, 0.18, 0.12], trim, [0, 2.95, 0.06]),
    box([0.18, 2.9, 0.12], trim, [-1.4, 1.5, 0.06]),
    box([0.18, 2.9, 0.12], trim, [1.4, 1.5, 0.06]),
    box([0.14, 2.9, 0.12], trim, [0, 1.5, 0.06]),
    box([0.13, 3.05, 0.1], trim, [-0.7, 1.5, 0.06], [0, 0, 0.42]),
    box([0.13, 3.05, 0.1], trim, [0.7, 1.5, 0.06], [0, 0, -0.42]),
    window,
    box([1.4, 0.14, 0.12], trim, [0, 5.12, 0.08]),
    box([1.4, 0.14, 0.12], trim, [0, 3.88, 0.08]),
    box([0.14, 1.3, 0.12], trim, [-0.64, 4.5, 0.08]),
    box([0.14, 1.3, 0.12], trim, [0.64, 4.5, 0.08])
  );
};

export const silo = (): THREE.Group =>
  group(
    mesh(new THREE.CylinderGeometry(1.5, 1.5, 8, 14), paint('#cdd3cf'), [0, 4, 0]),
    ...[1.5, 3.2, 4.9, 6.6].map((y) => mesh(new THREE.CylinderGeometry(1.54, 1.54, 0.12, 14), paint('#8f9a97'), [0, y, 0])),
    mesh(new THREE.SphereGeometry(1.52, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), paint('#8f9a97'), [0, 8, 0])
  );

export const mailbox = (): THREE.Group => {
  const body = mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.5, 12, 1, false, 0, Math.PI), paint('#e8eef0'), [0, 2.05, 0], [0, 0, Math.PI / 2]);
  return group(
    box([0.22, 1.9, 0.22], '#7a5a3c', [0, 0.95, 0]),
    box([1.5, 0.5, 0.84], '#e8eef0', [0, 1.95, 0]),
    body,
    box([0.08, 0.75, 0.08], '#c4382a', [0.35, 2.45, 0.48]),
    box([0.42, 0.26, 0.08], '#c4382a', [0.18, 2.75, 0.48])
  );
};

/* ---------- Career landmarks ---------- */

export const cellTower = () => {
  const steel = '#d5dcdc';
  const root = new THREE.Group();
  const height = 15;
  const corner = (level: number, i: number) => {
    const r = 1.9 - (level / 8) * 1.45;
    return new THREE.Vector3((i % 3 === 0 ? -1 : 1) * r, (level / 8) * height, (i < 2 ? -1 : 1) * r);
  };
  for (let level = 0; level < 8; level++) {
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      root.add(rod(corner(level, i), corner(level + 1, i), 0.09, level % 2 ? steel : '#c4382a'));
      root.add(rod(corner(level, i), corner(level + 1, next), 0.045, steel));
      root.add(rod(corner(level + 1, i), corner(level + 1, next), 0.05, steel));
    }
  }
  for (const [y, a] of [[12.2, 0.4], [10.4, 2.5], [13.4, 4.4]]) {
    const dish = mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.3, 14), paint('#f5f3ea'), [Math.sin(a) * 1.1, y, Math.cos(a) * 1.1]);
    dish.rotation.set(Math.PI / 2, 0, -a, 'YXZ');
    dish.rotation.y = a;
    dish.rotation.z = 0;
    root.add(dish);
  }
  const beacon = glow('#ff5a45');
  root.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), beacon).translateY(height + 0.5));
  root.add(box([0.08, 0.8, 0.08], steel, [0, height + 0.1, 0]));
  return { root, beacon };
};

export const serverRack = () => {
  const root = group(box([2, 4.4, 1.6], '#26363b', [0, 2.2, 0]), box([2.2, 0.2, 1.8], '#5e7378', [0, 4.45, 0]));
  const lights: THREE.MeshBasicMaterial[] = [];
  for (let row = 0; row < 8; row++) {
    root.add(box([1.7, 0.38, 0.06], '#3c5157', [0, 0.55 + row * 0.48, 0.82]));
    for (let i = 0; i < 4; i++) {
      const material = glow('#8df0b4');
      lights.push(material);
      const led = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), material);
      led.position.set(0.12 + i * 0.2, 0.55 + row * 0.48, 0.86);
      root.add(led);
    }
  }
  return { root, lights };
};

export const utilityPole = () =>
  group(
    mesh(new THREE.CylinderGeometry(0.14, 0.2, 9, 7), paint('#6d4d35'), [0, 4.5, 0]),
    box([0.2, 0.2, 3], '#6d4d35', [0, 8.2, 0]),
    ...[-1.2, 0, 1.2].map((z) => mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.3, 6), paint('#bfe3e0'), [0, 8.45, z]))
  );

/** A domed campus hall in white granite. */
export const hall = (): THREE.Group => {
  const stone = '#f1ece0';
  const shade = '#d2cabb';
  const columns = [];
  for (let i = 0; i < 6; i++) columns.push(mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.7, 8), paint(stone), [-2 + i * 0.8, 2, 3.1]));
  const drum = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    drum.push(box([0.2, 1.5, 0.2], stone, [Math.cos(a) * 1.62, 5.5, Math.sin(a) * 1.62]));
  }
  const pediment = new THREE.Shape([new THREE.Vector2(-2.6, 0), new THREE.Vector2(2.6, 0), new THREE.Vector2(0, 1.1)]);
  const windows = [];
  for (const x of [-5.3, -4.2, -3.1, 3.1, 4.2, 5.3]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.3), glow('#ffd98a'));
    pane.position.set(x, 2.1, 1.86);
    windows.push(pane);
  }
  return group(
    box([13, 0.4, 7.4], shade, [0, 0.2, 0]),
    box([12.4, 3.3, 3.7], stone, [0, 2, 0]),
    box([12.8, 0.3, 4.1], shade, [0, 3.75, 0]),
    box([5.2, 0.5, 2.6], shade, [0, 0.45, 2.4]),
    ...columns,
    box([5.2, 0.35, 1.8], shade, [0, 3.5, 2.6]),
    mesh(new THREE.ExtrudeGeometry(pediment, { depth: 1.6, bevelEnabled: false }), paint(stone), [0, 3.65, 1.8]),
    ...windows,
    box([4.2, 1, 3.6], stone, [0, 4.3, 0]),
    mesh(new THREE.CylinderGeometry(1.4, 1.4, 1.5, 16), paint(shade), [0, 5.5, 0]),
    ...drum,
    mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.25, 20), paint(stone), [0, 6.35, 0]),
    mesh(new THREE.SphereGeometry(1.75, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint(stone), [0, 6.45, 0]),
    mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.9, 10), paint(shade), [0, 8.5, 0]),
    mesh(new THREE.ConeGeometry(0.42, 0.9, 10), paint('#d8a93c'), [0, 9.35, 0])
  );
};

export const phone = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new RoundedBoxGeometry(4.5, 9.1, 0.1, 3, 0.04), new THREE.MeshBasicMaterial({ map: texture }));
  screen.position.z = 0.4;
  // RoundedBox UVs are per-face, so the front face shows the whole canvas.
  const root = group(mesh(new RoundedBoxGeometry(5, 9.8, 0.8, 4, 0.38), paint('#20282b')), screen);
  const draw = (scroll: number) => {
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#fff6ea';
    c.fillRect(0, 0, 256, 512);
    const colors = ['#f2a33c', '#3f8f86', '#c4382a', '#6fa03c'];
    const pitch = 150;
    for (let i = 0; i < 5; i++) {
      const y = 96 + i * pitch - (scroll % pitch);
      const id = i + Math.floor(scroll / pitch);
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.roundRect(16, y, 224, 134, 16);
      c.fill();
      c.fillStyle = colors[id % 4];
      c.beginPath();
      c.roundRect(28, y + 12, 80, 110, 10);
      c.fill();
      c.fillStyle = '#22302c';
      c.fillRect(122, y + 22, 100, 12);
      c.fillStyle = '#c8cfc9';
      c.fillRect(122, y + 46, 84, 8);
      c.fillRect(122, y + 62, 94, 8);
      c.fillStyle = colors[(id + 1) % 4];
      c.beginPath();
      c.roundRect(122, y + 88, 70, 26, 13);
      c.fill();
    }
    c.fillStyle = '#20282b';
    c.fillRect(0, 0, 256, 76);
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(20, 38, 130, 18, 9);
    c.fill();
    c.fillStyle = '#f2a33c';
    c.beginPath();
    c.arc(224, 47, 14, 0, Math.PI * 2);
    c.fill();
    texture.needsUpdate = true;
  };
  draw(0);
  return { root, draw };
};

/** A giant studio microphone, with a lamp that lights while someone is talking. */
export const microphone = () => {
  const steel = '#cfd8d8';
  const dark = '#26363b';
  const lamp = glow('#ff5a45');
  const head = group(
    mesh(new THREE.CapsuleGeometry(1.35, 1.7, 8, 20), paint(steel)),
    ...[-1.1, -0.66, -0.22, 0.22, 0.66, 1.1].map((y) =>
      mesh(new THREE.TorusGeometry(1.36, 0.075, 6, 28), paint(dark), [0, y, 0], [Math.PI / 2, 0, 0])
    ),
    ...[0, Math.PI / 4, Math.PI / 2, (Math.PI * 3) / 4].map((a) => mesh(new THREE.TorusGeometry(1.37, 0.05, 6, 28, Math.PI), paint(dark), [0, 0.85, 0], [0, a, 0])),
    mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.4, 24), paint('#c4382a'), [0, -0.9, 0]),
    new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), lamp).translateY(-0.9).translateZ(1.45)
  );
  head.position.y = 5.6;
  const root = group(
    mesh(new THREE.CylinderGeometry(1.7, 1.9, 0.4, 24), paint(dark), [0, 0.2, 0]),
    mesh(new THREE.CylinderGeometry(0.17, 0.17, 3.2, 10), paint(steel), [0, 1.9, 0]),
    mesh(new THREE.TorusGeometry(1.85, 0.13, 8, 28, Math.PI), paint(dark), [0, 5.4, 0], [0, 0, Math.PI]),
    head
  );
  return { root, lamp };
};

const canvasTexture = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { context: canvas.getContext('2d')!, texture };
};

/** A speech bubble. Cows say it differently in every language. */
export const moo = (text: string) => {
  const { context: c, texture } = canvasTexture(256, 160);
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.roundRect(4, 4, 248, 116, 34);
  c.moveTo(104, 116);
  c.lineTo(128, 156);
  c.lineTo(152, 116);
  c.fill();
  c.fillStyle = '#10241c';
  c.font = '900 62px "Anybody Variable", "Arial Black", sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 128, 65, 220);
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false, fog: false }));
};

export const spreadsheet = () => {
  const { context: c, texture } = canvasTexture(1024, 640);
  const columns = 8;
  const rows = 13;
  const left = 56;
  const top = 92;
  const w = (1024 - left) / columns;
  const h = (640 - top) / rows;
  const formulas = ['=XLOOKUP(', '=LET(', '=SUMIFS(', '=FILTER(', '=LAMBDA(', '=INDEX('];
  const cells = columns * rows;
  const value = (cell: number, round: number) => Math.floor(Math.abs(Math.sin(cell * 12.9 + round * 78.2)) * 9000);

  /** Fills the sheet one cell per step, then clears it for the next round. */
  const draw = (step: number) => {
    const round = Math.floor(step / (cells + 14));
    const active = Math.min(step % (cells + 14), cells - 1);
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, 1024, 640);
    c.fillStyle = '#17693f';
    c.fillRect(0, 0, 1024, 52);
    c.fillStyle = '#e4ebe6';
    c.fillRect(0, 52, 1024, 40);
    c.fillRect(0, 52, left, 588);
    c.font = '700 24px "Familjen Grotesk Variable", sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillStyle = '#ffffff';
    c.fillText(`${formulas[active % formulas.length]}…)`, 20, 27);
    c.fillStyle = '#33473d';
    c.textAlign = 'center';
    for (let x = 0; x < columns; x++) c.fillText(String.fromCharCode(65 + x), left + (x + 0.5) * w, 73);
    for (let y = 0; y < rows; y++) c.fillText(String(y + 1), left / 2, top + (y + 0.5) * h);
    c.textAlign = 'right';
    for (let i = 0; i <= active; i++) {
      const x = left + (i % columns) * w;
      const y = top + Math.floor(i / columns) * h;
      const n = value(i, round);
      if (n > 5200) {
        c.fillStyle = n > 7600 ? '#7fcf9b' : '#cdeed6';
        c.fillRect(x, y, w, h);
      }
      c.fillStyle = '#10241c';
      c.fillText(n.toLocaleString('en-US'), x + w - 12, y + h / 2 + 1);
    }
    c.strokeStyle = '#c4d0c8';
    c.lineWidth = 1.5;
    c.beginPath();
    for (let x = 0; x <= columns; x++) {
      c.moveTo(left + x * w, 52);
      c.lineTo(left + x * w, 640);
    }
    for (let y = 0; y <= rows; y++) {
      c.moveTo(0, top + y * h);
      c.lineTo(1024, top + y * h);
    }
    c.stroke();
    c.strokeStyle = '#17693f';
    c.lineWidth = 6;
    c.strokeRect(left + (active % columns) * w, top + Math.floor(active / columns) * h, w, h);
    texture.needsUpdate = true;
  };
  draw(0);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 8.5), new THREE.MeshBasicMaterial({ map: texture, fog: false }));
  screen.position.set(0, 5.2, 0.32);
  const dark = '#20282b';
  const lights = [-5.4, -1.8, 1.8, 5.4].map((x) =>
    group(
      box([0.7, 0.55, 0.7], dark, [x, 10.35, 0.5], [0.5, 0, 0]),
      new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), glow('#fff0a8')).translateX(x).translateY(10.25).translateZ(0.95)
    )
  );
  const root = group(
    box([14.4, 9.3, 0.5], dark, [0, 5.2, 0]),
    box([0.5, 11.6, 0.5], '#5e7378', [-7.4, 4.6, -0.1]),
    box([0.5, 11.6, 0.5], '#5e7378', [7.4, 4.6, -0.1]),
    box([15.3, 0.4, 0.5], '#5e7378', [0, 10.4, -0.1]),
    box([16, 1.1, 5], '#a92c1c', [0, -0.6, 1.4]),
    ...lights,
    screen
  );
  return { root, draw };
};

/** A round table under a checked cloth, with a covered dish that can come and go. */
export const diningTable = () => {
  const { context: c, texture } = canvasTexture(256, 256);
  for (let i = 0; i < 64; i++) {
    c.fillStyle = (i + Math.floor(i / 8)) % 2 ? '#c4382a' : '#fff7ea';
    c.fillRect((i % 8) * 32, Math.floor(i / 8) * 32, 32, 32);
  }
  const cloth = new THREE.MeshLambertMaterial({ map: texture });
  const drape = new THREE.MeshLambertMaterial({ color: '#c4382a', side: THREE.DoubleSide, flatShading: true });
  const salad = [0, 1, 2, 3, 4].map((i) =>
    mesh(new THREE.IcosahedronGeometry(0.2, 0), paint(i % 2 ? '#6fa03c' : '#8cc152'), [Math.cos(i * 1.26) * 0.24, 0.2, Math.sin(i * 1.26) * 0.24])
  );
  const plate = group(
    mesh(new THREE.CylinderGeometry(0.62, 0.42, 0.1, 20), paint('#ffffff'), [0, 0.05, 0]),
    ...salad,
    mesh(new THREE.IcosahedronGeometry(0.1, 1), paint('#e0503f'), [0.1, 0.36, 0.1])
  );
  plate.position.y = 1.72;
  const glass = (x: number, z: number) => mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.42, 10), paint('#bfe3e0'), [x, 1.92, z]);
  const root = group(
    mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 8), paint('#6d4d35'), [0, 0.8, 0]),
    mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.12, 16), paint('#6d4d35'), [0, 0.06, 0]),
    mesh(new THREE.CylinderGeometry(1.4, 1.52, 0.6, 16, 1, true), drape, [0, 1.38, 0]),
    mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.06, 28), cloth, [0, 1.69, 0]),
    glass(-0.92, 0.45),
    glass(0.92, 0.45),
    plate
  );
  return { root, plate };
};

export const menuBoard = () => {
  const { context: c, texture } = canvasTexture(320, 420);
  c.fillStyle = '#22302c';
  c.fillRect(0, 0, 320, 420);
  c.textAlign = 'center';
  c.fillStyle = '#f6f18a';
  c.font = '900 52px "Anybody Variable", "Arial Black", sans-serif';
  c.fillText('Specials', 160, 82, 280);
  c.fillStyle = '#ffffff';
  c.font = '700 38px "Familjen Grotesk Variable", sans-serif';
  ['Grass', 'More grass', 'Hay, rare', 'No beef'].forEach((dish, i) => c.fillText(dish, 160, 164 + i * 64));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3), new THREE.MeshBasicMaterial({ map: texture, fog: false }));
  face.position.z = 0.09;
  const front = group(box([2.6, 3.3, 0.14], '#8a6b4c'), face);
  front.position.set(0, 1.75, 0.35);
  front.rotation.x = -0.18;
  return group(front, box([2.6, 3.3, 0.14], '#8a6b4c', [0, 1.75, -0.35], [0.18, 0, 0]));
};

export const trophy = () => {
  const gold = new THREE.MeshPhongMaterial({ color: '#e2aa35', specular: '#fff3c0', shininess: 60, flatShading: true });
  const cup = [[0, 0], [0.5, 0], [0.18, 0.35], [0.16, 0.8], [0.7, 1.2], [0.98, 1.9], [1, 2.4], [0.86, 2.4], [0.8, 1.9], [0, 1.3]].map(([x, y]) => new THREE.Vector2(x, y));
  return group(
    box([1.7, 1.4, 1.7], '#26363b', [0, 0.7, 0]),
    box([1.35, 0.4, 1.35], '#3c5157', [0, 1.6, 0]),
    mesh(new THREE.LatheGeometry(cup, 20), gold, [0, 1.8, 0]),
    mesh(new THREE.TorusGeometry(0.42, 0.09, 6, 14), gold, [1.12, 3.6, 0]),
    mesh(new THREE.TorusGeometry(0.42, 0.09, 6, 14), gold, [-1.12, 3.6, 0])
  );
};

/* ---------- Lettering ---------- */

type GlyphKey = keyof typeof glyphs;

/** An extruded letter, one unit of cap height, centred on x with its feet at y = 0. */
export const letterGeometry = (char: string) => {
  const glyph = glyphs[char as GlyphKey];
  const path = new THREE.ShapePath();
  for (const [op, ...n] of glyph.d as [string, ...number[]][]) {
    if (op === 'M') path.moveTo(n[0], n[1]);
    else if (op === 'L') path.lineTo(n[0], n[1]);
    else if (op === 'Q') path.quadraticCurveTo(n[0], n[1], n[2], n[3]);
    else path.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
  }
  const geometry = new THREE.ExtrudeGeometry(path.toShapes(true), {
    depth: 0.26,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.018,
    bevelSegments: 2,
    curveSegments: 8
  });
  geometry.translate(-glyph.w / 2, 0, -0.13);
  return { geometry, width: glyph.w };
};
