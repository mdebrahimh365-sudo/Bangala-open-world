import * as THREE from 'three';
import { createHuman, randomOutfit, seatHuman } from './player.js';
import { ROAD } from './map.js';

const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.3, ...extra });
const M = {
  tyre: std(0x151515, { roughness: 0.9, metalness: 0 }), rim: std(0xc9ced3, { metalness: 0.8 }),
  dark: std(0x23282e), seat: std(0x5a2f22), cream: std(0xf1ede0),
  auto: std(0xc8342b), cng: std(0x137a3f), bike: std(0x1d4f9c), bus: std(0xe0782a),
  glass: std(0xaad9f5, { transparent: true, opacity: 0.25, depthWrite: false }),
};
// Shared, so main.js can brighten every headlight at night
export const headlight = std(0xfff6d0, { emissive: 0xffe9a0, emissiveIntensity: 0.3 });

const SPEC = {
  auto: { max: 5, half: 1.4, width: 1.5 },
  cng:  { max: 7, half: 1.4, width: 1.5 },
  bike: { max: 10, half: 1.0, width: 0.6 },
  bus:  { max: 6, half: 3.6, width: 2.6 },
};

// Box with rounded edges, centred on its position
function panel(group, w, h, d, material, x, y, z) {
  const b = Math.min(0.08, w / 4, h / 4, d / 4);
  const s = new THREE.Shape();
  const hw = w / 2 - b, hh = h / 2 - b;
  s.moveTo(-hw, -hh); s.lineTo(hw, -hh); s.lineTo(hw, hh); s.lineTo(-hw, hh);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3 });
  geo.translate(0, 0, -(d - 2 * b) / 2);
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  group.add(m);
  return m;
}

function wheel(v, radius, x, z) {
  const w = new THREE.Group();
  w.position.set(x, radius, z);
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.74, radius * 0.26, 10, 24), M.tyre);
  tyre.rotation.y = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, 0.1, 16), M.rim);
  hub.rotation.z = Math.PI / 2;
  const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.12, radius * 0.9, 0.06), M.dark);
  w.add(tyre, hub, spoke);
  v.group.add(w);
  v.wheels.push({ mesh: w, radius });
}

