import * as THREE from 'three';

// Loop road: centre line at x = ±40, z = ±50
export const ROAD = { x: 40, z: 50, width: 10 };

export function buildMap(scene, textures) {
  const colliders = [], spots = [], routes = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const std = (p) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...p });
  const tiled = (tex, rx, ry, color = 0xffffff) => {
    const map = tex.clone();
    map.repeat.set(rx, ry);
    return std({ map, color });
  };
  const add = (geometry, material, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const solid = (x, y, z, w, h, d) => {
    const b = new THREE.Box3().setFromCenterAndSize(V(x, y, z), V(w, h, d));
    colliders.push(b);
    return b;
  };
  const box = (w, h, d, material, x, y, z, collide = true) => {
    if (collide) solid(x, y, z, w, h, d);
    return add(new THREE.BoxGeometry(w, h, d), material, x, y, z);
  };
  const flat = (w, d, material, x, y, z, turn = 0) => {
    const m = add(new THREE.PlaneGeometry(w, d), material, x, y, z);
    m.rotation.set(-Math.PI / 2, 0, turn);
    m.castShadow = false;
    return m;
  };
  const sign = (tex, width, x, y, z, yaw = 0) => {
    const m = add(new THREE.PlaneGeometry(width, width / 4), new THREE.MeshBasicMaterial({ map: tex }), x, y, z);
    m.rotation.y = yaw;
    m.castShadow = false;
  };

  // Ground, roads and footpaths
  flat(135, 180, std({ color: 0x6f9150 }), -11.5, 0, 0);
  const asphalt = std({ color: 0x34373b });
  const { x: rx, z: rz, width: w } = ROAD;
  for (const s of [-1, 1]) {
    flat(w, rz * 2 - w, tiled(textures.road, 1, 9), s * rx, 0.03, 0);
    flat(w, rx * 2 - w, tiled(textures.road, 1, 7), 0, 0.03, s * rz, Math.PI / 2);
    for (const t of [-1, 1]) flat(w, w, asphalt, s * rx, 0.03, t * rz);
  }
  const path = tiled(textures.footpath, 1, 40);
  for (const off of [6.5, -6.5]) {
    const hx = rx + off, hz = rz + off;
    for (const s of [-1, 1]) {
      flat(3, hz * 2 + 3, path, s * hx, 0.02, 0);
      flat(3, hx * 2 - 3, path, 0, 0.02, s * hz, Math.PI / 2);
    }
    routes.push({ loop: true, points: [V(-hx, 0, -hz), V(hx, 0, -hz), V(hx, 0, hz), V(-hx, 0, hz)] });
  }
  // Pedestrian crossings
  for (const [a, b] of [[V(-47, 0, -5), V(-33, 0, -5)], [V(33, 0, 8), V(47, 0, 8)], [V(10, 0, -57), V(10, 0, -43)]]) {
    routes.push({ loop: false, points: [a, b] });
  }

  // Enterable building. turn: door faces 0 = +Z, 1 = +X, 2 = -Z, 3 = -X
  function room(cx, cz, width, depth, turn, color, signTex) {
    const wall = tiled(textures.brick, 3, 2, color);
    const rot = (x, z) => [[x, z], [z, -x], [-x, -z], [-z, x]][turn];
    const piece = (lx, y, lz, lw, h, ld, material, collide) => {
      const [dx, dz] = rot(lx, lz);
      box(turn % 2 ? ld : lw, h, turn % 2 ? lw : ld, material, cx + dx, y, cz + dz, collide);
    };
    const side = (width - 2.8) / 2;
    piece(0, 1.75, -depth / 2, width, 3.5, 0.3, wall);
    for (const s of [-1, 1]) {
      piece(s * width / 2, 1.75, 0, 0.3, 3.5, depth, wall);
      piece(s * (1.4 + side / 2), 1.75, depth / 2, side, 3.5, 0.3, wall);
    }
    piece(0, 3.1, depth / 2, 2.8, 0.8, 0.3, wall);
    piece(0, 3.65, 0, width + 0.5, 0.3, depth + 0.5, tiled(textures.concrete, 2, 2, 0x9a9a9a));
    piece(0, 0.5, -depth / 2 + 1.3, width * 0.6, 1, 0.8, std({ color: 0x6d4427 })); // counter
    for (let i = -2; i <= 2; i++) {
      piece(i * 0.7, 1.2, -depth / 2 + 1.3, 0.4, 0.4, 0.4, std({ color: [0xe0a63a, 0xd9483b, 0x3f8f5a][(i + 2) % 3] }), false);
    }
    const [sx, sz] = rot(0, depth / 2 + 0.3);
    sign(signTex, width * 0.85, cx + sx, 4.4, cz + sz, turn * Math.PI / 2);
    const [px, pz] = rot(0, -depth / 2 + 2.5);
    return V(cx + px, 0, cz + pz);
  }

  const shop = (position, type, label, price) => spots.push({ type, label, price, position, radius: 2.2 });
  shop(room(-26, -18, 9, 9, 3, 0xffffff, textures.signs.hotel), 'food', 'খাবার কিনুন', 60);
  shop(room(-26, 18, 8, 8, 3, 0xbfe3d0, textures.sign('ফার্মেসি', '#0d7a43')), 'pharmacy', 'ওষুধ কিনুন', 40);
  shop(room(0, 30, 18, 9, 0, 0xffe2a8, textures.sign('চরফ্যাশন সরকারি কলেজ', '#3b3f8f')), 'college', 'কলেজ দেখুন', 0);

  // Bazar stalls and Fashion Square shops
  const tin = std({ color: 0x8fa3ad, metalness: 0.4 });
  const paints = [0xe98a5b, 0x7fc4c9, 0xf2d16b, 0xb79be0, 0x9fd08a];
  for (let i = 0; i < 7; i++) {
    box(5, 3, 6, tiled(textures.concrete, 1, 1, paints[i % 5]), -54, 1.5, -30 + i * 9);
    box(6.4, 0.15, 6.6, tin, -53.4, 3.15, -30 + i * 9, false);
    if (i < 5) box(8, 5, 5, tiled(textures.concrete, 2, 1, paints[(i + 2) % 5]), -28 + i * 12, 2.5, -70);
  }
  sign(textures.signs.bazar, 14, -50.9, 5, -3, Math.PI / 2);
  sign(textures.sign('ফ্যাশন স্কয়ার', '#8a2160'), 14, -4, 6.5, -67.4);
  add(new THREE.CylinderGeometry(2, 2.3, 0.6, 24), tiled(textures.concrete, 4, 1), 22, 0.3, -62);
  add(new THREE.SphereGeometry(0.9, 24, 16), std({ color: 0xd9a520, metalness: 0.7, roughness: 0.3 }), 22, 1.6, -62);
  solid(22, 1, -62, 4.2, 2, 4.2);
  routes.push({ loop: true, points: [V(-30, 0, -60), V(16, 0, -60), V(16, 0, -65), V(-30, 0, -65)] });
  routes.push({ loop: false, points: [V(-49, 0, -30), V(-49, 0, 26)] });

  // Jacob Tower with a glass lift to the top deck at y = 30
  const white = tiled(textures.concrete, 2, 12);
  const steel = std({ color: 0x2b6ca3, metalness: 0.6, roughness: 0.35 });
  const glass = std({ color: 0x9fdcff, transparent: true, opacity: 0.3, depthWrite: false });
  add(new THREE.CylinderGeometry(1.8, 2.5, 29.6, 16), white, 0, 14.8, 0);
  solid(0, 14.8, 0, 3.8, 29.6, 3.8);
  for (let y = 6; y < 29; y += 6) add(new THREE.TorusGeometry(2.8, 0.2, 8, 32), steel, 0, y, 0).rotation.x = Math.PI / 2;
  box(9, 0.4, 9, white, 0, 29.8, 0);
  for (const [x, z, lw, ld] of [[0, -4.5, 9, 0.15], [-4.5, 0, 0.15, 9], [4.5, 0, 0.15, 9], [-3, 4.5, 3, 0.15], [3, 4.5, 3, 0.15]]) {
    solid(x, 30.8, z, lw, 1.6, ld);
    add(new THREE.BoxGeometry(lw, 1.1, ld), glass, x, 30.55, z);
  }
  const gate = solid(0, 30.8, 4.5, 3, 1.6, 0.15);
  for (const x of [-4, 4]) for (const z of [-4, 4]) add(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 8), steel, x, 31.8, z);
  add(new THREE.ConeGeometry(7, 3, 4), steel, 0, 35, 0).rotation.y = Math.PI / 4;
  sign(textures.signs.tower, 8, 0, 4.5, 8);
  for (const x of [-1.6, 1.6]) add(new THREE.CylinderGeometry(0.1, 0.1, 33, 8), steel, x, 16.5, 7.6);

  const cab = new THREE.Group();
  cab.position.set(0, 0, 6);
  scene.add(cab);
  add(new THREE.BoxGeometry(3, 0.12, 3), steel, 0, 0.04, 0, cab);
  add(new THREE.BoxGeometry(3, 0.12, 3), steel, 0, 2.7, 0, cab);
  for (const x of [-1.45, 1.45]) add(new THREE.BoxGeometry(0.06, 2.6, 2.9), glass, x, 1.35, 0, cab);
  const floor = solid(0, 0, 6, 3, 0.2, 3);
  let liftTarget = 0;
  const useLift = (p) => {
    const here = p.y > 15 ? 30 : 0;
    const inside = Math.abs(p.x) < 1.5 && Math.abs(p.z - 6) < 1.5;
    if (Math.abs(cab.position.y - here) > 0.1) { liftTarget = here; return 'লিফট আসছে'; }
    if (!inside) return 'লিফটে উঠুন';
    liftTarget = 30 - here;
    return liftTarget ? 'উপরে যাচ্ছে' : 'নিচে যাচ্ছে';
  };
  for (const y of [0, 30]) spots.push({ type: 'lift', label: 'লিফট', position: V(0, y, 6), radius: 2.4, use: useLift });

  // Betua launch ghat: river, pontoon, launches and boats
  const water = tiled(textures.water, 8, 18);
  water.roughness = 0.25;
  flat(104, 180, water, 108, -0.05, 0);
  for (const s of [-1, 1]) {
    solid(56, 0.8, s * 47.5, 0.4, 1.6, 85);
    box(16, 1.6, 0.2, steel, 64, 0.8, s * 5);
  }
  solid(72, 0.8, 0, 0.4, 1.6, 10);
  flat(16, 10, tiled(textures.concrete, 3, 2, 0xa9a9a9), 64, 0.04, 0);
  sign(textures.signs.ghat, 12, 56, 4.5, 0, -Math.PI / 2);
  for (const z of [-5, 5]) add(new THREE.CylinderGeometry(0.15, 0.15, 4, 8), steel, 56, 2, z);
  routes.push({ loop: false, points: [V(52, 0, -30), V(52, 0, 0), V(68, 0, 0)] });

  const hullGeo = new THREE.CapsuleGeometry(1, 4, 8, 16).rotateX(Math.PI / 2);
  const hull = (x, z, sx, sy, sz, color) => add(hullGeo, std({ color }), x, 0.3, z).scale.set(sx, sy, sz);
  for (const z of [-18, 20]) {
    hull(79, z, 3.6, 1.2, 3.2, 0x1d4e89);
    for (const [y, len] of [[2.3, 13], [4.4, 10]]) {
      add(new THREE.BoxGeometry(5.6, 1.9, len), std({ color: 0xf1f0ea }), 79, y, z);
      for (let i = -len / 2 + 1; i < len / 2; i += 1.6) add(new THREE.BoxGeometry(5.7, 0.8, 0.9), std({ color: 0x23394d }), 79, y + 0.15, z + i);
    }
    sign(textures.sign('এমভি বেতুয়া', '#b02a2a'), 6, 76.1, 2.9, z, -Math.PI / 2);
  }
  for (const [x, z] of [[62, -14], [66, 16], [68, 34], [61, -36]]) hull(x, z, 0.8, 0.45, 0.9, 0x6b4226);

  // Trees, street lamps and invisible world edges
  const trunk = std({ color: 0x6b4a30 }), leaf = std({ color: 0x3f7d3a });
  const lamp = std({ color: 0xfff1c4, emissive: 0xffcf6a, emissiveIntensity: 0 });
  const crown = new THREE.SphereGeometry(2, 14, 10), stem = new THREE.CylinderGeometry(0.2, 0.3, 3, 8);
  for (let i = 0; i < 9; i++) {
    for (const x of [-70, -16, 16]) {
      const z = -36 + i * 9;
      if (x !== -70 && z > 22) continue;
      add(stem, trunk, x, 1.5, z);
      add(crown, leaf, x, 4, z);
      solid(x, 1.5, z, 0.6, 3, 0.6);
    }
    for (const x of [-48.3, 48.3]) {
      add(new THREE.CylinderGeometry(0.08, 0.1, 5, 8), steel, x, 2.5, -40 + i * 10);
      add(new THREE.SphereGeometry(0.3, 12, 8), lamp, x, 5.1, -40 + i * 10);
    }
  }
  solid(-78, 2, 0, 1, 4, 182);
  for (const z of [-89, 89]) solid(-11, 2, z, 135, 4, 1);

  const update = (dt, player) => {
    water.map.offset.y += dt * 0.02;
    const y = cab.position.y;
    const step = THREE.MathUtils.clamp(liftTarget - y, -3 * dt, 3 * dt);
    if (step) {
      const p = player.position;
      if (!player.vehicle && Math.abs(p.x) < 1.5 && Math.abs(p.z - 6) < 1.5 && Math.abs(p.y - y) < 1) {
        p.x = THREE.MathUtils.clamp(p.x, -1.1, 1.1);
        p.z = THREE.MathUtils.clamp(p.z, 4.9, 7.1);
        p.y = y + step + 0.1;
        player.vy = 0;
      }
      cab.position.y += step;
      floor.min.y = cab.position.y - 0.1;
      floor.max.y = cab.position.y + 0.1;
    }
    const open = cab.position.y > 29.9;
    gate.min.y = open ? -10 : 30;
    gate.max.y = open ? -9 : 31.6;
  };

  return { colliders, spots, routes, lamp, update };
}
