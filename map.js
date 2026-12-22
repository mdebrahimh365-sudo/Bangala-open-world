/* map.js — Charfasson town. x = east, z = south, Fashion Square at (0,0). Global: MAP */
(function () {
  'use strict';
  const V = THREE.Vector3, mats = {}, colliders = [], spots = [], palms = [], floats = [], lamps = [], leds = [];
  let scene, wheel, water, car;
  const TX = -45, TZ = -45, DECK = 57, LZ = TZ + 17;

  const mat = (c, o = {}) => mats[c + JSON.stringify(o)] || (mats[c + JSON.stringify(o)] = new THREE.MeshLambertMaterial({ color: c, ...o }));
  const tmat = (t, o = {}) => mats[t.uuid] || (mats[t.uuid] = new THREE.MeshLambertMaterial({ map: t, ...o }));

  function add(geo, m, x, y, z, parent = scene) {
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o;
  }
  function solid(x, z, w, d, h = 20) { colliders.push({ a: x - w / 2, b: x + w / 2, c: z - d / 2, d: z + d / 2, h }); }

  /* box whose texture tiles every `tile` metres */
  function box(w, h, d, m, x, y, z, hit, parent, tile = 4) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < uv.count; i++) {
      const s = size[Math.floor(i / 4)];
      uv.setXY(i, uv.getX(i) * s[0] / tile, uv.getY(i) * s[1] / tile);
    }
    if (hit) solid(x, z, w, d, y + h / 2);
    return add(g, m, x, y, z, parent);
  }
  function ground(w, d, m, x, z, y, tu = 8, tv = tu) {
    const g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tu, uv.getY(i) * d / tv);
    g.rotateX(-Math.PI / 2);
    return add(g, m, x, y, z);
  }
  function road(x1, z1, x2, z2, width, tex, y = .05) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const o = ground(width, len, tmat(tex), (x1 + x2) / 2, (z1 + z2) / 2, y, width, 16);
    o.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  }
  function sign(title, sub, bg, w, x, y, z, ry = 0) {
    const m = new THREE.MeshBasicMaterial({ map: TEX.sign(title, sub, bg) });
    [0, Math.PI].forEach(a => {
      const o = add(new THREE.PlaneGeometry(w, w / 4), m, x, y, z);
      o.rotation.y = ry + a; o.translateZ(.12);
    });
  }
  function palm(x, z, h = 8) {
    add(new THREE.CylinderGeometry(.18, .32, h, 6), mat(0x8a6a45), x, h / 2, z);
    const top = new THREE.Group(); top.position.set(x, h, z); scene.add(top);
    for (let i = 0; i < 7; i++) {
      const leaf = new THREE.Group(); leaf.rotation.y = i * .9; top.add(leaf);
      add(new THREE.BoxGeometry(3.4, .06, .8), mat(0x2f7d32), 1.6, -.3, 0, leaf).rotation.z = -.35;
    }
    palms.push(top); solid(x, z, .6, .6);
  }
  function bench(x, z, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    box(2.2, .12, .6, mat(0x8b4a2b), 0, .55, 0, false, g);
    box(2.2, .6, .1, mat(0x8b4a2b), 0, 1, -.3, false, g);
    box(2, .5, .1, mat(0x333333), 0, .25, 0, false, g);
  }
  function lamp(x, z) {
    add(new THREE.CylinderGeometry(.08, .12, 6, 6), mat(0x555b60), x, 3, z);
    lamps.push(add(new THREE.SphereGeometry(.3, 8, 6), new THREE.MeshBasicMaterial({ color: 0xdddddd }), x, 6.1, z));
  }

  function roads() {
    ground(1060, 1200, tmat(TEX.grass()), -70, 0, -.05);
    road(0, -580, 0, 580, 14, TEX.road(true));
    road(0, 0, 452, 0, 11, TEX.road(true), .06);
    road(0, 0, -430, 0, 10, TEX.road(true), .07);
    road(-430, 0, -590, 0, 6, TEX.brickSoling());
    road(-470, -220, -470, 220, 4, TEX.brickSoling(), .08);
    [-1, 1].forEach(s => {
      road(s * 8.8, -580, s * 8.8, -34, 3, TEX.footpath(), .09);
      road(s * 8.8, 34, s * 8.8, 580, 3, TEX.footpath(), .09);
    });
    for (let z = -560; z <= 560; z += 16) if (Math.abs(z) > 36) box(.4, .25, 10, mat(0xf4c430), 0, .15, z);
    for (let z = -540; z <= 540; z += 36) if (Math.abs(z) > 36) { lamp(-10, z); lamp(10, z); }
    for (let x = 40; x <= 430; x += 40) lamp(x, -7);
    for (let x = -80; x >= -420; x -= 40) lamp(x, 7);
    sign('বেতুয়া লঞ্চ ঘাট →', 'বেতুয়া রোড', '#0b6b3a', 8, 12, 5, -36);
    sign('← সরকারি কলেজ', 'কলেজ রোড', '#0b4f8a', 8, -13, 5, 36);
    sign('↑ বাস টার্মিনাল', '↓ শশীভূষণ রোড', '#0b6b3a', 8, 12, 5, 46);
  }

  function square() {
    const disc = (r, m, y) => add(new THREE.CircleGeometry(r, 48), m, 0, y, 0).rotateX(-Math.PI / 2);
    disc(32, tmat(TEX.road(false)), .1); disc(14, tmat(TEX.footpath()), .12); disc(10, tmat(TEX.grass()), .14);
    add(new THREE.CylinderGeometry(5, 5.4, 1, 24), mat(0xe8e2d4), 0, .5, 0);
    add(new THREE.CylinderGeometry(4.5, 4.5, .2, 24), mat(0x49b6d6), 0, 1, 0);
    add(new THREE.CylinderGeometry(.5, 1, 7, 10), mat(0xf2efe6), 0, 4, 0);
    add(new THREE.SphereGeometry(1.1, 16, 12), mat(0xffb52e), 0, 8, 0);
    solid(0, 0, 10, 10);
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2;
      add(new THREE.SphereGeometry(.5, 6, 5), mat(i % 2 ? 0xe4472f : 0xffd23f), Math.cos(a) * 8, .4, Math.sin(a) * 8);
    }
    [0, 1, 2, 3].forEach(i => { const a = i * 1.571 + .785; bench(Math.cos(a) * 12, Math.sin(a) * 12, -a - 1.571); });
    sign('ফ্যাশন স্কয়ার', 'চরফ্যাশন, ভোলা', '#a3231f', 8, 22, 4, 22, -.785);
  }

  function tower() {
    const half = y => 3 + 13 * Math.pow(1 - y / 60, 2), beams = [];
    for (let i = 0; i < 12; i++) {
      const y0 = i * 5, y1 = y0 + 5, a = half(y0), b = half(y1);
      const p = (k, s, y) => new V(TX + [-1, 1, 1, -1][k % 4] * s, y, TZ + [-1, -1, 1, 1][k % 4] * s);
      for (let k = 0; k < 4; k++) beams.push([p(k, a, y0), p(k, b, y1), .45], [p(k, b, y1), p(k + 1, b, y1), .2],
        [p(k, a, y0), p(k + 1, b, y1), .12], [p(k + 1, a, y0), p(k, b, y1), .12]);
      for (let k = 0; k < 4; k++) leds.push([p(k, a * 1.04, y0), p(k, b * 1.04, y1)]);
      if (i > 1) add(new THREE.CylinderGeometry(b * 1.3, a * 1.3, 5, 4, 1, true),
        new THREE.MeshPhysicalMaterial({ color: 0x6fc3ee, metalness: .4, roughness: .08, transparent: true, opacity: .42, side: THREE.DoubleSide }),
        TX, y0 + 2.5, TZ).rotation.y = Math.PI / 4;
    }
    const inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), mat(0xdfe8ee), beams.length);
    const o = new THREE.Object3D(), up = new V(0, 1, 0);
    beams.forEach(([p, q, r], i) => {
      const d = q.clone().sub(p);
      o.position.copy(p).add(q).multiplyScalar(.5);
      o.quaternion.setFromUnitVectors(up, d.clone().normalize());
      o.scale.set(r, d.length(), r); o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
    });
    scene.add(inst);
    const glow = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(leds.flat()), new THREE.LineBasicMaterial({ color: 0x35f0ff }));
    glow.visible = false; scene.add(glow); leds.length = 0; leds.push(glow);

    /* two-tier deck, walkway to the lift, spire: 69 m total */
    box(18, .5, 18, mat(0xcfd8dc), TX, DECK - .25, TZ);
    box(4, .5, 7, mat(0xcfd8dc), TX, DECK - .25, TZ + 12);
    box(10, .4, 10, mat(0xcfd8dc), TX, DECK + 4, TZ);
    const rail = new THREE.MeshLambertMaterial({ color: 0x9fdcff, transparent: true, opacity: .35 });
    [[0, -9, 18, .1], [-9, 0, .1, 18], [9, 0, .1, 18], [-5.5, 9, 7, .1], [5.5, 9, 7, .1]]
      .forEach(r => box(r[2], 1.2, r[3], rail, TX + r[0], DECK + .6, TZ + r[1]));
    add(new THREE.ConeGeometry(3, 4, 4), mat(0x2b7fb8), TX, DECK + 6.2, TZ).rotation.y = Math.PI / 4;
    add(new THREE.CylinderGeometry(.08, .2, 5, 6), mat(0xe4472f), TX, 66.5, TZ);
    [-1, 1].forEach(x => [-1, 1].forEach(z => solid(TX + x * 15, TZ + z * 15, 3, 3, 8)));

    [-1.8, 1.8].forEach(x => box(.2, 61, .2, mat(0x9aa7ad), TX + x, 30.5, LZ));
    car = { mesh: add(new THREE.CylinderGeometry(1.5, 1.5, 2.8, 16, 1, true), rail, TX, 1.4, LZ), y: 0, dir: 0 };
    add(new THREE.CylinderGeometry(1.6, 1.6, .2, 16), mat(0xffb52e), 0, -1.4, 0, car.mesh);
    add(new THREE.CylinderGeometry(1.6, 1.6, .2, 16), mat(0xffb52e), 0, 1.4, 0, car.mesh);
    spots.push({ x: TX, z: LZ + 2, y: 0, r: 4, type: 'lift', label: 'লিফটে উপরে যান' },
      { x: TX, z: TZ + 14, y: DECK, r: 4, type: 'lift', label: 'লিফটে নিচে নামুন' });
    sign('জ্যাকব টাওয়ার', 'কলেজ রোড, চরফ্যাশন', '#0b4f8a', 10, TX, 4, TZ + 24);
  }

  function park() {
    const X = -120, Z = -62;
    ground(90, 80, tmat(TEX.footpath()), X, Z, .02);
    ground(80, 70, tmat(TEX.grass()), X, Z, .03);
    ground(5, 76, tmat(TEX.footpath()), X, Z, .11);
    [-6, 6].forEach(x => box(1.5, 6, 1.5, tmat(TEX.brick()), X + x, 3, Z + 38, true));
    add(new THREE.TorusGeometry(6, .4, 8, 24, Math.PI), mat(0xe4472f), X, 6, Z + 38);
    sign('শেখ রাসেল শিশু ও বিনোদন পার্ক', '', '#a3231f', 13, X, 6.5, Z + 38);
    ground(26, 22, tmat(TEX.water()), X - 22, Z, .12); solid(X - 30, Z, 9, 22, 1); solid(X - 14, Z, 9, 22, 1);
    box(28, .3, 4, mat(0x8b4a2b), X - 22, .25, Z);
    [-2, 2].forEach(z => box(28, .1, .1, mat(0xf2efe6), X - 22, 1.2, Z + z));
    wheel = new THREE.Group(); wheel.position.set(X + 22, 11, Z - 14); scene.add(wheel);
    add(new THREE.TorusGeometry(9, .2, 6, 32), mat(0xffb52e), 0, 0, 0, wheel);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      add(new THREE.BoxGeometry(18, .15, .15), mat(0xdddddd), 0, 0, 0, wheel).rotation.z = a;
      add(new THREE.BoxGeometry(1.6, 1.4, 1.6), mat([0xe4472f, 0x2b7fb8, 0x4fbf67][i % 3]), Math.cos(a) * 9, Math.sin(a) * 9, 0, wheel);
    }
    [-1, 1].forEach(s => box(.5, 12, .5, mat(0x555b60), X + 22 + s * 3, 5.5, Z - 15.5, true).rotation.z = s * .25);
    box(2, .2, 8, mat(0x2b7fb8), X + 20, 1.6, Z + 16).rotation.x = .4;
    box(2, 3, .3, mat(0xffb52e), X + 20, 1.5, Z + 12, true);
    box(8, .2, .2, mat(0xe4472f), X + 30, 3.5, Z + 18);
    [-4, 4].forEach(x => box(.2, 3.5, .2, mat(0xe4472f), X + 30 + x, 1.75, Z + 18, true));
    [-2, 2].forEach(x => { box(.06, 2.6, .06, mat(0x333333), X + 30 + x, 2.2, Z + 18); box(1, .1, .5, mat(0x8b4a2b), X + 30 + x, .9, Z + 18); });
    [-12, 4, 20].forEach(z => bench(X + 4, Z + z, -1.571));
    for (let i = -40; i <= 40; i += 16) palm(X + i, Z - 37);
  }

  function civic() {
    const white = tmat(TEX.plaster('#f1eee4'));
    box(26, 8, 20, white, TX, 4, 42, true);
    add(new THREE.SphereGeometry(6, 24, 12, 0, 6.3, 0, 1.571), mat(0x2f9e74), TX, 8, 42);
    [-1, 1].forEach(x => [-1, 1].forEach(z => {
      add(new THREE.CylinderGeometry(.9, 1.1, 18, 8), white, TX + x * 13, 9, 42 + z * 10);
      add(new THREE.ConeGeometry(1.4, 3, 8), mat(0x2f9e74), TX + x * 13, 19.5, 42 + z * 10);
    }));
    sign('খাসমহল জামে মসজিদ', 'চরফ্যাশন', '#0b6b3a', 12, TX, 5, 31.8);

    const hall = (x, z, w, h, color, name, sub) => {
      box(w, h, 18, tmat(TEX.facade(color)), x, h / 2, z, true, undefined, 7);
      box(w + 2, .6, 20, mat(0x9b4a3a), x, h + .3, z);
      const front = z > 0 ? -1 : 1;
      sign(name, sub, '#0b4f8a', 14, x, h - 1, z + front * 9.3);
    };
    hall(-120, 45, 36, 9, '#e3b877', 'ব্রজগোপাল টাউন হল', 'চরফ্যাশন');
    hall(-260, -40, 70, 10.5, '#d99a86', 'চরফ্যাশন সরকারি কলেজ', 'ভোলা');
    hall(-380, -40, 50, 10.5, '#e9e6da', 'উপজেলা স্বাস্থ্য কমপ্লেক্স', 'চরফ্যাশন হাসপাতাল');
    [-260, -380].forEach(x => [-30, 30].forEach(dx => box(22, 1.8, .5, tmat(TEX.brick()), x + dx, .9, -14, true)));
    spots.push({ x: -380, z: -27, y: 0, r: 5, type: 'shop', title: 'হাসপাতাল', label: 'চিকিৎসা নিন', items: [{ name: 'চিকিৎসা', price: 150, heal: 100 }] });
  }

  function shop(cx, cz, f, name, bg, items) {
    const wall = tmat(TEX.plaster('#e8d9b0'));
    box(.4, 4, 12, wall, cx - f * 5, 2, cz, true);
    [-6, 6].forEach(z => box(10, 4, .4, wall, cx, 2, cz + z, true));
    [-3.75, 3.75].forEach(z => box(.4, 4, 4.5, wall, cx + f * 5, 2, cz + z, true));
    box(.4, 1, 3, wall, cx + f * 5, 3.5, cz);
    box(11, .3, 13, tmat(TEX.tin()), cx, 4.2, cz);
    ground(10, 12, tmat(TEX.footpath()), cx, cz, .15);
    box(1.2, 1.1, 6, mat(0x8b4a2b), cx - f * 2.5, .55, cz, true);
    for (let i = -4; i <= 4; i += 2) box(.6, .7, 1, mat(i % 4 ? 0x2b7fb8 : 0xe4472f), cx - f * 4.4, 2, cz + i);
    sign(name, 'চরফ্যাশন বাজার', bg, 10, cx + f * 5.3, 5.2, cz, f * Math.PI / 2);
    spots.push({ x: cx - f, z: cz, y: 0, r: 3, type: 'shop', title: name, label: 'কিনুন', items });
  }

  function bazar() {
    shop(-17, 70, 1, 'বিসমিল্লাহ হোটেল', '#a3231f', [{ name: 'সিঙ্গারা ও চা', price: 20, heal: 20 }]);
    shop(17, 70, -1, 'চরফ্যাশন ফার্মেসি', '#0b6b3a', [{ name: 'মেডকিট', price: 100, heal: 60 }]);
    shop(17, 98, -1, 'ভাই ভাই স্টোর', '#0b4f8a', [{ name: 'পানি', price: 15, heal: 5 }, { name: 'বিস্কুট', price: 10, heal: 8 }]);
    const names = ['মায়ের দোয়া স্টোর', 'ভোলা বস্ত্রালয়', 'মোবাইল কর্নার', 'মিষ্টি ঘর', 'হার্ডওয়্যার', 'লাইব্রেরি'];
    const colors = ['#e3b877', '#a9c8b8', '#d99a86', '#b9c4dd', '#e9e6da'];
    let n = 0;
    for (let z = -420; z <= 520; z += 14) [-1, 1].forEach(s => {
      if (Math.abs(z) < 42 || (z > 58 && z < 108) || (Math.abs(z) > 250 && n++ % 3)) return;
      const floors = 1 + (n++ % 3), h = floors * 3.5, x = s * 17;
      box(10, h, 12, tmat(TEX.facade(colors[n % 5])), x, h / 2, z, true, undefined, 3.5);
      box(11, .3, 13, floors === 1 ? tmat(TEX.tin(n % 2 ? '#8f9da3' : '#9c5b45')) : mat(0x8d877c), x, h + .15, z);
      if (n % 2) sign(names[n % 6], '', '#0b4f8a', 9, s * 11.7, 3, z, -s * Math.PI / 2);
    });
  }

  function transport() {
    ground(80, 90, tmat(TEX.road(false)), 55, -500, .08);
    for (let i = 0; i < 5; i++) {
      const z = -535 + i * 14, col = mat(i % 2 ? 0x2b7fb8 : 0xe4472f);
      box(12, 3, 3.2, col, 62, 2.2, z, true);
      box(10.5, 1, 3.3, mat(0x1d3540), 62, 2.8, z);
      [-4, 4].forEach(x => add(new THREE.CylinderGeometry(.7, .7, 3.4, 12), mat(0x151515), 62 + x, .7, z).rotation.x = 1.571);
    }
    sign('চরফ্যাশন বাস টার্মিনাল', 'ভোলা – চরফ্যাশন', '#0b6b3a', 14, 30, 6, -455);
    box(18, .6, 12, mat(0xe4472f), -30, 5, -480);
    [-37, -23].forEach(x => box(.5, 5, .5, mat(0xdddddd), x, 2.5, -480, true));
    [-33, -27].forEach(x => box(1, 2, .8, mat(0x4fbf67), x, 1, -480, true));
    sign('পেট্রোল ও সিএনজি স্টেশন', '', '#a3231f', 12, -30, 6.8, -474);
    spots.push({ x: -30, z: -476, y: 0, r: 6, type: 'fuel', label: 'তেল নিন ৳১০০' });
  }

  function riverside() {
    water = TEX.water();
    ground(150, 1200, tmat(water), 535, 0, -.02, 30);
    box(5, .8, 1200, mat(0x9b958a), 458, -.1, 0);
    const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1.4, 1, 1.4), mat(0xb4b0a6), 600), o = new THREE.Object3D();
    for (let i = 0; i < 600; i++) {
      o.position.set(461 + (i % 2) * 1.3, -.2 - (i % 2) * .25, -600 + i * 2);
      o.rotation.set(.1, i, .2); o.updateMatrix(); blocks.setMatrixAt(i, o.matrix);
    }
    scene.add(blocks);
    box(30, .6, 16, mat(0x6d5a45), 467, .05, 0);
    sign('বেতুয়া লঞ্চ ঘাট', 'চরফ্যাশন, ভোলা', '#0b4f8a', 11, 449, 6, -9, -1.571);
    [['এম ভি তাসরিফ', -26], ['এম ভি কর্ণফুলী', 26]].forEach(([name, z]) => {
      const g = new THREE.Group(); g.position.set(490, 0, z); scene.add(g); floats.push(g);
      box(11, 2.4, 34, mat(0x1f4e79), 0, 1, 0, false, g);
      [3.4, 6].forEach(y => { box(10, 2.2, 28, mat(0xf2f2ee), 0, y, 0, false, g); box(10.2, .9, 26, mat(0x1d3540), 0, y + .2, 0, false, g); });
      box(5, 2, 6, mat(0xe4472f), 0, 8.1, -8, false, g);
      sign(name, '', '#1f4e79', 12, 484.2, 1.6, z, -1.571);
    });
    for (let i = 0; i < 8; i++) {
      const b = add(new THREE.CylinderGeometry(1, .4, 8, 6), mat(0x6b4226), 475 + (i % 3) * 16, .3, -220 + i * 62);
      b.rotation.x = 1.571; b.scale.z = .5; floats.push(b);
    }
    sign('প্রশান্তি পার্ক', 'বেতুয়া', '#0b6b3a', 10, 420, 5, 14);
    for (let z = 22; z <= 150; z += 16) {
      palm(448, z); palm(425, z + 8, 9); bench(451, z + 6, 1.571);
      add(new THREE.ConeGeometry(2.4, 1, 10), mat(z % 32 ? 0xe4472f : 0xffb52e), 440, 3, z);
      box(.1, 3, .1, mat(0xdddddd), 440, 1.5, z);
    }
  }

  function countryside() {
    const paddy = tmat(TEX.paddy());
    [[-270, 200], [-270, -260], [-530, 130], [-530, -130], [230, 190], [230, -190]].forEach(([x, z]) => ground(x < -500 ? 90 : 150, 180, paddy, x, z, 0));
    [[-430, 60], [-515, -30], [300, 45]].forEach(([x, z]) => { ground(26, 20, tmat(TEX.water()), x, z, .1); solid(x, z, 24, 18, 1); });
    for (let i = 0; i < 14; i++) {
      const x = i < 9 ? -482 : 80 + (i - 9) * 70, z = i < 9 ? -200 + i * 46 : -22;
      box(9, 3.2, 7, tmat(TEX.tin('#a8b4b0')), x, 1.6, z, true);
      add(new THREE.ConeGeometry(7, 2.4, 4), tmat(TEX.tin('#9c5b45')), x, 4.4, z).rotation.y = .785;
      palm(x + 7, z - 3, 7 + i % 3);
    }
  }

  window.MAP = {
    colliders, spots, DECK, liftBusy: () => !!car.dir,
    landmarks: [['ফ্যাশন স্কয়ার', 0, 14], ['জ্যাকব টাওয়ার', TX, TZ], ['বাজার', 0, 80], ['বেতুয়া ঘাট', 440, 0],
      ['কলেজ', -260, -14], ['হাসপাতাল', -380, -22], ['বাস টার্মিনাল', 12, -470]].map(([name, x, z]) => ({ name, x, z })),
    roads: [[0, -580, 0, 580], [0, 0, 452, 0], [0, 0, -590, 0], [-470, -220, -470, 220]],

    build(s) {
      scene = s;
      [roads, square, tower, park, civic, bazar, transport, riverside, countryside].forEach(f => f());
    },
    ride() { if (!car.dir) car.dir = car.y < 1 ? 1 : -1; },
    groundHeight(p) {
      const dx = Math.abs(p.x - TX), dz = p.z - TZ;
      return p.y > 50 && dx < 9 && dz > -9 && dz < 16 ? DECK : 0;
    },
    /* pushes a position out of walls, keeps it on the deck or on land */
    collide(p, r = .4) {
      if (p.y > 50) {
        const bridge = p.z > TZ + 8.6;
        const w = bridge ? 2 - r : 9 - r;
        p.x = Math.max(TX - w, Math.min(TX + w, p.x));
        p.z = Math.max(TZ - 9 + r, Math.min(TZ + 15 - r, p.z));
        return p;
      }
      for (const c of colliders) {
        if (p.y >= c.h || p.x <= c.a - r || p.x >= c.b + r || p.z <= c.c - r || p.z >= c.d + r) continue;
        const d = [p.x - (c.a - r), c.b + r - p.x, p.z - (c.c - r), c.d + r - p.z];
        const i = d.indexOf(Math.min(...d));
        if (i === 0) p.x = c.a - r; else if (i === 1) p.x = c.b + r; else if (i === 2) p.z = c.c - r; else p.z = c.d + r;
      }
      const ghat = Math.abs(p.z) < 8 - r;
      p.x = Math.max(-595, Math.min(ghat ? 481 : 460, p.x));
      p.z = Math.max(-595, Math.min(595, p.z));
      return p;
    },
    setNight(night) {
      leds[0].visible = night;
      lamps.forEach(l => l.material.color.set(night ? 0xffe9a0 : 0xdddddd));
    },
    /* rider: the player's position while in the lift, otherwise null */
    update(dt, t, rider) {
      wheel.rotation.z = t * .25;
      water.offset.set(t * .01, t * .02);
      palms.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.4 + i) * .05; });
      floats.forEach((f, i) => { f.position.y = Math.sin(t * 1.2 + i * 2) * .18 + (f.isMesh ? .3 : 0); });
      if (!car.dir) return;
      car.y = Math.max(0, Math.min(DECK, car.y + car.dir * 9 * dt));
      car.mesh.position.y = car.y + 1.4;
      if (rider) rider.set(TX, car.y + .1, LZ);
      if ((car.dir > 0 && car.y === DECK) || (car.dir < 0 && car.y === 0)) {
        if (rider) rider.set(TX, car.y, car.dir > 0 ? TZ + 13 : LZ + 2.5);
        car.dir = 0;
      }
    }
  };
})();
