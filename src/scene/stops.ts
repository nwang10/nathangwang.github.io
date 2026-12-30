import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { StopId } from './types';
import { barn, box, cellTower, cow, diningTable, dog, glow, group, hall, mailbox, menuBoard, mesh, microphone, moo, paint, phone, serverRack, silo, spreadsheet, trophy, utilityPole } from './models';

export interface StopView {
  /** Position along the road. Everything below is relative to it. */
  x: number;
  camera: [number, number, number];
  look: [number, number, number];
  ufo: [number, number, number];
  /** 0 = off, 1 = full tractor beam. */
  beam: number;
  scale: number;
  /** Where the text panel sits: 1 = left, -1 = right, 0 = none. The subject moves to the other side. */
  side: number;
}

const SPACING = 64;

const view = (index: number, v: Omit<StopView, 'x'>): StopView => ({ x: index * SPACING, ...v });

export const views: Record<StopId, StopView> = {
  hero: view(0, { camera: [0, 6, 35], look: [0, 4.9, 0], ufo: [0, 11, 0], beam: 1, scale: 1, side: 0 }),
  ibm: view(1, { camera: [-3, 4.6, 27], look: [0, 5.6, 0], ufo: [5.5, 12.6, -4], beam: 0, scale: 0.8, side: 1 }),
  longhorn: view(2, { camera: [1.5, 4.8, 20], look: [0, 3.9, 0], ufo: [-1.4, 7.7, 0.6], beam: 0.45, scale: 0.7, side: 1 }),
  att: view(3, { camera: [4, 4, 28], look: [0, 7.6, 0], ufo: [3, 12.4, 2], beam: 1, scale: 0.9, side: 1 }),
  lumen: view(4, { camera: [-7, 5.5, 24], look: [0, 5.2, 0], ufo: [0, 9.8, 1], beam: 0.8, scale: 0.8, side: 1 }),
  uw: view(5, { camera: [8, 6, 32], look: [0, 6.6, 0], ufo: [6, 13, -6], beam: 0, scale: 0.8, side: 1 }),
  exact: view(6, { camera: [0, 13, 27], look: [0, 4, 0], ufo: [0, 9.5, 0], beam: 1, scale: 0.9, side: 1 }),
  attentioflow: view(7, { camera: [-3.4, 6, 28], look: [1.2, 6.4, 0], ufo: [5, 13, -5], beam: 0, scale: 0.7, side: -1 }),
  fetch: view(8, { camera: [3, 4, 24], look: [0, 5, 0], ufo: [4, 10.5, -5], beam: 0, scale: 0.8, side: -1 }),
  sightings: view(9, { camera: [0, 3, 27], look: [0, 11, 0], ufo: [0, 4.5, 6], beam: 0, scale: 0.55, side: -1 }),
  excel: view(10, { camera: [5, 4.4, 29], look: [0, 6.4, 0], ufo: [-6.4, 13.6, -3], beam: 0, scale: 0.7, side: 1 }),
  contact: view(11, { camera: [0, 4.5, 25], look: [0, 5, 0], ufo: [1, 7.4, 2], beam: 0.8, scale: 1.1, side: 1 })
};

export interface Stop {
  object: THREE.Object3D;
  update?: (t: number) => void;
}

const dummy = new THREE.Object3D();
const color = new THREE.Color();
const fract = (n: number) => n - Math.floor(n);
/** Deterministic noise, so the farm looks the same on every visit. */
export const rand = (n: number) => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);

