import * as THREE from 'three';
import { currentTimeTheme, subscribeTimeTheme } from '../lib/timeTheme';
import { barn, cow, letterGeometry, parachute, silo, ufo } from './models';
import { palettes, type ColorKey, type ValueKey } from './palettes';
import { createStops, exactBeamX, rand, views, type StopView } from './stops';
import type { StopId, World, WorldOptions } from './types';

const { clamp, lerp, smoothstep } = THREE.MathUtils;

const ROAD_LENGTH = 860;
const damp = (from: number, to: number, rate: number, dt: number) => lerp(from, to, 1 - Math.exp(-rate * dt));

/** Flat where things happen, rolling farmland behind. */
const terrain = (x: number, z: number) => {
  const away = smoothstep(-z, 16, 70);
  const roll = Math.sin(x * 0.045) * 0.5 + Math.sin(x * 0.021 + 2) * 0.8 + Math.sin(z * 0.08 + x * 0.03) * 0.35;
  return away * (6 + roll * 6);
};

interface Body {
  object: THREE.Object3D;
  home: THREE.Vector3;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  heading: number;
  radius: number;
  isCow: boolean;
  /** Seconds until an abducted cow is returned. */
  away: number;
  chute?: THREE.Object3D;
}

export const createWorld = (canvas: HTMLCanvasElement, { reducedMotion, onAbduct }: WorldOptions): World => {
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(devicePixelRatio, coarse ? 1.75 : 2);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.5, 420);
  scene.fog = new THREE.Fog('#000', 48, 190);

  /* ---------- Sky and light ---------- */

  const start = palettes[currentTimeTheme()];
  const colors = Object.fromEntries(Object.entries(start.colors).map(([k, c]) => [k, c.clone()])) as Record<ColorKey, THREE.Color>;
  const values = { ...start.values } as Record<ValueKey, number>;

  const skyUniforms = {
    top: { value: colors.skyTop },
    middle: { value: colors.skyMid },
    horizon: { value: colors.horizon },
    sun: { value: colors.sun },
    sunHeight: { value: values.sunHeight },
    stars: { value: values.stars }
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(380, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: 'varying vec3 dir; void main(){ dir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 top; uniform vec3 middle; uniform vec3 horizon; uniform vec3 sun; uniform float sunHeight; uniform float stars;
        varying vec3 dir;
        float hash(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
        void main(){
          vec3 d = normalize(dir);
          vec3 c = mix(horizon, middle, smoothstep(-0.01, 0.17, d.y));
          c = mix(c, top, smoothstep(0.1, 0.5, d.y));
          vec3 s = normalize(vec3(0.34, sunHeight, -1.0));
          float a = distance(d, s);
          c = mix(c, sun, smoothstep(0.4, 0.0, a) * 0.28);
          c = mix(c, sun, smoothstep(0.04, 0.0375, a));
          vec3 cell = floor(d * 130.0);
          vec3 local = fract(d * 130.0) - 0.5;
          float star = step(0.9945, hash(cell)) * smoothstep(0.32, 0.05, length(local));
          c += star * stars * smoothstep(0.06, 0.3, d.y) * smoothstep(0.05, 0.08, a);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`
    })
  );
  sky.renderOrder = -1;
  scene.add(sky);

  const ambient = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -14, near: 1, far: 120 });
  sun.shadow.normalBias = 0.06;
  scene.add(ambient, sun, sun.target);

  /* ---------- Land ---------- */

  const landGeometry = new THREE.PlaneGeometry(ROAD_LENGTH, 210, 288, 70).rotateX(-Math.PI / 2).translate(ROAD_LENGTH / 2 - 100, 0, -65).toNonIndexed();
  const land = landGeometry.attributes.position;
  const shade = new Float32Array(land.count * 3);
  for (let i = 0; i < land.count; i++) land.setY(i, terrain(land.getX(i), land.getZ(i)) - 0.02);
  for (let i = 0; i < land.count; i += 3) {
    const x = (land.getX(i) + land.getX(i + 1) + land.getX(i + 2)) / 3;
    const z = (land.getZ(i) + land.getZ(i + 1) + land.getZ(i + 2)) / 3;
    // Patchwork fields far off, quiet pasture up close.
    const field = z < -18 ? 0.74 + rand(Math.floor(x / 26) * 7 + Math.floor(z / 15)) * 0.5 : 1;
    const value = field * (0.97 + rand(i) * 0.06);
    for (let j = 0; j < 9; j += 3) shade.set([value * (z < -18 ? 1.05 : 1), value, value * 0.92], i * 3 + j);
  }
  landGeometry.setAttribute('color', new THREE.BufferAttribute(shade, 3));
  landGeometry.computeVertexNormals();
  const landMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const ground = new THREE.Mesh(landGeometry, landMaterial);
  ground.receiveShadow = true;
  scene.add(ground);

  const matrix = new THREE.Object3D();
  const scatter = (count: number, geometry: THREE.BufferGeometry, material: THREE.Material, place: (i: number) => void) => {
    const instances = new THREE.InstancedMesh(geometry, material, count);
    for (let i = 0; i < count; i++) {
      place(i);
      matrix.updateMatrix();
      instances.setMatrixAt(i, matrix.matrix);
    }
    instances.frustumCulled = false;
    scene.add(instances);
    return instances;
  };
  const roadX = (n: number) => -90 + rand(n) * (ROAD_LENGTH - 30);

  const treeMaterial = new THREE.MeshLambertMaterial({ flatShading: true });
  scatter(620, new THREE.IcosahedronGeometry(1.5, 1), treeMaterial, (i) => {
    const row = i % 3;
    const x = row ? roadX(i) : Math.round(roadX(i) / 26) * 26 + rand(i + 2) * 2;
    const z = -24 - rand(i + 900) ** 1.4 * 95;
    const s = 0.7 + rand(i + 50) * 1.3;
    matrix.position.set(x, terrain(x, z) + s * 1.2, z);
    matrix.rotation.set(0, i, 0);
    matrix.scale.set(s, s * (1 + rand(i + 4) * 0.7), s);
  });
  const grassMaterial = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  const blade = new THREE.ConeGeometry(0.09, 0.6, 3).translate(0, 0.25, 0);
  scatter(small ? 6000 : 16500, blade, grassMaterial, (i) => {
    matrix.position.set(roadX(i), 0, 24 - rand(i + 7000) * 40);
    matrix.rotation.set((rand(i) - 0.5) * 0.6, i, (rand(i + 1) - 0.5) * 0.6);
    matrix.scale.setScalar(0.35 + rand(i + 3) * 0.55);
  });
  const wood = new THREE.MeshLambertMaterial({ color: '#8a6b4c', flatShading: true });
  const posts = ROAD_LENGTH / 4;
  scatter(posts, new THREE.BoxGeometry(0.22, 1.7, 0.22), wood, (i) => {
    matrix.position.set(-100 + i * 4, 0.75, -15);
    matrix.rotation.set(0, 0, (rand(i) - 0.5) * 0.1);
    matrix.scale.setScalar(1);
  });
  for (const y of [0.7, 1.3]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(ROAD_LENGTH, 0.12, 0.08), wood);
    rail.position.set(ROAD_LENGTH / 2 - 100, y, -14.86);
    scene.add(rail);
  }

  const farm = barn();
  farm.position.set(small ? -9 : -19, 0, -17);
  farm.rotation.y = 0.5;
  const farmSilo = silo();
  farmSilo.position.set(small ? -14 : -25, 0, -21);
  const { stops, points } = createStops(small);
  const hero = new THREE.Group();
  hero.add(farm, farmSilo);
  const groups = new Map<StopId, THREE.Object3D>([['hero', hero]]);
  for (const [id, stop] of Object.entries(stops)) {
    stop.object.position.x += views[id as StopId].x;
    groups.set(id as StopId, stop.object);
  }
  scene.add(...groups.values());

  /* ---------- Things that can be lifted ---------- */

  const bodies: Body[] = [];
  const letterMaterial = new THREE.MeshLambertMaterial();
  const letters: { body: Body; row: number; offset: number; width: number }[] = [];
  ['NATHAN', 'WANG'].forEach((word, row) => {
    let offset = 0;
    for (const char of word) {
      const { geometry, width } = letterGeometry(char);
      const object = new THREE.Mesh(geometry, letterMaterial);
      object.castShadow = object.receiveShadow = true;
      const body: Body = { object, home: new THREE.Vector3(), velocity: new THREE.Vector3(), spin: new THREE.Vector3(), heading: 0, radius: 1.4, isCow: false, away: 0 };
      letters.push({ body, row, offset: offset + width / 2, width });
      bodies.push(body);
      hero.add(object);
      offset += width;
    }
  });
  const rowWidth = [0, 1].map((row) => letters.filter((l) => l.row === row).reduce((sum, l) => sum + l.width, 0));

  const herd = [[-13, 6, 0.3], [-8.5, 5.5, 2.6], [2.5, 4.5, 0.5], [9, 6, 2.9], [14, 4, 2.2], [-15, -5, 0], [12, -6, 2.7], [1, -8, 0.4]];
  herd.forEach(([x, z, heading]) => {
    const object = cow();
    const chute = parachute();
    chute.visible = false;
    object.add(chute);
    const squeeze = small ? 0.27 : 1;
    const body: Body = { object, home: new THREE.Vector3(x * squeeze, 0, z), velocity: new THREE.Vector3(), spin: new THREE.Vector3(), heading, radius: 2.1, isCow: true, away: 0, chute };
    object.position.copy(body.home);
    object.rotation.y = heading;
    bodies.push(body);
    hero.add(object);
  });

  /** One line on wide screens, two stacked rows on tall ones. */
  const layoutLetters = (aspect: number) => {
    const stacked = aspect < 1.15;
    const visibleWidth = 2 * 35 * Math.tan(THREE.MathUtils.degToRad(17.5)) * aspect;
    const gap = 0.55;
    const total = stacked ? Math.max(...rowWidth) : rowWidth[0] + rowWidth[1] + gap;
    const scale = Math.min((visibleWidth * (stacked ? 0.86 : 0.8)) / total, 4.6);
    for (const { body, row, offset } of letters) {
      const x = stacked ? offset - rowWidth[row] / 2 : offset + (row ? rowWidth[0] + gap : 0) - total / 2;
      body.home.set(x * scale, 0, stacked ? (row ? 4 : -2.5) : 0);
      if (stacked && !row) body.home.y = scale * 1.5;
      body.object.scale.set(scale, scale * 1.35, scale * 1.1);
      body.object.position.copy(body.home);
      body.object.rotation.set(0, 0, 0);
      body.velocity.set(0, 0, 0);
    }
  };

  /* ---------- The ship ---------- */

  const { ship, pilot, bulbs, hatch } = ufo();
  scene.add(ship);
  const beamUniforms = { tint: { value: colors.beam }, alpha: { value: 0 }, time: { value: 0 } };
  const beamMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: beamUniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform vec3 tint; uniform float alpha; uniform float time; varying vec2 vUv;
      void main(){
        float rings = 0.78 + 0.22 * smoothstep(0.35, 0.65, abs(fract(vUv.y * 7.0 - time * 1.3) - 0.5) * 2.0);
        gl_FragColor = vec4(tint, alpha * rings * mix(0.28, 0.95, pow(vUv.y, 1.6)));
        #include <colorspace_fragment>
      }`
  });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 1, 1, 40, 1, true).translate(0, -0.5, 0), beamMaterial);
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })
  );
  const spot = new THREE.SpotLight('#fff', 0, 40, 0.34, 0.5, 1.4);
  scene.add(cone, pool, spot, spot.target);

  /* ---------- Scroll to camera ---------- */

  let anchors: { center: number; view: StopView }[] = [];
  let covers: HTMLElement[] = [];
  const measure = () => {
    anchors = [...document.querySelectorAll<HTMLElement>('[data-stop]')].map((element) => {
      const rect = element.getBoundingClientRect();
      return { center: rect.top + scrollY + rect.height / 2, view: views[element.dataset.stop as StopId] };
    });
    covers = [...document.querySelectorAll<HTMLElement>('[data-cover]')];
  };

  const scrollTarget = () => {
    const middle = scrollY + innerHeight / 2;
    if (!anchors.length || middle <= anchors[0].center) return 0;
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i].center;
      const b = anchors[i + 1].center;
      // Hold on each landmark, travel in between.
      if (middle < b) return i + smoothstep((middle - a) / (b - a), 0.28, 0.78);
    }
    return anchors.length - 1;
  };

  let progress = 0;
  const frame = { x: 0, camera: new THREE.Vector3(), look: new THREE.Vector3(), ufo: new THREE.Vector3(), beam: 0, scale: 1, travel: 0, shift: 0, hero: 1 };
  const resolveFrame = (portrait: boolean) => {
    const index = clamp(Math.floor(progress), 0, Math.max(0, anchors.length - 1));
    const a = anchors[index]?.view ?? views.hero;
    const b = anchors[index + 1]?.view ?? a;
    const k = progress - index;
    const mix = (pick: (v: StopView) => number) => lerp(pick(a), pick(b), k);
    const travel = Math.sin(k * Math.PI);
    frame.x = mix((v) => v.x);
    // Narrow screens stand further back to fit the same landmark.
    const pull = (v: StopView) => (portrait ? (v === views.hero ? 1 : v === views.excel ? 1.85 : 1.5) : 1);
    frame.camera.set(mix((v) => v.x + v.camera[0]), mix((v) => v.camera[1] + (portrait && v === views.hero ? 4 : 0)) + travel * 5, mix((v) => v.camera[2] * pull(v)) + travel * 8);
    frame.look.set(mix((v) => v.x + v.look[0]), mix((v) => v.look[1]), mix((v) => v.look[2]));
    frame.ufo.set(mix((v) => v.x + v.ufo[0]), mix((v) => v.ufo[1] - (portrait && v === views.hero ? 2.8 : 0)) + travel * 2, mix((v) => v.ufo[2]) + travel * 4);
    frame.beam = mix((v) => v.beam) * (1 - travel);
    frame.scale = mix((v) => v.scale);
    frame.travel = travel;
    frame.shift = mix((v) => v.side);
    frame.hero = clamp(1 - Math.abs(progress), 0, 1);
    const near = k < 0.5 ? a : b;
    return near;
  };

  /* ---------- Pointer ---------- */

  const pointer = new THREE.Vector2();
  let pointerUntil = 0;
  const raycaster = new THREE.Raycaster();
  const heroPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const aim = new THREE.Vector3(0, 0, 3);
  let time = 0;
  const onPointer = (event: PointerEvent) => {
    // A finger that is scrolling should not steer; a tap should.
    if (event.pointerType !== 'mouse' && event.type === 'pointermove') return;
    pointer.set((event.clientX / innerWidth) * 2 - 1, 1 - (event.clientY / innerHeight) * 2);
    pointerUntil = time + 5;
  };

  let quarry: Body | null = null;
  let quarrySince = 0;
  let requested = false;
  const pickCow = () => {
    const available = bodies.filter((b) => b.isCow && !b.away && !b.chute?.visible && b !== quarry && b.home.z > -4);
    quarry = available.sort((p, q) => Math.abs(p.object.position.x - ship.position.x) - Math.abs(q.object.position.x - ship.position.x))[requested ? 0 : Math.floor(available.length / 2)] ?? null;
    quarrySince = time;
  };

  /* ---------- Simulation ---------- */

  let abducted = 0;
  const shipVelocity = new THREE.Vector3();
  const previous = new THREE.Vector3();
  const goal = new THREE.Vector3();

  const steer = (dt: number) => {
    goal.copy(frame.ufo);
    const steering = frame.hero > 0.75;
    if (steering) {
      if (!requested && time < pointerUntil) {
        raycaster.setFromCamera(pointer, camera);
        if (raycaster.ray.intersectPlane(heroPlane, aim)) {
          const reach = Math.min(17, 11.5 * camera.aspect);
          goal.x = clamp(aim.x, -reach, reach);
          // Low on the screen reaches into the foreground, where the cows are.
          goal.z = clamp(6.5 - aim.y * 1.1, -3, 7.5);
        }
        quarry = null;
      } else {
        if (!quarry || quarry.away || time - quarrySince > 7) {
          pickCow();
        }
        if (quarry) {
          goal.x = quarry.object.position.x;
          goal.z = quarry.object.position.z;
        }
      }
    }
    if (anchors[Math.round(progress)]?.view === views.exact) goal.x += exactBeamX(time) * (1 - frame.travel);
    goal.y += Math.sin(time * 1.6) * 0.25;
    goal.x += Math.sin(time * 0.9) * 0.2;

    previous.copy(ship.position);
    const rate = steering ? 3.4 : 5;
    ship.position.set(damp(ship.position.x, goal.x, rate, dt), damp(ship.position.y, goal.y, rate, dt), damp(ship.position.z, goal.z, rate, dt));
    shipVelocity.copy(ship.position).sub(previous).divideScalar(Math.max(dt, 0.001));
    ship.rotation.z = damp(ship.rotation.z, clamp(-shipVelocity.x * 0.025, -0.5, 0.5), 6, dt);
    ship.rotation.x = damp(ship.rotation.x, clamp(shipVelocity.z * 0.025, -0.4, 0.4), 6, dt);
    pilot.rotation.y = -Math.PI / 2 + clamp(shipVelocity.x * 0.05, -1, 1);
  };

  const beamRadius = 2.7;
  const simulate = (dt: number) => {
    const active = beamUniforms.alpha.value > values.beamAlpha * 0.5 && frame.hero > 0.6;
    for (const body of bodies) {
      const { object, velocity, spin, home, isCow } = body;
      const p = object.position;
      if (body.away) {
        body.away -= dt;
        if (body.away <= 0) {
          body.away = 0;
          object.visible = body.chute!.visible = true;
          object.scale.setScalar(1);
          p.set(home.x, 20, home.z);
          velocity.set(0, 0, 0);
          object.rotation.set(0, body.heading, 0);
        }
        continue;
      }
      const dx = ship.position.x - p.x;
      const dz = ship.position.z - p.z;
      const falling = body.chute?.visible;
      const caught = active && !falling && Math.hypot(dx, dz) < beamRadius + (isCow ? 0.2 : 0.4) && p.y < ship.position.y;
      if (caught) {
        const top = isCow ? ship.position.y + 1 : home.y + (small ? 1.4 : 3.4);
        velocity.y += ((top - p.y) * (isCow ? 1.7 : 3) - velocity.y * 1.5) * dt;
        const pull = isCow ? 5 : 0.6;
        velocity.x += (dx * pull - velocity.x * 2) * dt;
        velocity.z += (dz * pull - velocity.z * 2) * dt;
        const twist = isCow ? 1.6 : 0.5;
        spin.x += (Math.sin(time + home.x) * twist - spin.x) * dt * 2;
        spin.y += (Math.cos(time * 0.7 + home.x) * twist - spin.y) * dt * 2;
        spin.z += (Math.sin(time * 0.8 + home.x * 2) * twist - spin.z) * dt * 2;
        if (isCow) {
          const near = clamp((ship.position.y - 0.8 - p.y) / 3, 0.12, 1);
          object.scale.setScalar(near);
          if (near < 0.4) {
            object.visible = false;
            body.away = 2.5;
            requested = false;
            quarry = null;
            onAbduct(++abducted);
            hatch.scale.setScalar(1.6);
            continue;
          }
        }
      } else {
        velocity.y = falling ? damp(velocity.y, -3.2, 4, dt) : velocity.y - 22 * dt;
        if (isCow) object.scale.setScalar(damp(object.scale.x, 1, 8, dt));
      }
      p.addScaledVector(velocity, dt);
      const airborne = p.y > home.y + 0.02;
      if (p.y <= home.y) {
        p.y = home.y;
        velocity.y = velocity.y < -3 ? -velocity.y * 0.32 : 0;
        velocity.x *= 0.6;
        velocity.z *= 0.6;
        if (falling) body.chute!.visible = false;
      }
      if (airborne) {
        object.rotation.x += spin.x * dt;
        object.rotation.y += spin.y * dt;
        object.rotation.z += spin.z * dt;
      }
      if (!caught) {
        // Shake it off and wander home.
        const settle = airborne ? 2 : 7;
        const upright = (angle: number, target: number) => damp(Math.atan2(Math.sin(angle - target), Math.cos(angle - target)) + target, target, settle, dt);
        const sway = isCow ? Math.sin(time * 0.35 + home.z) * 0.5 : 0;
        object.rotation.set(upright(object.rotation.x, 0), upright(object.rotation.y, body.heading + sway), upright(object.rotation.z, 0));
        spin.multiplyScalar(Math.exp(-3 * dt));
        const drift = isCow ? 0.5 : airborne ? 1.5 : 3;
        const wander = isCow ? Math.sin(time * 0.17 + home.x * 3) * 1.2 : 0;
        p.x = damp(p.x, home.x + wander, drift, dt);
        p.z = damp(p.z, home.z, drift, dt);
      }
    }
  };

  /* ---------- Frame ---------- */

  const applyPalette = (rate: number, dt: number) => {
    const target = palettes[currentTimeTheme()];
    const k = 1 - Math.exp(-rate * dt);
    for (const key in colors) colors[key as ColorKey].lerp(target.colors[key as ColorKey], k);
    for (const key in values) values[key as ValueKey] = lerp(values[key as ValueKey], target.values[key as ValueKey], k);
    (scene.fog as THREE.Fog).color.copy(colors.horizon).lerp(colors.hill, 0.45);
    landMaterial.color.copy(colors.ground);
    grassMaterial.color.copy(colors.ground).multiplyScalar(0.85);
    treeMaterial.color.copy(colors.tree);
    letterMaterial.color.copy(colors.letter);
    // The front faces are in shade; keep the name bright enough to read.
    letterMaterial.emissive.copy(colors.letter).multiplyScalar(0.22 + values.stars * 0.22);
    ambient.color.copy(colors.ambientSky);
    ambient.groundColor.copy(colors.ambientGround);
    ambient.intensity = values.ambientPower;
    sun.color.copy(colors.sun);
    sun.intensity = values.sunPower;
    skyUniforms.sunHeight.value = values.sunHeight;
    skyUniforms.stars.value = values.stars;
    points.uniforms.stars.value = values.stars;
    spot.color.copy(colors.beam);
    (pool.material as THREE.MeshBasicMaterial).color.copy(colors.beam);
  };

  const place = (dt: number) => {
    const portrait = camera.aspect < 0.9;
    const target = scrollTarget();
    progress = reducedMotion ? target : damp(progress, target, 4.5, dt);
    if (Math.abs(progress - target) < 0.0005) progress = target;
    const near = resolveFrame(portrait);

    camera.position.copy(frame.camera);
    if (!reducedMotion && !coarse) {
      camera.position.x += pointer.x * 0.9;
      camera.position.y += pointer.y * 0.4;
    }
    camera.lookAt(frame.look);
    const w = innerWidth;
    const h = canvas.clientHeight;
    // Slide the picture out from behind the text panel.
    camera.setViewOffset(w, h, portrait ? 0 : -w * 0.2 * frame.shift, portrait ? h * (0.2 * Math.abs(frame.shift) + 0.2 * frame.hero) : 0, w, h);
    sky.position.copy(camera.position);
    sun.position.set(frame.x + 16, 34, 22);
    sun.target.position.set(frame.x, 2, 0);

    for (const [id, object] of groups) object.visible = Math.abs(views[id].x - frame.x) < 62;

    if (reducedMotion) ship.position.copy(frame.ufo);
    else steer(dt);
    ship.scale.setScalar(frame.scale);

    const strength = frame.beam * values.beamAlpha;
    beamUniforms.alpha.value = reducedMotion ? strength : damp(beamUniforms.alpha.value, strength, 7, dt);
    beamUniforms.time.value = time;
    const lit = beamUniforms.alpha.value / values.beamAlpha;
    const height = ship.position.y - 0.5 * frame.scale;
    cone.visible = pool.visible = lit > 0.02;
    cone.position.set(ship.position.x, height, ship.position.z);
    cone.scale.set(beamRadius * frame.scale, height - 0.05, beamRadius * frame.scale);
    pool.position.set(ship.position.x, 0.06, ship.position.z);
    pool.scale.setScalar(beamRadius * frame.scale);
    (pool.material as THREE.MeshBasicMaterial).opacity = lit * values.beamAlpha * 0.75;
    spot.position.set(ship.position.x, height, ship.position.z);
    spot.target.position.set(ship.position.x, 0, ship.position.z);
    spot.intensity = lit * values.spot;
    hatch.scale.setScalar(damp(hatch.scale.x, 1, 4, dt));
    bulbs.forEach((bulb, i) => bulb.color.set((i + Math.floor(time * 6)) % 3 ? '#8a5a2a' : '#fff0a8'));

    stops[(Object.keys(views) as StopId[]).find((id) => views[id] === near)!]?.update?.(time);
  };

  const covered = () =>
    covers.some((element) => {
      const rect = element.getBoundingClientRect();
      return rect.top <= 0 && rect.bottom >= innerHeight;
    });

  const resize = () => {
    const w = innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    points.uniforms.size.value = pixelRatio * (h / 900);
    const aspect = w / h;
    if (Math.abs(aspect - camera.aspect) > 0.001) {
      camera.aspect = aspect;
      layoutLetters(aspect);
    }
    camera.updateProjectionMatrix();
    measure();
  };

  let raf = 0;
  let last = performance.now();
  let slow = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const elapsed = (now - last) / 1000;
    last = now;
    if (covered()) return;
    const dt = Math.min(elapsed, 0.05);
    time += dt;
    applyPalette(2.6, dt);
    place(dt);
    if (frame.hero > 0.05) simulate(dt);
    renderer.render(scene, camera);

    // Trade sharpness for smoothness on slower machines.
    slow = elapsed > 0.028 && elapsed < 0.2 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 45 && pixelRatio > 0.8) {
      pixelRatio = Math.max(0.75, pixelRatio * 0.75);
      slow = 0;
      resize();
    }
  };

  /** With reduced motion the scene is a set of stills: one frame per scroll or theme change. */
  const still = () => {
    applyPalette(1000, 1);
    place(1);
    renderer.render(scene, camera);
  };
  let queued = 0;
  const queueStill = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(still);
  };
  const onResize = () => {
    resize();
    if (reducedMotion) queueStill();
  };

  resize();
  progress = scrollTarget();
  resolveFrame(camera.aspect < 0.9);
  ship.position.copy(frame.ufo);
  applyPalette(1000, 1);
  const observer = new ResizeObserver(onResize);
  observer.observe(document.body);
  addEventListener('resize', onResize);
  let unsubscribe = () => {};
  if (reducedMotion) {
    time = 5.5;
    // Pose one cow halfway up the beam.
    const lifted = bodies.find((b) => b.isCow && b.home.z > 5)!;
    lifted.object.position.set(0, 5.6, 5);
    lifted.object.rotation.set(0.3, 0.5, 0.35);
    views.hero.ufo[2] = 5;
    addEventListener('scroll', queueStill, { passive: true });
    unsubscribe = subscribeTimeTheme(queueStill);
    still();
  } else {
    addEventListener('pointermove', onPointer, { passive: true });
    addEventListener('pointerdown', onPointer, { passive: true });
    raf = requestAnimationFrame(tick);
  }

  return {
    abduct: () => {
      pointerUntil = 0;
      requested = true;
      pickCow();
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(queued);
      observer.disconnect();
      unsubscribe();
      removeEventListener('resize', onResize);
      removeEventListener('scroll', queueStill);
      removeEventListener('pointermove', onPointer);
      removeEventListener('pointerdown', onPointer);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) object.geometry.dispose();
      });
      renderer.dispose();
    }
  };
};