function build(type, index) {
  const group = new THREE.Group();
  const v = { group, type, speed: 0, wheels: [], passengers: [], playerControlled: false, taken: false, wait: 0, ...SPEC[type] };
  const body = M[type];
  const seat = (x, y, z) => {
    const s = new THREE.Object3D();
    s.position.set(x, y, z);
    group.add(s);
    return s;
  };
  const person = (at, n, pose) => {
    const h = createHuman(randomOutfit(n));
    seatHuman(h, at, pose);
    return h;
  };
  const rider = (x, y, z) => v.passengers.push(person(seat(x, y, z), index + v.passengers.length + 1, 'sit'));
  const light = (x, y, z) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), headlight);
    l.position.set(x, y, z);
    group.add(l);
  };

  if (type === 'bike') {
    wheel(v, 0.34, 0, 0.72); wheel(v, 0.34, 0, -0.66);
    panel(group, 0.3, 0.3, 0.55, body, 0, 0.72, 0.28);
    panel(group, 0.26, 0.14, 0.85, M.dark, 0, 0.72, -0.32);
    panel(group, 0.22, 0.28, 0.6, M.rim, 0, 0.44, 0);
    panel(group, 0.08, 0.7, 0.08, M.rim, 0, 0.7, 0.68).rotation.x = -0.35;
    panel(group, 0.7, 0.06, 0.06, M.dark, 0, 1.1, 0.52);
    light(0, 0.95, 0.68);
    v.driverSeat = seat(0, 0.86, -0.12);
    if (index % 2) rider(0, 0.88, -0.55);
  } else if (type === 'bus') {
    for (const z of [2.4, -2.4]) for (const x of [-1.15, 1.15]) wheel(v, 0.5, x, z);
    panel(group, 2.5, 0.2, 7, M.dark, 0, 0.62, 0);
    for (const x of [-1.22, 1.22]) {
      panel(group, 0.1, 0.9, 7, body, x, 1.15, 0);
      for (let z = -3.4; z <= 3.4; z += 1.36) panel(group, 0.1, 1.1, 0.12, body, x, 2.1, z);
    }
    panel(group, 2.55, 0.25, 7.1, M.cream, 0, 2.75, 0);
    panel(group, 2.45, 0.9, 0.12, body, 0, 1.15, 3.5);
    panel(group, 2.45, 2, 0.12, body, 0, 1.7, -3.5);
    panel(group, 2.3, 1.05, 0.04, M.glass, 0, 2.1, 3.5);
    light(-0.8, 1, 3.6); light(0.8, 1, 3.6);
    v.driverSeat = seat(-0.65, 1.2, 2.6);
    for (const z of [1.2, -0.4, -2]) for (const x of [-0.65, 0.65]) rider(x, 1.2, z);
  } else {
    wheel(v, 0.3, 0, 1.15); wheel(v, 0.3, -0.7, -0.8); wheel(v, 0.3, 0.7, -0.8);
    panel(group, 1.45, 0.14, 2.2, M.dark, 0, 0.42, -0.05);
    panel(group, 1.45, 0.7, 0.14, body, 0, 0.8, -1.15);
    panel(group, 0.75, 0.55, 0.35, body, 0, 0.7, 1.15);
    panel(group, 1.5, 0.14, 2.3, type === 'cng' ? body : M.cream, 0, 1.95, -0.05);
    for (const x of [-0.69, 0.69]) {
      for (const z of [-1.1, 0.95]) panel(group, 0.07, 1.45, 0.07, M.rim, x, 1.2, z);
      panel(group, 0.08, 0.38, 0.9, body, x, 0.62, -0.65);
    }
    panel(group, 1.3, 0.7, 0.03, M.glass, 0, 1.45, 0.98);
    panel(group, 0.6, 0.05, 0.05, M.dark, 0, 1.02, 0.92);
    panel(group, 0.55, 0.12, 0.4, M.seat, 0, 0.68, 0.3);
    panel(group, 1.3, 0.14, 0.45, M.seat, 0, 0.67, -0.75);
    light(0, 0.8, 1.35);
    v.driverSeat = seat(0, 0.84, 0.3);
    rider(-0.33, 0.83, -0.72); rider(0.33, 0.83, -0.72);
  }
  v.driver = person(v.driverSeat, index, 'drive');
  return v;
}

// Bangladesh drives on the left: one lane each way around the loop
function lane(offset, reverse) {
  const x = ROAD.x + offset, z = ROAD.z + offset, r = 5;
  const points = [];
  // corner centres with their start angle, going anticlockwise on the x/z plane
  for (const [cx, cz, a] of [[x - r, -z + r, -Math.PI / 2], [x - r, z - r, 0], [-x + r, z - r, Math.PI / 2], [-x + r, -z + r, Math.PI]]) {
    for (let i = 0; i <= 4; i++) {
      const t = a + (i / 4) * Math.PI / 2;
      points.push(new THREE.Vector3(cx + Math.cos(t) * r, 0, cz + Math.sin(t) * r));
    }
  }
  return reverse ? points.reverse() : points;
}

export class Traffic {
  constructor(scene, audio) {
    this.audio = audio;
    const lanes = [lane(2.5, false), lane(-2.5, true)];
    const types = ['auto', 'cng', 'bike', 'auto', 'bus', 'cng', 'auto', 'bike', 'cng', 'auto', 'bus', 'bike'];
    this.list = types.map((type, i) => {
      const v = build(type, i);
      v.path = lanes[i % 2];
      const at = (Math.floor(i / 2) * 3 + (i % 2)) % v.path.length;
      v.target = (at + 1) % v.path.length;
      v.group.position.copy(v.path[at]).lerp(v.path[v.target], 0.5);
      const d = v.path[v.target].clone().sub(v.path[at]);
      v.group.rotation.y = Math.atan2(d.x, d.z);
      scene.add(v.group);
      return v;
    });
    this.temp = new THREE.Vector3();
    this.line = new THREE.Line3();
  }

