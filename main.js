import * as THREE from 'three';
import { createTextures } from './textures.js';
import { GameAudio } from './audio.js';
import { buildMap, ROAD } from './map.js';
import { Player, Crowd, createHuman, animateHuman } from './player.js';
import { Traffic, headlight } from './vehicles.js';

const $ = (id) => document.getElementById(id);
let toastTimer;
const toast = (text) => {
  $('toast').textContent = text;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2200);
};
// Shows errors on screen, since phones have no console
window.addEventListener('error', (e) => toast(e.message));

const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color();
scene.fog = new THREE.Fog(0xffffff, 60, 220);
const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 400);
const hemi = new THREE.HemisphereLight(0xdcefff, 0x55603f, 1.4);
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 160 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.03;
scene.add(hemi, sun, sun.target);

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const textures = await createTextures(renderer);
const audio = new GameAudio();
const map = buildMap(scene, textures);
const player = new Player(scene, camera, canvas, audio);
player.position.set(-33, 0, -4);
player.yaw = -Math.PI / 2;
const crowd = new Crowd(scene, map.routes, 24);
const traffic = new Traffic(scene, audio);

// Weather
const SKY = {
  day:    { sky: 0x93c6ee, hemi: 1.4, sun: 2.2, color: 0xfff4e0, lamp: 0 },
  sunset: { sky: 0xf29b6b, hemi: 0.9, sun: 1.6, color: 0xff9a4d, lamp: 1 },
  night:  { sky: 0x0b1530, hemi: 0.45, sun: 0.35, color: 0x9db8ff, lamp: 2.5 },
  rain:   { sky: 0x66737f, hemi: 1.0, sun: 0.6, color: 0xcfd8e0, lamp: 0.8 },
};
const DROPS = 1200;
const rainPos = new Float32Array(DROPS * 6);
for (let i = 0; i < DROPS; i++) {
  const x = Math.random() * 40 - 20, y = Math.random() * 20, z = Math.random() * 40 - 20;
  rainPos.set([x, y, z, x, y + 0.5, z], i * 6);
}
const rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rainPos, 3)),
  new THREE.LineBasicMaterial({ color: 0xbfd8f0, transparent: true, opacity: 0.55 }));
rain.frustumCulled = false;
scene.add(rain);

function setWeather(name) {
  const s = SKY[name];
  scene.background.set(s.sky);
  scene.fog.color.set(s.sky);
  hemi.intensity = s.hemi;
  sun.intensity = s.sun;
  sun.color.set(s.color);
  map.lamp.emissiveIntensity = s.lamp;
  headlight.emissiveIntensity = 0.3 + s.lamp;
  rain.visible = name === 'rain';
}
setWeather('day');

// Money, health and buttons
let money = 500, health = 100;
const where = () => (player.vehicle ? player.vehicle.group.position : player.position);

function nearbySpot() {
  const p = player.position;
  return map.spots.find((s) => Math.hypot(p.x - s.position.x, p.z - s.position.z) < s.radius && Math.abs(p.y - s.position.y) < 2);
}

function releaseAll() {
  Object.assign(player.input, { x: 0, z: 0, sprint: false, jump: false });
  drive.gas = drive.brake = false;
  $('stick').style.transform = '';
  document.querySelectorAll('.pressed').forEach((b) => b.classList.remove('pressed'));
}

function interact() {
  if (player.vehicle) return;
  const spot = nearbySpot();
  if (spot?.type === 'lift') return toast(spot.use(player.position));
  if (spot?.type === 'college') return toast('চরফ্যাশন সরকারি কলেজে স্বাগতম');
  if (spot) {
    if (health >= 100) return toast('আপনি সুস্থ আছেন');
    if (money < spot.price) return toast('টাকা কম আছে');
    money -= spot.price;
    health = Math.min(100, health + (spot.type === 'food' ? 50 : 30));
    audio.coin();
    return toast(`৳ ${spot.price} খরচ হলো`);
  }
  const v = traffic.nearest(player.position);
  if (!v) return toast('কাছে কোনো গাড়ি নেই');
  releaseAll();
  player.enter(v);
}

