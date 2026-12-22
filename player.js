import * as THREE from 'three';

const HIP = 0.92, STEP = 0.4, RADIUS = 0.28;
const geos = new Map(), mats = new Map();
const cached = (map, key, make) => map.get(key) || map.set(key, make()).get(key);

const mat = (color) => cached(mats, color, () =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide }));
const ball = () => cached(geos, 'ball', () => new THREE.SphereGeometry(1, 20, 14));
const capsule = () => cached(geos, 'cap', () => new THREE.CapsuleGeometry(1, 1, 6, 12));
// Tapered tube hanging downwards from its pivot
const tube = (top, bottom, len, open = false) => cached(geos, `t${top},${bottom},${len},${open}`, () =>
  new THREE.CylinderGeometry(top, bottom, len, 14, 1, open).translate(0, -len / 2, 0));
const torsoGeo = () => cached(geos, 'torso', () => new THREE.LatheGeometry(
  [[0, -0.04], [0.15, 0], [0.135, 0.15], [0.17, 0.35], [0.19, 0.45], [0.15, 0.52], [0.05, 0.57]]
    .map(([r, y]) => new THREE.Vector2(r, y)), 20));

function part(parent, geometry, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geometry, mat(color));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  parent.add(m);
  return m;
}
const joint = (parent, x, y, z) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
};

// outfit: 'shirt' | 'panjabi' | 'saree' | 'salwar' | 'student'
export function createHuman({ outfit = 'shirt', top = 0x2e74c9, bottom = 0x2b2f3a,
  skin = 0xb9805a, hair = 0x17110d, height = 1 } = {}) {
  const root = new THREE.Group();
  const female = outfit === 'saree' || outfit === 'salwar';
  const legColor = outfit === 'saree' ? top : bottom;
  const hips = joint(root, 0, HIP, 0);

  part(hips, ball(), legColor, 0, 0, 0, 0.155, 0.11, 0.11);
  const torso = part(hips, torsoGeo(), top, 0, 0, 0, female ? 0.92 : 1, 1, 0.66);
  torso.castShadow = true;
  part(hips, tube(0.05, 0.058, 0.11), skin, 0, 0.64, 0);

  const head = joint(hips, 0, 0.73, 0);
  part(head, ball(), skin, 0, 0, 0, 0.105, 0.128, 0.11);
  for (const s of [-1, 1]) {
    part(head, ball(), 0x1b1210, s * 0.038, 0.012, 0.1, 0.012, 0.009, 0.008);
    part(head, ball(), skin, s * 0.105, 0, 0, 0.018, 0.03, 0.018);
  }
  part(head, ball(), skin, 0, -0.018, 0.108, 0.018, 0.028, 0.022);
  part(head, ball(), 0x7a3b35, 0, -0.058, 0.096, 0.034, 0.008, 0.012);
  const cap = cached(geos, 'hair', () => new THREE.SphereGeometry(1, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.55));
  part(head, cap, hair, 0, 0.012, -0.006, 0.115, 0.138, 0.12).rotation.x = -0.42;
  if (female) {
    part(head, ball(), hair, 0, -0.03, -0.11, 0.07, 0.07, 0.055);
    part(head, capsule(), hair, 0, -0.07, -0.07, 0.07, 0.05, 0.04);
  }

  const arms = [], legs = [];
  const sleeve = outfit === 'panjabi' ? 0.27 : 0.14;
  for (const s of [-1, 1]) {
    const shoulder = joint(hips, s * (female ? 0.19 : 0.215), 0.47, 0);
    shoulder.rotation.z = s * 0.07;
    part(shoulder, ball(), top, 0, 0, 0, 0.065, 0.065, 0.065);
    part(shoulder, tube(0.056, 0.042, 0.28), skin);
    part(shoulder, tube(0.063, 0.05, sleeve), top);
    const elbow = joint(shoulder, 0, -0.28, 0);
    part(elbow, ball(), outfit === 'panjabi' ? top : skin, 0, 0, 0, 0.043, 0.043, 0.043);
    part(elbow, tube(0.042, 0.03, 0.25), outfit === 'panjabi' ? top : skin);
    part(elbow, ball(), skin, 0, -0.29, 0, 0.032, 0.055, 0.022);
    arms.push({ shoulder, elbow });

    const hip = joint(hips, s * 0.085, 0, 0);
    part(hip, tube(0.085, 0.058, 0.43), legColor).castShadow = true;
    const knee = joint(hip, 0, -0.43, 0);
    part(knee, ball(), legColor, 0, 0, 0, 0.059, 0.059, 0.059);
    part(knee, tube(0.058, 0.04, 0.42), legColor);
    part(knee, capsule(), 0x1c1815, 0, -0.45, 0.045, 0.055, 0.07, 0.042).rotation.x = Math.PI / 2;
    legs.push({ hip, knee });
  }

  let skirt = null;
  const skirtLength = { panjabi: 0.45, salwar: 0.48, saree: 0.86 }[outfit];
  if (skirtLength) {
    skirt = part(hips, tube(0.145, outfit === 'saree' ? 0.2 : 0.21, 1, true), top, 0, 0.05, 0, 1, skirtLength, 0.72);
  }
  if (female) { // saree anchal or orna, draped over the left shoulder
    const curve = new THREE.CatmullRomCurve3([[-0.14, 0.03, 0.08], [-0.02, 0.27, 0.125],
      [0.13, 0.54, 0.04], [0.13, 0.38, -0.13], [0.11, 0.05, -0.14]].map((p) => new THREE.Vector3(...p)));
    part(hips, cached(geos, 'orna', () => new THREE.TubeGeometry(curve, 24, 0.035, 8)), bottom);
  }
  if (outfit === 'student') part(hips, capsule(), 0x8c2f39, 0, 0.29, -0.17, 0.12, 0.13, 0.075);

  root.scale.setScalar(height);
  root.userData = { hips, head, arms, legs, skirt, skirtLength, phase: Math.random() * 6 };
  return root;
}