  nearest(position, range = 3) {
    let best = null;
    for (const v of this.list) {
      const d = v.group.position.distanceTo(position) - v.half;
      if (d < range) { range = d; best = v; }
    }
    return best;
  }

  // Player's horn: nearby AI traffic pauses
  horn(from) {
    this.audio.horn(from.type);
    for (const v of this.list) {
      if (v !== from && v.group.position.distanceTo(from.group.position) < 14) v.wait = 1.5;
    }
  }

  isAhead(v, point, reach) {
    const p = v.group.position, h = v.group.rotation.y;
    const dx = point.x - p.x, dz = point.z - p.z;
    const ahead = dx * Math.sin(h) + dz * Math.cos(h);
    const side = Math.abs(dx * Math.cos(h) - dz * Math.sin(h));
    return ahead > 0 && ahead < v.half + reach && side < v.width / 2 + 0.5 && Math.abs(point.y - p.y) < 2;
  }

  // people: positions of pedestrians and the player on foot
  update(dt, people, camera) {
    for (const v of this.list) {
      const pos = v.group.position;
      if (!v.playerControlled) this.drivePath(v, dt, people);
      for (const w of v.wheels) w.mesh.rotation.x += (v.speed * dt) / w.radius;
      const near = pos.distanceToSquared(camera.position) < 3600;
      v.driver.visible = !v.playerControlled && near;
      for (const p of v.passengers) p.visible = near;
    }
  }

  drivePath(v, dt, people) {
    const pos = v.group.position;
    if (v.taken) { // left by the player: rejoin only if parked close to the lane
      const i = v.path.findIndex((b, n) => {
        this.line.set(v.path.at(n - 1), b).closestPointToPoint(pos, true, this.temp);
        return this.temp.distanceTo(pos) < 2.5;
      });
      if (i < 0) return;
      v.target = i;
      v.taken = false;
    }
    v.wait -= dt;
    const stop = v.wait > 0 || people.some((p) => this.isAhead(v, p, 4)) ||
      this.list.some((o) => o !== v && (o.playerControlled || !o.taken) && this.isAhead(v, o.group.position, 3.5 + o.half));
    v.speed = THREE.MathUtils.damp(v.speed, stop ? 0 : v.max * 0.8, stop ? 9 : 1.5, dt);
    const goal = v.path[v.target];
    const dx = goal.x - pos.x, dz = goal.z - pos.z;
    const distance = Math.hypot(dx, dz);
    const move = v.speed * dt;
    if (distance <= Math.max(move, 0.2)) { v.target = (v.target + 1) % v.path.length; return; }
    pos.x += (dx / distance) * move;
    pos.z += (dz / distance) * move;
    const turn = Math.atan2(dx, dz) - v.group.rotation.y;
    v.group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6);
  }

  // Player driving. input: { gas, brake, steer: -1 (left) .. 1 (right) }
  drive(v, input, dt, boxes) {
    v.taken = true;
    if (input.gas) v.speed = Math.min(v.max * 1.3, v.speed + 5 * dt);
    else if (input.brake) v.speed = Math.max(-3, v.speed - (v.speed > 0 ? 12 : 3) * dt);
    else v.speed = THREE.MathUtils.damp(v.speed, 0, 0.8, dt);

    const g = v.group;
    const heading = g.rotation.y - input.steer * 1.8 * THREE.MathUtils.clamp(v.speed / 3, -1, 1) * dt;
    const sin = Math.sin(heading), cos = Math.cos(heading);
    const x = g.position.x + sin * v.speed * dt, z = g.position.z + cos * v.speed * dt;
    const front = Math.sign(v.speed) * v.half, r = v.width / 2;
    const px = x + sin * front, pz = z + cos * front;
    const hit = boxes.some((b) => b.max.y > 0.4 && b.min.y < 1.7 &&
      px + r > b.min.x && px - r < b.max.x && pz + r > b.min.z && pz - r < b.max.z) ||
      this.list.some((o) => o !== v && Math.hypot(o.group.position.x - px, o.group.position.z - pz) < r + o.width / 2);
    if (hit) { v.speed *= -0.25; return; }
    g.position.set(x, 0, z);
    g.rotation.y = heading;
  }
}