const ibm = (): Stop => {
  // A voice agent under test: callers in several languages, one microphone, one live waveform.
  const { root: mic, lamp } = microphone();
  mic.position.set(0, 0, -1.5);
  const object = group(mic);
  const callers = ([
    [-4.4, 1.4, 0.3, 'Moo'],
    [-2.2, 4.8, 0.7, 'Meuh'],
    [3.4, 4.4, 2.5, 'モー'],
    [6.3, 2.2, 2.9, 'Muuu']
  ] as const).map(([x, z, heading, text]) => {
    const caller = cow();
    caller.position.set(x, 0, z);
    caller.rotation.y = heading;
    const bubble = moo(text);
    bubble.position.set(x + (x < 0 ? -0.2 : 0.2), 3.5, z + 0.4);
    object.add(caller, bubble);
    return { caller, bubble };
  });
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 1, 0.2), glow('#ffffff'), 64);
  bars.frustumCulled = false;
  object.add(bars);
  return {
    object,
    update: (t) => {
      const turn = t * 0.62;
      const speaker = Math.floor(turn) % callers.length;
      const said = fract(turn);
      // Every caller gets cut off by the next one: that is the barge-in test. Then a beat of silence.
      const loud = said < 0.78 ? Math.sin((said / 0.78) * Math.PI) ** 0.4 : 0;
      callers.forEach(({ caller, bubble }, i) => {
        const speaking = i === speaker ? loud : 0;
        bubble.scale.set(2.5 * speaking + 0.001, 1.56 * speaking + 0.001, 1);
        caller.rotation.z = speaking * Math.sin(t * 14) * 0.03;
        caller.position.y = speaking * Math.abs(Math.sin(t * 7)) * 0.12;
      });
      lamp.color.set(loud > 0.1 ? '#ff5a45' : '#6b2a22');
      for (let i = 0; i < bars.count; i++) {
        const u = i / (bars.count - 1) - 0.5;
        const envelope = Math.cos(u * Math.PI) ** 1.5;
        const wave = Math.abs(Math.sin(i * 0.9 + t * 9) * Math.sin(i * 0.37 - t * 6 + speaker * 2));
        dummy.position.set(u * 17, 9.6 + Math.cos(u * 2.4) * 1.6, -3.4);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 0.14 + envelope * loud * wave * 3.6, 1);
        dummy.updateMatrix();
        bars.setMatrixAt(i, dummy.matrix);
        bars.setColorAt(i, color.set(i % 4 ? '#f6f18a' : '#ff8d6b'));
      }
      bars.instanceMatrix.needsUpdate = true;
      if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
    }
  };
};

const longhorn = (): Stop => {
  // Dinner service. The cows are the guests here, and the special is grass.
  const object = group();
  const board = menuBoard();
  board.position.set(3.5, 0, -2.2);
  board.rotation.y = -0.12;
  object.add(board);
  const plates: THREE.Object3D[] = [];
  const guests: THREE.Object3D[] = [];
  for (const [x, z] of [[-1.5, 1]]) {
    const { root, plate } = diningTable();
    root.position.set(x, 0, z);
    object.add(root);
    plates.push(plate);
    for (const side of [-1, 1]) {
      const guest = cow();
      guest.position.set(x + side * 2.55, 0, z - 0.7);
      guest.rotation.y = side < 0 ? 0.12 : Math.PI - 0.12;
      guest.scale.setScalar(0.85);
      object.add(guest);
      guests.push(guest);
    }
  }
  return {
    object,
    update: (t) => {
      plates.forEach((plate, i) => {
        // Each dish floats down from the ship, is enjoyed, and is cleared away.
        const u = fract(t * 0.14 + i * 0.5);
        const drop = u < 0.35 ? (1 - u / 0.35) ** 2 : u > 0.8 ? ((u - 0.8) / 0.2) ** 2 : 0;
        plate.position.y = 1.72 + drop * 6;
        plate.position.x = drop * 0.2;
        plate.rotation.y = drop * 5;
        plate.scale.setScalar(1 - drop * 0.75);
      });
      guests.forEach((guest, i) => {
        const u = fract(t * 0.14 + Math.floor(i / 2) * 0.5);
        const eating = u > 0.4 && u < 0.78 ? 1 : 0;
        guest.rotation.z = (i % 2 ? 1 : -1) * eating * Math.abs(Math.sin(t * 5 + i)) * 0.06;
      });
    }
  };
};