// state: 'walk' (speed 0 = idle) | 'jump' | 'sit' | 'drive'
export function animateHuman(human, state, speed = 0, dt = 0) {
  const d = human.userData;
  const run = speed > 3;
  d.phase += speed * dt * (run ? 2.4 : 3.6);
  const seated = state === 'sit' || state === 'drive';
  const k = dt ? Math.min(1, dt * 14) : 1;
  const ease = (obj, value) => { obj.rotation.x += (value - obj.rotation.x) * k; };
  const swing = seated ? 0 : Math.min(speed / 1.5, 1) * (run ? 0.85 : 0.5);

  for (let i = 0; i < 2; i++) {
    const p = d.phase + i * Math.PI;
    let hip = -Math.sin(p) * swing;
    let knee = Math.max(0, Math.cos(p)) * swing * (run ? 2 : 1.3);
    let shoulder = Math.sin(p) * swing * 0.8;
    let elbow = run ? -1.3 : -0.15;
    if (seated) {
      hip = -1.45; knee = 1.4;
      shoulder = state === 'drive' ? -0.85 : -0.3;
      elbow = state === 'drive' ? -0.55 : -0.9;
    } else if (state === 'jump') {
      hip = i ? -0.2 : -0.7; knee = 0.9; shoulder = -1; elbow = -0.6;
    }
    ease(d.legs[i].hip, hip);
    ease(d.legs[i].knee, knee);
    ease(d.arms[i].shoulder, shoulder);
    ease(d.arms[i].elbow, elbow);
  }
  d.hips.position.y = HIP + (seated ? 0 : Math.abs(Math.sin(d.phase)) * swing * 0.05);
  if (d.skirt) d.skirt.scale.y = seated ? 0.2 : d.skirtLength;
}

// The seat object marks where the hips rest. Also used for drivers and passengers
export function seatHuman(human, seat, pose = 'sit') {
  seat.add(human);
  human.position.set(0, -HIP * human.scale.y, 0);
  human.rotation.set(0, 0, 0);
  animateHuman(human, pose);
}

export function randomOutfit(i) {
  const outfit = ['panjabi', 'saree', 'shirt', 'salwar', 'student'][i % 5];
  const colors = [0xd9483b, 0x0f9d8a, 0xf0a81c, 0x5b4bb7, 0xc93b78, 0x2e74c9, 0x4c8c3f, 0xe8e4da];
  const c = (n) => colors[n % colors.length];
  return {
    outfit,
    top: outfit === 'student' ? 0xf2f2ee : c(i * 3),
    bottom: outfit === 'saree' || outfit === 'salwar' ? c(i * 3 + 2) : outfit === 'panjabi' ? 0xeeeae0 : 0x27324a,
    skin: [0xb9805a, 0xa66c48, 0xc99470][i % 3],
    height: (outfit === 'student' ? 0.88 : 0.95) + (i % 4) * 0.025,
  };
}

