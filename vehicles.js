/* vehicles.js — easybike, CNG, motorbike, bus, AI traffic. Global: VEHICLES */
(function () {
  'use strict';
  const mats = {}, list = [];
  const mat = (c, o) => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c, ...o }));
  const lampMat = new THREE.MeshBasicMaterial({ color: 0xdddddd });
  let current = null, beam;

  /* left-hand traffic, clockwise round Fashion Square */
  const ROUTES = {
    sadar: [[3.5, -430], [3.5, -34], [14, -15], [20, 0], [14, 15], [3.5, 34], [3.5, 555],
      [-3.5, 555], [-3.5, 34], [-14, 15], [-20, 0], [-14, -15], [-3.5, -34], [-3.5, -430]],
    betua: [[36, -2.8], [435, -2.8], [435, 2.8], [36, 2.8]],
    college: [[-36, 2.6], [-420, 2.6], [-420, -2.6], [-36, -2.6]]
  };
  const SPEC = { auto: { max: 11, acc: 5 }, cng: { max: 15, acc: 7 }, bike: { max: 22, acc: 10 }, bus: { max: 12, acc: 3 } };

  function box(g, w, h, d, c, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); g.add(m); return m;
  }
  function seated(g, x, y, z, shirt) {
    const h = PLAYER.makeHuman({ shirt });
    h.position.set(x, y - .92, z);
    h.userData.legs.forEach(l => { l.rotation.x = -1.4; });
    h.userData.arms.forEach(a => { a.rotation.x = -.8; });
    g.add(h); return h;
  }

  function make(type) {
    const g = new THREE.Group(), wheels = [];
    const wheel = (x, z, r) => {
      const hub = new THREE.Group(); hub.position.set(x, r, z); g.add(hub); wheels.push(hub);
      const tyre = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .22, 16), mat(0x151515));
      tyre.rotation.z = Math.PI / 2; hub.add(tyre);
      box(hub, .24, r * 1.5, .08, 0xaaaaaa, 0, 0, 0);
    };
    const head = (x, y, z) => {
      const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), lampMat); l.position.set(x, y, z); g.add(l);
    };
    let driver;
    if (type === 'bus') {
      box(g, 2.8, 1.2, 9, 0x2b7fb8, 0, 1.3, 0);
      box(g, 2.8, .3, 9, 0xf2f2ee, 0, 3.4, 0);
      for (let z = -4.4; z <= 4.4; z += 1.47) [-1.36, 1.36].forEach(x => box(g, .08, 1.4, .12, 0xf2f2ee, x, 2.55, z));
      driver = seated(g, .7, 1.9, 3.6, 0xf2f2ee);
      [-2, 0, 2].forEach((z, i) => seated(g, i % 2 ? .7 : -.7, 1.9, z, 0xe4472f));
      [-1.3, 1.3].forEach(x => [-3, 3].forEach(z => wheel(x, z, .6)));
      [-.9, .9].forEach(x => head(x, 1.2, 4.52));
    } else if (type === 'bike') {
      box(g, .3, .35, 1.1, 0xc62828, 0, .75, 0);
      box(g, .34, .15, .7, 0x222222, 0, .98, -.25);
      box(g, .8, .07, .07, 0x333333, 0, 1.25, .55);
      driver = seated(g, 0, 1.05, -.2, 0x333a55);
      wheel(0, .75, .38); wheel(0, -.75, .38);
      head(0, 1.1, .68);
    } else {
      const col = type === 'cng' ? 0x1e8a43 : 0xc0392b;
      box(g, 1.5, .6, 2.6, col, 0, .75, 0);
      box(g, 1.6, .15, 2.4, col, 0, 2.3, -.1);
      box(g, 1.5, .9, .12, col, 0, 1.5, -1.25);
      [-.72, .72].forEach(x => [-1.2, .1, 1.05].forEach(z => box(g, .07, 1.2, .07, 0x444444, x, 1.65, z)));
      driver = seated(g, 0, 1.15, .65, 0x6b5b3e);
      seated(g, -.36, 1.15, -.75, 0xd63b7a);
      wheel(0, 1.25, .36); wheel(-.78, -.85, .36); wheel(.78, -.85, .36);
      head(0, .9, 1.34);
    }
    return { g, wheels, driver, type, speed: 0, heading: 0 };
  }

  function place(scene, type, x, z, heading, route, seg) {
    const v = make(type);
    v.g.position.set(x, 0, z); v.heading = v.g.rotation.y = heading;
    v.route = route ? ROUTES[route] : null; v.seg = seg || 0;
    if (!route) v.driver.visible = false;
    scene.add(v.g); list.push(v);
  }

  function drive(v, dt, input) {
    const s = SPEC[v.type];
    if (input.gas || input.y > .5) v.speed += s.acc * dt;
    else if (input.brake) v.speed -= s.acc * (v.speed > 0 ? 3 : 1) * dt;
    else v.speed *= 1 - dt * .8;
    v.speed = Math.max(-4, Math.min(s.max, v.speed));
    v.heading -= input.x * 1.7 * dt * Math.max(-1, Math.min(1, v.speed / 4));
    const p = v.g.position;
    p.x += Math.sin(v.heading) * v.speed * dt; p.z += Math.cos(v.heading) * v.speed * dt;
    const x = p.x, z = p.z;
    MAP.collide(p, v.type === 'bus' ? 2 : 1);
    if (Math.hypot(p.x - x, p.z - z) > .01) v.speed *= .5;
  }

  function follow(v, dt, obstacles) {
    const p = v.g.position, t = v.route[(v.seg + 1) % v.route.length];
    const dx = t[0] - p.x, dz = t[1] - p.z, d = Math.hypot(dx, dz);
    if (d < 2) { v.seg = (v.seg + 1) % v.route.length; return; }
    const fx = dx / d, fz = dz / d;
    const blocked = obstacles.some(o => {
      const ax = o.x - p.x, az = o.z - p.z, ahead = ax * fx + az * fz;
      return ahead > .5 && ahead < 10 && Math.abs(ax * fz - az * fx) < 2;
    });
    const want = blocked ? 0 : SPEC[v.type].max * .65;
    v.speed += (want - v.speed) * Math.min(1, dt * (blocked ? 6 : 1.5));
    p.x += fx * v.speed * dt; p.z += fz * v.speed * dt;
    const turn = Math.atan2(fx, fz) - v.heading;
    v.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6);
  }

  window.VEHICLES = {
    list,
    get current() { return current; },
    build(scene) {
      place(scene, 'auto', 6.1, 46, 0);
      place(scene, 'cng', -112, -18, 1.57);
      place(scene, 'bike', 12, 30, 0);
      place(scene, 'auto', 420, 8, -1.57);
      const types = ['auto', 'cng', 'bike', 'bus', 'auto', 'cng'];
      for (let i = 0; i < 8; i++) {
        const north = i > 3, z = 60 + (i % 4) * 115;
        place(scene, types[i % 6], north ? -3.5 : 3.5, z, north ? Math.PI : 0, 'sadar', north ? 7 : 5);
      }
      place(scene, 'auto', 120, -2.8, 1.57, 'betua', 0);
      place(scene, 'cng', 300, 2.8, -1.57, 'betua', 2);
      place(scene, 'auto', -150, 2.6, -1.57, 'college', 0);
      place(scene, 'bike', -300, -2.6, 1.57, 'college', 2);
      beam = new THREE.SpotLight(0xfff2c0, 0, 45, .5, .5);
      scene.add(beam, beam.target);
    },
    nearest(p, r = 4) {
      return list.find(v => !v.route && v.g.position.distanceTo(p) < r) || null;
    },
    enter(v) { current = v; v.driver.visible = true; },
    /* returns where the player should stand */
    exit() {
      const v = current, p = v.g.position;
      current = null; v.speed = 0; v.driver.visible = false;
      AUDIO.engine(null);
      return MAP.collide(new THREE.Vector3(p.x + Math.cos(v.heading) * 2.2, 0, p.z - Math.sin(v.heading) * 2.2));
    },
    horn() { if (current) AUDIO.horn(current.type); },
    /* true when a moving vehicle strikes someone on foot */
    hit(p) {
      return p.y < 2 && list.some(v => v.route && v.speed > 3 && v.g.position.distanceTo(p) < (v.type === 'bus' ? 3 : 1.6));
    },
    setNight(night) { lampMat.color.set(night ? 0xfff2b0 : 0xdddddd); beam.intensity = night ? 2 : 0; },
    update(dt, playerPos, input) {
      const others = list.map(v => v.g.position);
      if (!current) others.push(playerPos);
      list.forEach(v => {
        if (v === current) drive(v, dt, input);
        else if (v.route) follow(v, dt, others);
        v.g.rotation.y = v.heading;
        v.wheels.forEach(w => { w.rotation.x += v.speed * dt * 2.5; });
        v.g.visible = v === current || v.g.position.distanceTo(playerPos) < 220;
      });
      if (!current) return;
      const p = current.g.position, fx = Math.sin(current.heading), fz = Math.cos(current.heading);
      beam.position.set(p.x + fx, 1.5, p.z + fz);
      beam.target.position.set(p.x + fx * 15, 0, p.z + fz * 15);
      AUDIO.engine(current.type, current.speed);
    }
  };
})();