function exitVehicle() {
  const v = player.vehicle;
  if (!v) return;
  player.exit(map.colliders);
  if (player.vehicle) return toast('এখানে নামার জায়গা নেই');
  player.mesh.rotation.y = v.group.rotation.y;
  player.vy = 0;
  releaseAll();
}

const horn = () => player.vehicle && traffic.horn(player.vehicle);
const cameraNext = () => toast(player.cycleCamera());
const drive = { gas: false, brake: false, steer: 0 };

function hold(id, down, up) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    b.classList.add('pressed');
    down();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    b.addEventListener(type, () => { b.classList.remove('pressed'); up?.(); });
  }
}
hold('btn-jump', () => { player.input.jump = true; });
hold('btn-sprint', () => { player.input.sprint = true; }, () => { player.input.sprint = false; });
hold('btn-interact', interact);
hold('btn-gas', () => { drive.gas = true; }, () => { drive.gas = false; });
hold('btn-brake', () => { drive.brake = true; }, () => { drive.brake = false; });
hold('btn-horn', horn);
hold('btn-exit', exitVehicle);

// Joystick
const joystick = $('joystick');
let stickId = null;
function moveStick(e) {
  if (e.pointerId !== stickId) return;
  const r = joystick.getBoundingClientRect();
  let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
  const scale = Math.min(1, 44 / (Math.hypot(x, y) || 1));
  x *= scale; y *= scale;
  $('stick').style.transform = `translate(${x}px, ${y}px)`;
  player.input.x = x / 44;
  player.input.z = -y / 44;
}
joystick.addEventListener('pointerdown', (e) => { stickId = e.pointerId; joystick.setPointerCapture(stickId); moveStick(e); });
joystick.addEventListener('pointermove', moveStick);
for (const type of ['pointerup', 'pointercancel']) {
  joystick.addEventListener(type, (e) => {
    if (e.pointerId !== stickId) return;
    stickId = null;
    player.input.x = player.input.z = 0;
    $('stick').style.transform = '';
  });
}

// Keyboard, for testing on a computer
const keys = new Set();
function fromKeys() {
  const k = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);
  player.input.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
  player.input.z = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown');
  player.input.sprint = !!k('ShiftLeft', 'ShiftRight');
  drive.gas = player.input.z > 0;
  drive.brake = player.input.z < 0;
}
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  keys.add(e.code);
  fromKeys();
  if (e.code === 'Space') player.input.jump = true;
  if (e.code === 'KeyE') player.vehicle ? exitVehicle() : interact();
  if (e.code === 'KeyH') horn();
  if (e.code === 'KeyC') cameraNext();
});
window.addEventListener('keyup', (e) => { keys.delete(e.code); fromKeys(); });

// Top bar and settings
$('btn-camera').onclick = cameraNext;
$('btn-sound').onclick = () => { $('btn-sound').textContent = audio.toggleMute() ? '🔇' : '🔊'; };
$('btn-settings').onclick = () => { releaseAll(); $('settings').hidden = false; };
$('close-settings').onclick = () => { $('settings').hidden = true; };
$('sensitivity').oninput = (e) => { player.sensitivity = Number(e.target.value); };
$('volume').oninput = (e) => audio.setVolume(e.target.value);
$('weather').onchange = (e) => setWeather(e.target.value);
$('show-fps').onchange = (e) => { $('fps').hidden = !e.target.checked; };
$('quality').onchange = (e) => {
  const [ratio, shadow] = { low: [1, 0], med: [1.5, 1024], high: [2, 2048] }[e.target.value];
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, ratio));
  sun.castShadow = shadow > 0;
  if (shadow) sun.shadow.mapSize.set(shadow, shadow);
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  resize();
};