// routes: [{ points: THREE.Vector3[], loop: boolean }] from map.js (footpaths and crossings)
export class Crowd {
  constructor(scene, routes, count = 24) {
    this.list = Array.from({ length: count }, (_, i) => {
      const route = routes[i % routes.length];
      const mesh = createHuman(randomOutfit(i));
      const at = (i * 7) % route.points.length;
      const offset = new THREE.Vector3(((i % 3) - 1) * 0.55, 0, ((i % 5) - 2) * 0.35);
      mesh.position.copy(route.points[at]).add(offset);
      scene.add(mesh);
      return { mesh, route, offset, target: at, dir: i % 2 ? 1 : -1, speed: 0.9 + (i % 4) * 0.18 };
    });
    this.goal = new THREE.Vector3();
  }

  update(dt, playerPosition, camera) {
    for (const n of this.list) {
      const { points, loop } = n.route;
      const pos = n.mesh.position;
      this.goal.copy(points[n.target]).add(n.offset).sub(pos);
      const distance = this.goal.length();
      if (distance < 0.3) {
        let next = n.target + n.dir;
        if (loop) next = (next + points.length) % points.length;
        else if (next < 0 || next >= points.length) { n.dir *= -1; next = n.target + n.dir; }
        n.target = Math.max(0, Math.min(points.length - 1, next));
      }
      const speed = pos.distanceToSquared(playerPosition) < 0.8 || distance < 0.01 ? 0 : n.speed;
      if (speed) {
        pos.addScaledVector(this.goal, Math.min(1, (speed * dt) / distance));
        n.mesh.rotation.y = Math.atan2(this.goal.x, this.goal.z);
      }
      n.mesh.visible = pos.distanceToSquared(camera.position) < 8100;
      if (n.mesh.visible) animateHuman(n.mesh, 'walk', speed, dt);
    }
  }
}

const overlaps = (b, x, z) =>
  x + RADIUS > b.min.x && x - RADIUS < b.max.x && z + RADIUS > b.min.z && z - RADIUS < b.max.z;
const blocked = (x, y, z, boxes) =>
  boxes.some((b) => overlaps(b, x, z) && b.max.y > y + STEP && b.min.y < y + 1.7);

export const CAMERA_MODES = ['কাছের ক্যামেরা', 'দূরের ক্যামেরা', 'চোখের ভিউ', 'উপরের ভিউ'];

