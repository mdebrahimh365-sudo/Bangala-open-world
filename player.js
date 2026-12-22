/* player.js — humans, NPC crowd, touch input, 4 cameras. Global: PLAYER */
(function () {
  'use strict';
  const mats = {}, geos = {};
  const mat = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color: c }));
  const input = { x: 0, y: 0, sprint: false, jump: false, gas: false, brake: false };
  const npcs = [], MODES = ['কাছের ক্যামেরা', 'দূরের ক্যামেরা', 'প্রথম-ব্যক্তি', 'উপর থেকে'];
  let obj, body, vy = 0, phase = 0, stepAt = 0, yaw = 0, pitch = .28, mode = 0, idle = 9;
  const cyl = (a, b, h) => geos[[a, b, h]] || (geos[[a, b, h]] = new THREE.CylinderGeometry(a, b, h, 10));
  const ball = r => geos[r] || (geos[r] = new THREE.SphereGeometry(r, 14, 10));

  function part(g, c, x, y, z, parent) {
    const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); parent.add(m); return m;
  }

  function makeHuman({ shirt = 0x1f6fb2, pants = 0x2b2f3a, skin = 0xb98563, female = false, lungi = false } = {}) {
    const g = new THREE.Group(), legs = [], arms = [];
    [-.11, .11].forEach(x => {
      const hip = new THREE.Group(); hip.position.set(x, .92, 0); g.add(hip); legs.push(hip);
      part(cyl(.095, .065, .86), pants, 0, -.43, 0, hip);
      part(ball(.085), 0x26201c, 0, -.87, .05, hip).scale.set(1, .6, 1.6);
    });
    part(cyl(.23, .17, .64), shirt, 0, 1.23, 0, g).scale.z = .65;
    part(ball(.23), shirt, 0, 1.52, 0, g).scale.set(1, .45, .65);
    if (female) part(cyl(.19, .34, .65), shirt, 0, .75, 0, g).scale.z = .75;
    if (lungi) part(cyl(.18, .22, .8), pants, 0, .58, 0, g).scale.z = .75;
    [-.29, .29].forEach(x => {
      const sh = new THREE.Group(); sh.position.set(x, 1.5, 0); g.add(sh); arms.push(sh);
      part(cyl(.065, .05, .3), shirt, 0, -.15, 0, sh);
      part(cyl(.048, .038, .34), skin, 0, -.45, 0, sh);
      part(ball(.052), skin, 0, -.65, 0, sh);
    });
    part(cyl(.065, .07, .12), skin, 0, 1.62, 0, g);
    part(ball(.15), skin, 0, 1.79, 0, g).scale.y = 1.12;
    part(ball(.162), female ? shirt : 0x17110d, 0, 1.84, -.035, g);
    [-.052, .052].forEach(x => part(ball(.018), 0x111111, x, 1.8, .142, g));
    g.userData = { legs, arms };
    return g;
  }

  function animate(h, p, amt) {
    const { legs, arms } = h.userData, s = Math.sin(p) * amt;
    legs[0].rotation.x = s; legs[1].rotation.x = -s;
    arms[0].rotation.x = -s * .8; arms[1].rotation.x = s * .8;
  }

  function hold(id, key) {
    const el = document.getElementById(id);
    const set = v => e => { e.preventDefault(); input[key] = v; el.classList.toggle('on', v); };
    el.addEventListener('pointerdown', set(true));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, set(false)));
  }

  function bindInput() {
    hold('btn-sprint', 'sprint'); hold('btn-jump', 'jump'); hold('btn-gas', 'gas'); hold('btn-brake', 'brake');
    const joy = document.getElementById('joystick'), stick = document.getElementById('stick');
    let jid = null, did = null, lx = 0, ly = 0;
    const move = e => {
      if (e.pointerId !== jid) return;
      const r = joy.getBoundingClientRect();
      let x = (e.clientX - r.left - r.width / 2) / 46, y = (e.clientY - r.top - r.height / 2) / 46;
      const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l;
      input.x = x; input.y = -y;
      stick.style.transform = `translate(${x * 40}px,${y * 40}px)`;
    };
    const end = e => { if (e.pointerId === jid) { jid = null; input.x = input.y = 0; stick.style.transform = ''; } };
    joy.addEventListener('pointerdown', e => { jid = e.pointerId; joy.setPointerCapture(jid); move(e); });
    joy.addEventListener('pointermove', move);
    joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);

    const cv = document.getElementById('game');
    cv.addEventListener('pointerdown', e => { did = e.pointerId; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(did); });
    cv.addEventListener('pointermove', e => {
      if (e.pointerId !== did) return;
      yaw -= (e.clientX - lx) * .006;
      pitch = Math.max(-.5, Math.min(1.2, pitch + (e.clientY - ly) * .004));
      lx = e.clientX; ly = e.clientY; idle = 0;
    });
    ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { did = null; }));
  }

  function spawnCrowd(scene) {
    const shirts = [0xe4472f, 0x2b7fb8, 0x4fbf67, 0xffb52e, 0x8e44ad, 0xf2f2ee, 0xd63b7a];
    const add = (ax, az, bx, bz) => {
      const i = npcs.length;
      const m = makeHuman({ shirt: shirts[i % 7], pants: i % 2 ? 0x2b2f3a : 0x35606e, female: i % 3 === 0, lungi: i % 5 === 1 });
      scene.add(m);
      npcs.push({ m, a: new THREE.Vector3(ax, 0, az), b: new THREE.Vector3(bx, 0, bz), u: Math.random(), dir: 1, v: 1 + Math.random() * .6 });
    };
    for (let i = 0; i < 18; i++) { const x = (i % 2 ? 1 : -1) * (8 + i % 3 * .8), z = -200 + i * 23; add(x, z, x, z + 34); }
    for (let i = 0; i < 6; i++) add(-118 + i % 3, -90 + i * 8, -118 + i % 3, -40);
    for (let i = 0; i < 6; i++) add(432 + i * 2, 20 + i * 14, 432 + i * 2, 70 + i * 12);
    for (let i = 0; i < 4; i++) add(-25 - i * 2, 16 + i * 2, 25, 16 + i * 2);
  }

  window.PLAYER = {
    input, makeHuman, npcs,
    get pos() { return obj.position; },
    get model() { return obj; },
    build(scene) {
      obj = new THREE.Group(); body = makeHuman({ shirt: 0x0f8b6d });
      obj.add(body); obj.position.set(9, 0, 40); scene.add(obj);
      spawnCrowd(scene); bindInput();
    },
    update(dt, onFoot) {
      npcs.forEach((n, i) => {
        const len = n.a.distanceTo(n.b);
        n.u += n.dir * n.v * dt / len;
        if (n.u > 1 || n.u < 0) { n.dir *= -1; n.u = Math.max(0, Math.min(1, n.u)); }
        n.m.position.lerpVectors(n.a, n.b, n.u);
        n.m.visible = n.m.position.distanceTo(obj.position) < 160;
        if (!n.m.visible) return;
        n.m.rotation.y = Math.atan2((n.b.x - n.a.x) * n.dir, (n.b.z - n.a.z) * n.dir);
        animate(n.m, performance.now() * .005 * n.v + i, .45);
      });
      if (!onFoot) return;
      const p = obj.position, amt = Math.min(1, Math.hypot(input.x, input.y));
      const speed = (input.sprint ? 9 : 4) * amt, s = Math.sin(yaw), c = Math.cos(yaw);
      const mx = -s * input.y + c * input.x, mz = -c * input.y - s * input.x;
      if (amt > .08) {
        p.x += mx / amt * speed * dt; p.z += mz / amt * speed * dt;
        const want = Math.atan2(mx, mz), d = Math.atan2(Math.sin(want - obj.rotation.y), Math.cos(want - obj.rotation.y));
        obj.rotation.y += d * Math.min(1, dt * 12);
      }
      MAP.collide(p);
      const floor = MAP.groundHeight(p);
      if (input.jump && p.y <= floor + .01) vy = 6;
      vy -= 18 * dt; p.y += vy * dt;
      if (p.y <= floor) { p.y = floor; vy = 0; }
      phase += dt * speed * 2.1;
      animate(body, phase, amt > .08 ? (input.sprint ? .95 : .6) : 0);
      if (p.y === floor && amt > .3 && phase - stepAt > Math.PI) { stepAt = phase; AUDIO.footstep(input.sprint); }
    },
    cycleCamera() { mode = (mode + 1) % 4; return MODES[mode]; },
    /* heading is the vehicle's direction, or null on foot */
    updateCamera(cam, dt, target, heading) {
      idle += dt;
      const driving = heading !== null;
      if (driving && idle > 1.5) {
        const d = heading + Math.PI - yaw;
        yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 3);
      }
      obj.visible = !driving && mode !== 2;
      const s = Math.sin(yaw), c = Math.cos(yaw), eye = driving ? 2 : 1.75;
      if (mode === 2) {
        cam.position.set(target.x, target.y + eye, target.z);
        cam.lookAt(target.x - s * 10, target.y + eye - Math.sin(pitch - .28) * 10, target.z - c * 10);
      } else if (mode === 3) {
        cam.position.set(target.x + s * 6, target.y + 48, target.z + c * 6);
        cam.lookAt(target);
      } else {
        const d = (mode ? 15 : 6) + (driving ? 3 : 0);
        cam.position.set(target.x + s * Math.cos(pitch) * d,
          Math.max(target.y + .4, target.y + 1.5 + Math.sin(pitch) * d), target.z + c * Math.cos(pitch) * d);
        cam.lookAt(target.x, target.y + 1.6, target.z);
      }
    }
  };
})();