// Passenger missions
const stop = (name, x, z) => ({ name, position: new THREE.Vector3(x, 0, z) });
const STOPS = [
  stop('চরফ্যাশন বাজার', -ROAD.x, 0), stop('বেতুয়া লঞ্চ ঘাট', ROAD.x, 0), stop('ফ্যাশন স্কয়ার', 0, -ROAD.z),
  stop('সরকারি কলেজ', 0, ROAD.z), stop('বিসমিল্লাহ হোটেল', -ROAD.x, -20),
];
const marker = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 6, 32, 1, true),
  new THREE.MeshBasicMaterial({ color: 0xffbe2e, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
const passenger = createHuman({ outfit: 'panjabi', top: 0xf0a81c, bottom: 0xeeeae0 });
scene.add(marker, passenger);
let mission;

function newMission() {
  const from = Math.floor(Math.random() * STOPS.length);
  const to = (from + 1 + Math.floor(Math.random() * (STOPS.length - 1))) % STOPS.length;
  mission = { from: STOPS[from], to: STOPS[to], riding: false };
  const p = mission.from.position;
  passenger.position.copy(p);
  if (Math.abs(p.x) === ROAD.x) passenger.position.x += Math.sign(p.x) * 5.5;
  else passenger.position.z += Math.sign(p.z) * 5.5;
  passenger.visible = true;
  marker.position.set(p.x, 3, p.z);
}
newMission();

function updateMission() {
  const v = player.vehicle;
  const goal = mission.riding ? mission.to : mission.from;
  $('mission').textContent = mission.riding ? `যাত্রী নামান: ${goal.name}`
    : v ? `যাত্রী তুলুন: ${goal.name}` : `গাড়িতে উঠুন। যাত্রী আছেন: ${goal.name}`;
  if (!v || Math.abs(v.speed) > 1 || v.group.position.distanceTo(goal.position) > 7) return;
  if (!mission.riding) {
    mission.riding = true;
    passenger.visible = false;
    marker.position.set(mission.to.position.x, 3, mission.to.position.z);
    toast(`যাত্রী উঠেছেন। গন্তব্য: ${mission.to.name}`);
  } else {
    const fare = Math.round(30 + mission.from.position.distanceTo(mission.to.position));
    money += fare;
    audio.coin();
    toast(`ভাড়া পেলেন ৳ ${fare}`);
    newMission();
  }
}

// Keep the player from walking through vehicles
function pushOut() {
  const p = player.position;
  for (const v of traffic.list) {
    const h = v.group.rotation.y, dx = p.x - v.group.position.x, dz = p.z - v.group.position.z;
    const ahead = dx * Math.sin(h) + dz * Math.cos(h);
    const side = dx * Math.cos(h) - dz * Math.sin(h);
    const reach = v.width / 2 + 0.28;
    if (p.y > 1.5 || Math.abs(ahead) > v.half + 0.28 || Math.abs(side) > reach) continue;
    const push = (Math.sign(side) || 1) * reach - side;
    p.x += Math.cos(h) * push;
    p.z -= Math.sin(h) * push;
  }
}

// GPS mini-map: the top of the map is where the camera faces
const gps = $('minimap').getContext('2d');
function drawMap() {
  const me = where(), sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
  const point = (x, z) => {
    const dx = x - me.x, dz = z - me.z;
    return [128 + (dz * sin - dx * cos) * 2, 128 - (dx * sin + dz * cos) * 2];
  };
  const shape = (corners) => {
    gps.beginPath();
    corners.forEach(([x, z]) => gps.lineTo(...point(x, z)));
    gps.closePath();
  };
  const dot = (position, color, size) => {
    let [x, y] = point(position.x, position.z);
    const d = Math.hypot(x - 128, y - 128);
    if (d > 112) { x = 128 + ((x - 128) * 112) / d; y = 128 + ((y - 128) * 112) / d; }
    gps.fillStyle = color;
    gps.beginPath();
    gps.arc(x, y, size, 0, Math.PI * 2);
    gps.fill();
  };
  gps.fillStyle = '#29465b';
  gps.fillRect(0, 0, 256, 256);
  shape([[56, -90], [160, -90], [160, 90], [56, 90]]);
  gps.fillStyle = '#1f7fa3';
  gps.fill();
  shape([[-ROAD.x, -ROAD.z], [ROAD.x, -ROAD.z], [ROAD.x, ROAD.z], [-ROAD.x, ROAD.z]]);
  gps.strokeStyle = '#cfd6dc';
  gps.lineWidth = ROAD.width * 2;
  gps.stroke();
  for (const v of traffic.list) if (v !== player.vehicle) dot(v.group.position, '#ff6b5e', 4);
  dot(mission.riding ? mission.to.position : mission.from.position, '#ffbe2e', 10);
  dot(me, '#ffffff', 8);
}

const PLACES = [['চরফ্যাশন বাজার', -48, 0], ['বেতুয়া ঘাট', 58, 0], ['ফ্যাশন স্কয়ার', 0, -62], ['জ্যাকব টাওয়ার', 0, 0],
  ['সরকারি কলেজ', 0, 32], ['বিসমিল্লাহ হোটেল', -26, -18], ['ফার্মেসি', -26, 18]];

const clock = new THREE.Clock();
let slow = 0, frames = 0, elapsed = 0;

renderer.setAnimationLoop(() => {
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05);
  const v = player.vehicle;

  if (v) {
    drive.steer = player.input.x;
    traffic.drive(v, drive, dt, map.colliders);
    audio.engine(v.type, v.speed / v.max);
  } else {
    if (player.input.sprint && (player.input.x || player.input.z)) health = Math.max(0, health - dt * 2);
    if (health < 10) player.input.sprint = false;
  }
  map.update(dt, player);
  player.update(dt, map.colliders);
  if (!player.vehicle) pushOut();

  const me = where();
  const people = crowd.list.map((n) => n.mesh.position);
  if (!player.vehicle) people.push(player.position);
  crowd.update(dt, me, camera);
  traffic.update(dt, people, camera);
  animateHuman(passenger, 'walk', 0, dt);
  marker.rotation.y += dt;
  updateMission();

  sun.position.set(me.x + 25, me.y + 50, me.z + 20);
  sun.target.position.copy(me);

  if (rain.visible) {
    rain.position.set(camera.position.x, camera.position.y - 10, camera.position.z);
    for (let i = 0; i < rainPos.length; i += 6) {
      let y = rainPos[i + 1] - dt * 22;
      if (y < 0) y += 20;
      rainPos[i + 1] = y;
      rainPos[i + 4] = y + 0.5;
    }
    rain.geometry.attributes.position.needsUpdate = true;
  }
  audio.setRain(rain.visible ? 1 : 0);
  audio.setRiver(THREE.MathUtils.clamp((me.x - 20) / 35, 0, 1));

  slow += raw;
  frames++;
  elapsed += raw;
  if (slow > 0.1) {
    slow = 0;
    drawMap();
    $('wallet').textContent = `৳ ${money}  ❤️ ${Math.round(health)}`;
    const place = PLACES.find(([, x, z]) => Math.hypot(me.x - x, me.z - z) < 18);
    $('location').textContent = place ? place[0] : 'চরফ্যাশন রোড';
    const spot = !player.vehicle && nearbySpot();
    $('btn-interact').textContent = spot ? spot.label : 'ঢুকুন / গাড়ি';
  }
  if (elapsed > 1) {
    $('fps').textContent = `${Math.round(frames / elapsed)} FPS`;
    frames = 0;
    elapsed = 0;
  }
  renderer.render(scene, camera);
});