const att = (): Stop => {
  const { root, beacon } = cellTower();
  root.position.set(-4, 0, -3);
  root.rotation.y = 0.5;

  // Documents spiralling out of the old filing cabinets and up the beam.
  const count = 420;
  const pages = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.42, 0.56),
    new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }),
    count
  );
  pages.frustumCulled = false;
  const cabinets = group();
  for (const [x, z, r] of [[1.6, 1.4, 0.3], [3.2, 0.7, -0.1], [4.7, 1.6, -0.4]]) {
    const cabinet = group(
      box([1.2, 2, 1.1], '#5d7b80', [0, 1, 0]),
      ...[0.4, 1, 1.6].flatMap((y) => [
        box([1.02, 0.5, 0.06], '#7e9ba0', [0, y, 0.56]),
        box([0.34, 0.07, 0.08], '#24363a', [0, y, 0.62])
      ])
    );
    cabinet.position.set(x, 0, z);
    cabinet.rotation.y = r;
    cabinets.add(cabinet);
  }
  return {
    object: group(root, cabinets, pages),
    update: (t) => {
      beacon.color.set(Math.sin(t * 3) > 0 ? '#ff5a45' : '#5a1f1a');
      for (let i = 0; i < count; i++) {
        const u = fract(rand(i) + t * 0.07);
        const angle = i * 2.4 + u * 9;
        const radius = 0.35 + 2.3 * (1 - u) * (0.35 + rand(i + 9) * 0.65);
        dummy.position.set(3 + Math.cos(angle) * radius, 1.9 + u * u * 10.2, 2 + Math.sin(angle) * radius);
        dummy.rotation.set(t * 1.3 + i, angle, i * 1.7);
        dummy.scale.setScalar(Math.min(1, u * 8, (1 - u) * 6));
        dummy.updateMatrix();
        pages.setMatrixAt(i, dummy.matrix);
      }
      pages.instanceMatrix.needsUpdate = true;
    }
  };
};

const lumen = (): Stop => {
  const object = group();
  const racks = [-2.8, 0, 2.8].map((x, i) => {
    const rack = serverRack();
    rack.root.position.set(x, 0, i === 1 ? 0 : 0.6);
    rack.root.rotation.y = -x * 0.09;
    object.add(rack.root);
    return rack;
  });
  const curves: THREE.QuadraticBezierCurve3[] = [];
  const poles = [-26, -9, 9, 26];
  poles.forEach((x, i) => {
    const pole = utilityPole();
    pole.position.set(x, 0, -3);
    object.add(pole);
    if (!i) return;
    for (const z of [-1.2, 0, 1.2]) {
      const a = new THREE.Vector3(poles[i - 1], 8.6, z - 3);
      const b = new THREE.Vector3(x, 8.6, z - 3);
      const mid = a.clone().lerp(b, 0.5).setY(6.4);
      curves.push(new THREE.QuadraticBezierCurve3(a, mid, b));
    }
  });
  // Drops from the line down to each rack.
  for (const x of [-2.8, 0, 2.8]) {
    curves.push(
      new THREE.QuadraticBezierCurve3(new THREE.Vector3(x < 0 ? -9 : 9, 8.4, -3), new THREE.Vector3(x * 1.4, 4.6, -2.4), new THREE.Vector3(x, 4.5, 0))
    );
  }
  for (const curve of curves) object.add(mesh(new THREE.TubeGeometry(curve, 14, 0.035, 4), paint('#1c2526')));
  const pulses = curves.flatMap((curve, i) =>
    [0, 0.5].map((offset) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), glow('#fff2a0'));
      object.add(m);
      return { m, curve, offset: offset + rand(i), speed: 0.25 + rand(i + 3) * 0.2 };
    })
  );
  return {
    object,
    update: (t) => {
      for (const p of pulses) p.curve.getPoint(fract(p.offset + t * p.speed), p.m.position);
      racks.forEach((rack, r) =>
        rack.lights.forEach((light, i) => {
          const on = rand(i + r * 50 + Math.floor(t * 5 + rand(i) * 5)) > 0.35;
          light.color.set(on ? (i % 11 === 3 ? '#ffb45c' : '#8df0b4') : '#1f3b38');
        })
      );
    }
  };
};

const uw = (): Stop => {
  const building = hall();
  const shieldMaterial = new THREE.MeshBasicMaterial({ color: '#8fe6dc', wireframe: true, transparent: true, opacity: 0.3 });
  const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(10, 3), shieldMaterial);
  const count = 26;
  const threats = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.42), glow('#ff5b45'), count);
  threats.frustumCulled = false;
  const directions = Array.from({ length: count }, (_, i) => {
    const a = rand(i + 1) * Math.PI * 2;
    const y = 0.15 + rand(i + 40) * 0.8;
    const r = Math.sqrt(1 - y * y);
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
  });
  return {
    object: group(building, shield, threats),
    update: (t) => {
      let hit = 0;
      directions.forEach((direction, i) => {
        const u = fract(rand(i + 80) + t * 0.16);
        const incoming = u < 0.6;
        const distance = incoming ? 34 - (u / 0.6) * 23.6 : 10.4 + ((u - 0.6) / 0.4) * 9;
        dummy.position.copy(direction).multiplyScalar(distance);
        if (!incoming) {
          const v = (u - 0.6) / 0.4;
          dummy.position.y -= v * v * 8;
          hit = Math.max(hit, 1 - v * 4);
        }
        dummy.rotation.set(t * 4 + i, t * 3, 0);
        dummy.scale.setScalar(incoming ? 1 : 1 - (u - 0.6) / 0.4);
        dummy.updateMatrix();
        threats.setMatrixAt(i, dummy.matrix);
      });
      threats.instanceMatrix.needsUpdate = true;
      shieldMaterial.opacity = 0.34 + hit * 0.3;
      shield.rotation.y = t * 0.05;
    }
  };
};

