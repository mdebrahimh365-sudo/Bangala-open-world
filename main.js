/* main.js — renderer, day cycle, actions, missions, mini-map */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const show = (id, on) => $(id).classList.toggle('hidden', !on);
  const tap = (id, fn) => $(id).addEventListener('click', fn);

  let renderer, scene, camera, hemi, sun, rain, clock, marker, passenger;
  let money = 500, health = 100, fuel = 100, job = 0, carrying = false, riding = false, paused = true;
  let action = null, hurtAt = 0, toastTimer, timeMode = 'auto', night = null, elapsed = 0, mapTick = 0;

  const SKY = {
    day: { bg: 0x9fd6f2, sun: 0xfff6e0, s: .85, h: .8 },
    sunset: { bg: 0xf29a63, sun: 0xff9a4a, s: .7, h: .55 },
    night: { bg: 0x0b1430, sun: 0x8fa8ff, s: .18, h: .28 },
    rain: { bg: 0x75838c, sun: 0xbfcbd4, s: .3, h: .6 }
  };
  /* [from, x, z, to, x, z, fare] */
  const JOBS = [
    ['ফ্যাশন স্কয়ার', 24, 12, 'বেতুয়া লঞ্চ ঘাট', 436, 4, 150],
    ['বেতুয়া লঞ্চ ঘাট', 436, 4, 'বাস টার্মিনাল', 28, -470, 200],
    ['বাস টার্মিনাল', 28, -470, 'সরকারি কলেজ', -260, -8, 120],
    ['সরকারি কলেজ', -260, -8, 'ফ্যাশন স্কয়ার', 24, 12, 100]
  ];

  function toast(text) {
    $('toast').textContent = text; show('toast', true);
    clearTimeout(toastTimer); toastTimer = setTimeout(() => show('toast', false), 2200);
  }
  function stats() {
    $('money').textContent = Math.round(money);
    $('health-fill').style.width = health + '%';
    $('health-fill').style.background = health < 35 ? '#e4472f' : '#4fbf67';
  }
  function pay(cost) {
    if (money < cost) { toast('টাকা যথেষ্ট নেই'); return false; }
    money -= cost; AUDIO.cash(); stats(); return true;
  }

  function openShop(spot) {
    paused = true;
    $('shop-title').textContent = spot.title;
    $('shop-items').innerHTML = '';
    spot.items.forEach(item => {
      const b = document.createElement('button');
      b.textContent = `${item.name} — ৳${item.price}`;
      b.onclick = () => {
        if (!pay(item.price)) return;
        health = Math.min(100, health + item.heal); stats(); toast(`${item.name} নিলেন`);
      };
      $('shop-items').appendChild(b);
    });
    show('shop', true);
  }

  function setDriving(on) {
    show('walk-controls', !on); show('drive-controls', on); show('prompt', false);
    const i = PLAYER.input; i.gas = i.brake = i.sprint = i.jump = false;
  }

  function bind() {
    tap('btn-interact', () => {
      if (!action || riding) return;
      if (action.vehicle) { VEHICLES.enter(action.vehicle); setDriving(true); }
      else if (action.type === 'shop') openShop(action);
      else if (action.type === 'lift') { MAP.ride(); riding = true; }
      else toast('গাড়ি চালিয়ে পাম্পের কাছে থামুন');
    });
    tap('btn-exit', () => {
      const v = VEHICLES.current;
      if (!v) return;
      if (Math.abs(v.speed) > 4) return toast('আগে গাড়ি থামান');
      PLAYER.pos.copy(VEHICLES.exit()); setDriving(false);
    });
    tap('btn-horn', () => VEHICLES.horn());
    tap('btn-camera', () => toast(PLAYER.cycleCamera()));
    tap('btn-sound', () => { $('btn-sound').textContent = AUDIO.toggle() ? '🔊' : '🔇'; });
    tap('btn-settings', () => { paused = true; show('settings', true); });
    tap('btn-close', () => { paused = false; show('settings', false); });
    tap('btn-shop-close', () => { paused = false; show('shop', false); });
    tap('btn-start', () => { AUDIO.unlock(); show('start', false); show('hud', true); paused = false; });
    $('set-quality').onchange = e => resize(+e.target.value);
    $('set-time').onchange = e => { timeMode = e.target.value; };
    $('set-volume').oninput = e => AUDIO.setVolume(+e.target.value);
    window.addEventListener('resize', () => resize(+$('set-quality').value));
  }

  function resize(quality) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  }

  /* auto cycle: 100s day, 40s sunset, 70s night, 40s rain */
  function weather(dt) {
    let name = timeMode;
    if (name === 'auto') {
      const t = elapsed % 250;
      name = t < 100 ? 'day' : t < 140 ? 'sunset' : t < 210 ? 'night' : 'rain';
    }
    const k = Math.min(1, dt * 1.5), w = SKY[name];
    scene.background.lerp(new THREE.Color(w.bg), k);
    scene.fog.color.copy(scene.background).convertSRGBToLinear();
    sun.color.lerp(new THREE.Color(w.sun), k);
    sun.intensity += (w.s - sun.intensity) * k;
    hemi.intensity += (w.h - hemi.intensity) * k;
    if (night !== (name === 'night')) {
      night = name === 'night'; MAP.setNight(night); VEHICLES.setNight(night);
    }
    rain.visible = name === 'rain';
    if (rain.visible) {
      const a = rain.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) a.setY(i, (a.getY(i) - 28 * dt + 30) % 30);
      a.needsUpdate = true;
      rain.position.set(camera.position.x, camera.position.y - 15, camera.position.z);
    }
    return rain.visible ? 1 : 0;
  }

  function mission(v, p) {
    const j = JOBS[job], x = carrying ? j[4] : j[1], z = carrying ? j[5] : j[2];
    marker.position.set(x, 7 + Math.sin(elapsed * 3), z);
    passenger.visible = !carrying; passenger.position.set(j[1], 0, j[2] + 2);
    const dist = Math.round(Math.hypot(p.x - x, p.z - z));
    if (v && dist < 12 && Math.abs(v.speed) < 1.5) {
      if (!carrying) { carrying = true; toast(`যাত্রী উঠেছেন: ${j[3]} যাবেন`); }
      else { carrying = false; money += j[6]; stats(); AUDIO.cash(); toast(`ভাড়া পেলেন ৳${j[6]}`); job = (job + 1) % JOBS.length; }
    }
    const text = carrying ? `🚩 ${j[3]} পৌঁছে দিন (৳${j[6]})` : `🙋 যাত্রী: ${j[0]} → ${j[3]}`;
    $('mission').textContent = `${text} · ${dist} মি` + (v ? ` · ⛽ ${Math.ceil(fuel)}%` : '');
    show('mission', true);
  }

  function place(p) {
    if (p.y > 50) return 'জ্যাকব টাওয়ারের চূড়া';
    if (Math.hypot(p.x, p.z) < 34) return 'ফ্যাশন স্কয়ার';
    if (p.x > 390) return 'বেতুয়া ঘাট ও প্রশান্তি পার্ক';
    if (p.x > 30 && Math.abs(p.z) < 60) return 'বেতুয়া রোড';
    if (p.z < -420) return 'বাস টার্মিনাল';
    if (p.x < -430) return 'দক্ষিণ আইচার গ্রাম';
    if (p.x < -200) return 'কলেজ ও হাসপাতাল এলাকা';
    if (p.x < -75 && p.z < -12) return 'শেখ রাসেল পার্ক';
    if (p.x < -20 && Math.abs(p.z) < 70) return 'কলেজ রোড';
    if (Math.abs(p.x) < 30) return Math.abs(p.z) < 250 ? 'চরফ্যাশন বাজার' : 'সদর রোড';
    return 'চরফ্যাশন';
  }

  function minimap(p, heading) {
    const g = $('minimap').getContext('2d'), X = x => 150 + (x - p.x), Z = z => 150 + (z - p.z);
    g.clearRect(0, 0, 300, 300);
    g.fillStyle = '#35603a'; g.fillRect(0, 0, 300, 300);
    g.fillStyle = '#3f86a0'; g.fillRect(X(458), 0, 300, 300);
    g.strokeStyle = '#d9d9d4'; g.lineWidth = 11;
    MAP.roads.forEach(r => { g.beginPath(); g.moveTo(X(r[0]), Z(r[1])); g.lineTo(X(r[2]), Z(r[3])); g.stroke(); });
    const dot = (x, z, color, r) => { g.fillStyle = color; g.beginPath(); g.arc(x, z, r, 0, 7); g.fill(); };
    g.font = '700 16px "Hind Siliguri", sans-serif'; g.textAlign = 'center';
    MAP.landmarks.forEach(m => {
      dot(X(m.x), Z(m.z), '#ffb52e', 6);
      g.fillStyle = '#fff'; g.fillText(m.name, X(m.x), Z(m.z) - 9);
    });
    /* target dot stays on the rim when far away */
    const dx = marker.position.x - p.x, dz = marker.position.z - p.z, s = Math.min(1, 135 / Math.hypot(dx, dz));
    dot(150 + dx * s, 150 + dz * s, '#e4472f', 10);
    g.save(); g.translate(150, 150); g.rotate(Math.PI - heading);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(-9, 10); g.fill(); g.restore();
  }

  function step(dt) {
    elapsed += dt;
    const v = VEHICLES.current;
    PLAYER.update(dt, !v && !riding);
    VEHICLES.update(dt, PLAYER.pos, PLAYER.input);
    MAP.update(dt, elapsed, riding ? PLAYER.pos : null);
    if (riding && !MAP.liftBusy()) riding = false;
    const p = v ? v.g.position : PLAYER.pos;

    action = null;
    if (v) {
      PLAYER.pos.copy(p);
      fuel = Math.max(0, fuel - Math.abs(v.speed) * dt * .025);
      if (!fuel) v.speed = Math.max(-2, Math.min(3, v.speed));
      if (fuel < 90 && Math.abs(v.speed) < 1 && Math.hypot(p.x + 30, p.z + 476) < 8 && money >= 100) {
        pay(100); fuel = 100; toast('ট্যাংক ভরা হলো ৳১০০');
      }
    } else if (!riding) {
      action = MAP.spots.find(s => Math.abs(p.y - s.y) < 3 && Math.hypot(p.x - s.x, p.z - s.z) < s.r) || null;
      const near = !action && VEHICLES.nearest(p);
      if (near) action = { vehicle: near, label: 'গাড়িতে উঠুন' };
      if (elapsed > hurtAt && VEHICLES.hit(p)) {
        hurtAt = elapsed + 1.5; health -= 20; toast('সাবধান! গাড়ির ধাক্কা লেগেছে');
        if (health <= 0) {
          health = 100; money = Math.max(0, money - 100); p.set(9, 0, 40);
          toast('হাসপাতালের খরচ ৳১০০');
        }
        stats();
      }
    }
    if (action) $('prompt').textContent = action.label;
    show('prompt', !!action);

    mission(v, p);
    $('location').textContent = place(p);
    AUDIO.ambient(Math.max(0, Math.min(1, (p.x - 350) / 100)), weather(dt));
    PLAYER.updateCamera(camera, dt, p, v ? v.heading : null);
    if ((mapTick += dt) > .1) { mapTick = 0; minimap(p, v ? v.heading : PLAYER.model.rotation.y); }
  }

  function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(.05, clock.getDelta());
    if (!paused) step(dt); else AUDIO.engine(null);
    renderer.render(scene, camera);
  }

  function build() {
    renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true, powerPreference: 'high-performance' });
    renderer.outputEncoding = THREE.sRGBEncoding;
    scene = new THREE.Scene();
    scene.background = new THREE.Color(SKY.day.bg);
    scene.fog = new THREE.Fog(SKY.day.bg, 180, 650);
    camera = new THREE.PerspectiveCamera(65, 2, .2, 1600);
    hemi = new THREE.HemisphereLight(0xffffff, 0x556644, SKY.day.h);
    sun = new THREE.DirectionalLight(SKY.day.sun, SKY.day.s);
    sun.position.set(120, 200, 80);
    scene.add(hemi, sun);
    TEX.init(renderer);

    MAP.build(scene);
    PLAYER.build(scene);
    VEHICLES.build(scene);
    passenger = PLAYER.makeHuman({ shirt: 0xffb52e });
    marker = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3, 4), new THREE.MeshBasicMaterial({ color: 0xffd000 }));
    marker.rotation.x = Math.PI;
    scene.add(passenger, marker);

    /* colours were picked in sRGB; convert each shared material once */
    const seen = new Set();
    scene.traverse(o => {
      const m = o.material;
      if (m && m.color && !seen.has(m)) { seen.add(m); m.color.convertSRGBToLinear(); }
    });

    const drops = new Float32Array(1500 * 3);
    for (let i = 0; i < drops.length; i += 3) drops.set([Math.random() * 60 - 30, Math.random() * 30, Math.random() * 60 - 30], i);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(drops, 3));
    rain = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xcfe6ff, size: .15, transparent: true, opacity: .7 }));
    rain.visible = false; rain.frustumCulled = false; scene.add(rain);

    clock = new THREE.Clock();
    bind(); resize(1.5); stats();
    PLAYER.updateCamera(camera, 0, PLAYER.pos, null);
    loop();
    $('btn-start').disabled = false;
    $('btn-start').textContent = 'খেলা শুরু করুন';
  }

  TEX.ready().then(build).catch(err => {
    console.error(err);
    $('btn-start').textContent = 'সমস্যা: ' + err.message;
  });
})();