export class Player {
  constructor(scene, camera, canvas, audio) {
    Object.assign(this, { scene, camera, audio });
    this.mesh = createHuman({ outfit: 'shirt', top: 0x1f7ad6 });
    this.mesh.traverse((o) => { o.castShadow = o.isMesh; });
    scene.add(this.mesh);
    this.position = this.mesh.position;
    this.input = { x: 0, z: 0, sprint: false, jump: false };
    this.vehicle = null;
    this.mode = 0;
    this.sensitivity = 1;
    this.yaw = 0;
    this.pitch = 0.25;
    this.vy = 0;
    this.lastDrag = 0;
    this.v = [0, 1, 2].map(() => new THREE.Vector3());
    this.ray = new THREE.Ray();

    let drag = null;
    canvas.addEventListener('pointerdown', (e) => {
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      this.yaw -= (e.clientX - drag.x) * 0.006 * this.sensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - drag.y) * 0.004 * this.sensitivity, -0.5, 1.2);
      drag.x = e.clientX;
      drag.y = e.clientY;
      this.lastDrag = performance.now();
    });
    const end = (e) => { if (drag?.id === e.pointerId) drag = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  }

  cycleCamera() {
    this.mode = (this.mode + 1) % CAMERA_MODES.length;
    return CAMERA_MODES[this.mode];
  }

  // vehicle: { group, type, speed, driverSeat, driver, playerControlled } from vehicles.js
  enter(vehicle) {
    this.vehicle = vehicle;
    vehicle.playerControlled = true;
    if (vehicle.driver) vehicle.driver.visible = false;
    seatHuman(this.mesh, vehicle.driverSeat, 'drive');
    this.yaw = vehicle.group.rotation.y;
    document.body.classList.add('driving');
  }

  exit(boxes) {
    const v = this.vehicle;
    if (!v) return;
    const { x, z } = v.group.position, h = v.group.rotation.y;
    const gap = v.type === 'bus' ? 2.3 : 1.5;
    const side = [1, -1].find((s) => !blocked(x + Math.cos(h) * gap * s, 0, z - Math.sin(h) * gap * s, boxes));
    if (!side) return; // no room on either side: stay seated
    this.scene.add(this.mesh);
    this.position.set(x + Math.cos(h) * gap * side, 0, z - Math.sin(h) * gap * side);
    v.playerControlled = false;
    v.speed = 0;
    if (v.driver) v.driver.visible = true;
    this.vehicle = null;
    this.audio.engine(null);
    document.body.classList.remove('driving');
  }

  update(dt, boxes) {
    if (!this.vehicle) this.walk(dt, boxes);
    this.updateCamera(dt, boxes);
  }

  walk(dt, boxes) {
    const { x: ix, z: iz, sprint, jump } = this.input;
    const p = this.position;
    const amount = Math.min(1, Math.hypot(ix, iz));
    const speed = amount * (sprint ? 6 : 2.4);
    if (amount > 0.05) {
      const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
      const dx = (s * iz - c * ix) / amount, dz = (c * iz + s * ix) / amount;
      const nx = p.x + dx * speed * dt, nz = p.z + dz * speed * dt;
      if (!blocked(nx, p.y, p.z, boxes)) p.x = nx;
      if (!blocked(p.x, p.y, nz, boxes)) p.z = nz;
      const turn = Math.atan2(dx, dz) - this.mesh.rotation.y;
      this.mesh.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 12);
    }

    let ground = 0;
    for (const b of boxes) {
      if (overlaps(b, p.x, p.z) && b.max.y <= p.y + STEP && b.max.y > ground) ground = b.max.y;
    }
    let grounded = p.y <= ground + 0.02;
    if (jump && grounded) { this.vy = 6; grounded = false; }
    this.input.jump = false;
    this.vy -= 18 * dt;
    p.y += this.vy * dt;
    if (p.y <= ground) { p.y = ground; this.vy = 0; }

    const before = Math.floor(this.mesh.userData.phase / Math.PI);
    animateHuman(this.mesh, p.y > ground + 0.05 ? 'jump' : 'walk', speed, dt);
    if (grounded && speed && before !== Math.floor(this.mesh.userData.phase / Math.PI)) this.audio.footstep();
  }

  updateCamera(dt, boxes) {
    const v = this.vehicle;
    const [target, dir, eye] = this.v;
    if (v && performance.now() - this.lastDrag > 1500) {
      const turn = v.group.rotation.y - this.yaw;
      this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 3);
    }
    target.copy(v ? v.group.position : this.position);
    target.y += v ? 1.7 : 1.5;
    const flat = Math.cos(this.pitch);
    dir.set(Math.sin(this.yaw) * flat, -Math.sin(this.pitch), Math.cos(this.yaw) * flat);
    this.mesh.userData.head.visible = this.mode !== 2;

    if (this.mode === 2) {
      this.mesh.updateWorldMatrix(true, true);
      this.mesh.userData.head.getWorldPosition(eye);
      eye.y += 0.03;
      this.camera.position.copy(eye).addScaledVector(dir, 0.1);
      this.camera.lookAt(eye.addScaledVector(dir, 5));
      return;
    }
    if (this.mode === 3) {
      this.camera.position.set(target.x - Math.sin(this.yaw) * 7, target.y + 28, target.z - Math.cos(this.yaw) * 7);
      this.camera.lookAt(target);
      return;
    }

    // Pull the camera in when a wall is between it and the player
    let distance = (this.mode ? 8 : 3.8) * (v ? 1.6 : 1);
    this.ray.origin.copy(target);
    this.ray.direction.copy(dir).negate();
    for (const b of boxes) {
      if (this.ray.intersectBox(b, eye)) distance = Math.min(distance, Math.max(0.6, eye.distanceTo(target) - 0.25));
    }
    this.camera.position.copy(target).addScaledVector(dir, -distance);
    this.camera.position.y = Math.max(0.35, this.camera.position.y);
    this.camera.lookAt(target);
  }
}