const COLUMNS = 21;
const ROWS = 24;

const exact = (): Stop => {
  // One laptop per retired device: 21 × 24 = 504.
  const base = new THREE.BoxGeometry(0.62, 0.05, 0.44);
  const lid = new THREE.BoxGeometry(0.62, 0.44, 0.04).translate(0, 0.22, -0.24);
  const count = COLUMNS * ROWS;
  const shells = new THREE.InstancedMesh(mergeGeometries([base, lid]), paint('#c3cdcc'), count);
  const screens = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.54, 0.36).translate(0, 0.23, -0.21), new THREE.MeshBasicMaterial(), count);
  shells.frustumCulled = screens.frustumCulled = false;
  return {
    object: group(shells, screens),
    update: (t) => {
      const beamX = exactBeamX(t);
      const heading = Math.cos(t * 0.32) >= 0 ? 1 : -1;
      for (let i = 0; i < count; i++) {
        const column = i % COLUMNS;
        const row = Math.floor(i / COLUMNS);
        const x = (column - (COLUMNS - 1) / 2) * 0.84;
        const z = (row - (ROWS - 1) / 2) * 0.74;
        // How far the beam has passed this device, in the direction of travel.
        const passed = (beamX - x) * heading + rand(i) * 1.4;
        const reach = Math.max(0, 1 - Math.abs(z) / 9);
        const lift = passed > 0 && passed < 5 ? Math.sin((passed / 5) * Math.PI) * (1.5 + reach * 5) : 0;
        const off = passed > 0;
        dummy.position.set(x + (beamX - x) * (lift / 14), 0.1 + lift, z * (1 - lift / 12));
        dummy.rotation.set(lift * 0.4 * (rand(i) - 0.5), lift * 0.5 * (rand(i + 5) - 0.5), lift * 0.3 * (rand(i + 7) - 0.5));
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        shells.setMatrixAt(i, dummy.matrix);
        screens.setMatrixAt(i, dummy.matrix);
        screens.setColorAt(i, color.set(off ? '#1d2b2e' : i % 5 === 2 ? '#ffd27a' : '#9fe8d8'));
      }
      shells.instanceMatrix.needsUpdate = screens.instanceMatrix.needsUpdate = true;
      if (screens.instanceColor) screens.instanceColor.needsUpdate = true;
    }
  };
};

/** The beam at the Exact Sciences stop sweeps with the devices it lifts. */
export const exactBeamX = (t: number) => Math.sin(t * 0.32) * 8;

