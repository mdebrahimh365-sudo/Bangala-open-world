import * as THREE from 'three';

const SIZE = 1024;
const FONT = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';

// Seeded random, so the map looks the same on every load
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}

function speckle(g, w, h, count, colors, max = 3) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = colors[(rand() * colors.length) | 0];
    const s = 1 + rand() * max;
    g.fillRect(rand() * w, rand() * h, s, s);
  }
}

// Road runs along the V axis: repeat.y = road length / road width
function drawRoad(g, w, h) {
  g.fillStyle = '#34373b';
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, 26000, ['#2a2d31', '#404449', '#4b4f54', '#25272a']);
  g.fillStyle = '#f4f4ee';
  g.fillRect(48, 0, 22, h);
  g.fillRect(w - 70, 0, 22, h);
  g.fillStyle = '#ffc61a';
  for (let y = 0; y < h; y += 512) g.fillRect(w / 2 - 13, y + 64, 26, 320);
}

function drawBrick(g, w, h) {
  g.fillStyle = '#c9c0b2';
  g.fillRect(0, 0, w, h);
  const bw = 128, bh = 64, gap = 8;
  const reds = ['#a8432f', '#b5503a', '#9c3b2a', '#bd5d40'];
  for (let row = 0; row < h / bh; row++) {
    const shift = row % 2 ? bw / 2 : 0;
    for (let col = -1; col < w / bw; col++) {
      // Same colour for both halves of a brick that wraps, so the tile is seamless
      const n = w / bw;
      g.fillStyle = reds[(row * 3 + ((col + n) % n)) % reds.length];
      g.fillRect(col * bw + shift + gap / 2, row * bh + gap / 2, bw - gap, bh - gap);
    }
  }
  speckle(g, w, h, 9000, ['#00000022', '#ffffff1c']);
}

// Light base: tint it per building with material.color
function drawConcrete(g, w, h) {
  g.fillStyle = '#e4e0d8';
  g.fillRect(0, 0, w, h);
  speckle(g, w, h, 30000, ['#cfcac1', '#f4f1ea', '#bdb8ae']);
}

function drawFootpath(g, w, h) {
  g.fillStyle = '#8d8a84';
  g.fillRect(0, 0, w, h);
  const t = 128;
  for (let y = 0; y < h; y += t) {
    for (let x = 0; x < w; x += t) {
      g.fillStyle = (x / t + y / t) % 2 ? '#b4aea4' : '#c2794f';
      g.fillRect(x + 3, y + 3, t - 6, t - 6);
    }
  }
  speckle(g, w, h, 12000, ['#00000020', '#ffffff18']);
}

// Each wave is drawn nine times with offsets so the texture tiles cleanly
function drawWater(g, w, h) {
  g.fillStyle = '#1f6f8b';
  g.fillRect(0, 0, w, h);
  g.lineCap = 'round';
  for (let i = 0; i < 420; i++) {
    const x = rand() * w, y = rand() * h, len = 30 + rand() * 90;
    g.strokeStyle = rand() > 0.5 ? '#7cc4d466' : '#0d4a6366';
    g.lineWidth = 3 + rand() * 4;
    for (const dx of [-w, 0, w]) {
      for (const dy of [-h, 0, h]) {
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.quadraticCurveTo(x + dx + len / 2, y + dy - 12, x + dx + len, y + dy);
        g.stroke();
      }
    }
  }
}

export async function createTextures(renderer) {
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  // Bengali glyphs must be loaded before they are drawn on a canvas
  try {
    await document.fonts.load(`700 120px "Hind Siliguri"`, 'জ্যাকব টাওয়ার চরফ্যাশন');
  } catch {
    console.warn('Sign font not loaded, using the device Bengali font');
  }

  const finish = (c, repeat = true) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = anisotropy;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  };

  // 4:1 canvas: use a 4:1 plane so the letters are not stretched
  const sign = (text, bg = '#0b6e4f', fg = '#ffffff') =>
    finish(canvas(SIZE, SIZE / 4, (g, w, h) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffbe2e';
      g.lineWidth = 14;
      g.strokeRect(14, 14, w - 28, h - 28);
      let px = 140;
      do { g.font = `700 ${px}px ${FONT}`; px -= 4; }
      while (g.measureText(text).width > w - 90 && px > 40);
      g.fillStyle = fg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, w / 2, h / 2 + 6);
    }), false);

  return {
    road: finish(canvas(SIZE, SIZE, drawRoad)),
    brick: finish(canvas(SIZE, SIZE, drawBrick)),
    concrete: finish(canvas(SIZE, SIZE, drawConcrete)),
    footpath: finish(canvas(SIZE, SIZE, drawFootpath)),
    water: finish(canvas(SIZE, SIZE, drawWater)),
    sign,
    signs: {
      tower: sign('জ্যাকব টাওয়ার', '#14508c'),
      bazar: sign('চরফ্যাশন বাজার'),
      hotel: sign('বিসমিল্লাহ হোটেল', '#b02a2a'),
      ghat: sign('বেতুয়া লঞ্চ ঘাট', '#0d5f73'),
    },
  };
}