const attentioflow = (): Stop => {
  // A neural net growing as an orchard: each neuron is a tree, each weight a vine.
  const layers = [5, 7, 7, 4, 2];
  const nodes = layers.map((size, l) =>
    Array.from({ length: size }, (_, i) => new THREE.Vector3((l - 2) * 3, 6.2 + (i - (size - 1) / 2) * 1.6, (rand(l * 10 + i) - 0.5) * 3))
  );
  const object = group();
  const crowns: { m: THREE.Mesh; layer: number; seed: number }[] = [];
  const links: [THREE.Vector3, THREE.Vector3][] = [];
  nodes.forEach((layer, l) => {
    object.add(mesh(new THREE.CylinderGeometry(0.1, 0.22, 11, 6), paint('#6d4d35'), [layer[0].x, 5.4, 0]));
    layer.forEach((position, i) => {
      const last = l === layers.length - 1;
      const m = mesh(new THREE.IcosahedronGeometry(last ? 0.95 : 0.52, 1), new THREE.MeshLambertMaterial({ color: last ? '#f2a33c' : '#ff8d6b', flatShading: true }));
      m.position.copy(position);
      object.add(m);
      crowns.push({ m, layer: l, seed: l * 10 + i });
      nodes[l + 1]?.forEach((next) => links.push([position, next]));
    });
  });
  const geometry = new THREE.BufferGeometry().setFromPoints(links.flat());
  object.add(new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#ffe9c4', transparent: true, opacity: 0.34 })));
  const signals = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 8, 6), glow('#fffbd0'), 70);
  signals.frustumCulled = false;
  object.add(signals);
  return {
    object,
    update: (t) => {
      const wave = fract(t * 0.35) * (layers.length + 0.6);
      for (const { m, layer, seed } of crowns) {
        const hit = Math.max(0, 1 - Math.abs(wave - layer) * 1.6) * (0.4 + rand(seed + Math.floor(t * 0.35)) * 0.6);
        m.scale.setScalar(1 + hit * 0.45);
        (m.material as THREE.MeshLambertMaterial).emissive.set('#ff9a5c').multiplyScalar(0.16 + hit * 0.6);
      }
      for (let i = 0; i < signals.count; i++) {
        const cycle = Math.floor(t * 0.35);
        const [a, b] = links[Math.floor(rand(i + cycle * 71) * links.length)];
        const u = wave - (a.x / 3 + 2);
        dummy.position.copy(a).lerp(b, THREE.MathUtils.clamp(u, 0, 1));
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(u > 0 && u < 1 ? 1 : 0);
        dummy.updateMatrix();
        signals.setMatrixAt(i, dummy.matrix);
      }
      signals.instanceMatrix.needsUpdate = true;
    }
  };
};

const fetchStop = (): Stop => {
  const { root, draw } = phone();
  root.position.set(-2.8, 4.7, 0);
  root.rotation.set(-0.08, 0.32, 0.05);
  const retriever = dog();
  retriever.root.position.set(4, 0, 1.6);
  retriever.root.rotation.y = -0.3;
  retriever.root.scale.setScalar(1.5);
  const ball = mesh(new THREE.IcosahedronGeometry(0.32, 1), paint('#d9ea4a'));
  return {
    object: group(root, retriever.root, ball),
    update: (t) => {
      draw(t * 42);
      retriever.tail.rotation.y = Math.sin(t * 11) * 0.55;
      const u = fract(t * 0.45);
      const back = Math.floor(t * 0.45) % 2;
      const k = back ? 1 - u : u;
      ball.position.set(-1 + k * 4.4, 3 - k * 0.3 + Math.sin(u * Math.PI) * 4.2, 1 + k * 1.4);
      ball.rotation.set(t * 5, t * 4, 0);
      retriever.root.position.y = Math.max(0, Math.sin((k - 0.8) * 5 * Math.PI)) * (k > 0.8 ? 0.5 : 0);
    }
  };
};

export const SIGHTINGS = 80_000;

const sightings = (small: boolean): Stop & { points: THREE.ShaderMaterial } => {
  // One light per report. They drift as noise, then settle into k-means style clusters.
  const palette = ['#ffe27a', '#ff8d6b', '#8fe6dc', '#ffffff', '#f7a8b8', '#b9e36c', '#8ec5ff'].map((c) => new THREE.Color(c));
  const scattered = new Float32Array(SIGHTINGS * 3);
  const clustered = new Float32Array(SIGHTINGS * 3);
  const colors = new Float32Array(SIGHTINGS * 3);
  const seeds = new Float32Array(SIGHTINGS);
  const spread = small ? 11 : 21;
  const centers = palette.map((_, i) => [
    ((i % 4) - 1.5) * spread * 0.44 + (i > 3 ? spread * 0.22 : 0),
    i > 3 ? 17.5 : 10 + (i % 2) * 2.2,
    -6 - rand(i + 5) * 8
  ]);
  const gaussian = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.random() * Math.PI * 2);
  for (let i = 0; i < SIGHTINGS; i++) {
    const k = Math.floor(Math.random() ** 1.3 * palette.length);
    scattered.set([(Math.random() - 0.5) * spread * 2.6, 3 + Math.random() * 24, -22 + Math.random() * 24], i * 3);
    const g = gaussian() * 0.75;
    clustered.set(
      [centers[k][0] + gaussian() * 1.35 + g * Math.cos(k * 1.7), centers[k][1] + gaussian() * 0.85 + g * Math.sin(k * 1.7), centers[k][2] + gaussian() * 1.3],
      i * 3
    );
    colors.set(palette[k].toArray(), i * 3);
    seeds[i] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(scattered, 3));
  geometry.setAttribute('target', new THREE.BufferAttribute(clustered, 3));
  geometry.setAttribute('tint', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  const points = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { time: { value: 0 }, size: { value: 1 }, stars: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 target; attribute vec3 tint; attribute float seed;
      uniform float time; uniform float size; uniform float stars;
      varying vec3 vTint; varying float vAlpha;
      void main() {
        float cycle = 0.5 - 0.5 * cos(time * 0.42);
        float mixer = smoothstep(seed * 0.45, 0.55 + seed * 0.45, smoothstep(0.03, 0.6, cycle));
        vec3 drift = vec3(sin(time * 0.6 + seed * 90.0), cos(time * 0.5 + seed * 70.0), sin(time * 0.4 + seed * 50.0));
        vec3 p = mix(position, target, mixer) + drift * mix(0.35, 0.09, mixer);
        p.x += sin(mixer * 3.1416) * (seed - 0.5) * 7.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.2, size * mix(1.7, 1.0, stars) * (0.6 + seed) * 46.0 / -mv.z);
        vec3 bright = mix(vec3(1.0, 0.97, 0.85), tint, 0.35 + mixer * 0.65);
        // Pale lights vanish against a day sky, so they darken to ink.
        vTint = mix(tint * tint * 0.3, bright, stars);
        vAlpha = 0.55 + 0.45 * sin(time * 2.0 + seed * 200.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vTint; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vTint, smoothstep(0.5, 0.25, d) * (0.45 + vAlpha * 0.5));
        #include <colorspace_fragment>
      }`
  });
  const cloud = new THREE.Points(geometry, points);
  cloud.frustumCulled = false;
  return { object: cloud, points, update: (t) => (points.uniforms.time.value = t) };
};

const excel = (): Stop => {
  // The esports arena, relocated to a pasture.
  const { root: board, draw } = spreadsheet();
  board.position.set(0, 1.2, -3);
  const cup = trophy();
  cup.position.set(4.7, 0, 2.6);
  const crowd = [[-5.4, 5, 1.2], [-2.4, 5.8, 1.5], [0.8, 5.2, 1.8]].map(([x, z, heading]) => {
    const fan = cow();
    fan.position.set(x, 0, z);
    fan.rotation.y = heading;
    return fan;
  });
  let drawn = -1;
  return {
    object: group(board, cup, ...crowd),
    update: (t) => {
      const step = Math.floor(t * 7);
      if (step !== drawn) draw((drawn = step));
      cup.rotation.y = t * 0.6;
      crowd.forEach((fan, i) => (fan.position.y = Math.max(0, Math.sin(t * 5 + i * 1.9)) * 0.35));
    }
  };
};

const contact = (): Stop => {
  const farm = barn();
  farm.position.set(-12, 0, -9);
  farm.rotation.y = 0.45;
  const tower = silo();
  tower.position.set(-18, 0, -13);
  const post = mailbox();
  post.position.set(1, 0, 2);
  post.rotation.y = -0.5;
  post.scale.setScalar(1.15);
  const herd = [[-5.5, 3, 0.2], [7.5, 3.5, 2.8], [9.5, -2, 2.4], [-4, -4, -0.4]].map(([x, z, r]) => {
    const c = cow();
    c.position.set(x, 0, z);
    c.rotation.y = r;
    return c;
  });
  return {
    object: group(farm, tower, post, ...herd),
    update: (t) => {
      post.position.y = Math.max(0, Math.sin(t * 1.4)) * 0.22;
      herd.forEach((c, i) => (c.rotation.z = Math.sin(t * 1.5 + i * 2) * 0.025));
    }
  };
};

export const createStops = (small: boolean) => {
  const sky = sightings(small);
  const stops: Partial<Record<StopId, Stop>> = {
    ibm: ibm(),
    longhorn: longhorn(),
    att: att(),
    lumen: lumen(),
    uw: uw(),
    exact: exact(),
    attentioflow: attentioflow(),
    fetch: fetchStop(),
    sightings: sky,
    excel: excel(),
    contact: contact()
  };
  return { stops, points: sky.points };
};
