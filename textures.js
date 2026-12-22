/* textures.js — procedural textures. Global: TEX */
(function () {
  'use strict';
  const cache = {};
  let maxAniso = 4;

  function make(key, w, h, draw, rx = 1, ry = 1) {
    if (!cache[key]) {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.encoding = THREE.sRGBEncoding;
      t.anisotropy = maxAniso;
      t.repeat.set(rx, ry);
      cache[key] = t;
    }
    return cache[key];
  }

  function fill(g, color, w, h) { g.fillStyle = color; g.fillRect(0, 0, w, h); }

  function speckle(g, w, h, n, colors, size) {
    for (let i = 0; i < n; i++) {
      g.fillStyle = colors[i % colors.length];
      const s = 1 + Math.random() * size;
      g.fillRect(Math.random() * w, Math.random() * h, s, s);
    }
  }

  function bricks(g, w, h, bw, bh, mortar, shades) {
    fill(g, mortar, w, h);
    for (let row = 0; row * bh < h; row++) {
      const off = row % 2 ? -bw / 2 : 0;
      for (let x = off; x < w; x += bw) {
        g.fillStyle = shades[Math.floor(Math.random() * shades.length)];
        g.fillRect(x + 3, row * bh + 3, bw - 6, bh - 6);
      }
    }
  }

  window.TEX = {
    init(renderer) {
      maxAniso = renderer.capabilities.getMaxAnisotropy();
      Object.values(cache).forEach(t => { t.anisotropy = maxAniso; t.needsUpdate = true; });
    },

    /* wait for Bengali fonts before drawing any signboard */
    ready() {
      if (!document.fonts) return Promise.resolve();
      const load = Promise.all([
        document.fonts.load('800 80px "Baloo Da 2"', 'চরফ্যাশন'),
        document.fonts.load('700 60px "Hind Siliguri"', 'ভোলা')
      ]).catch(() => {});
      return Promise.race([load, new Promise(res => setTimeout(res, 3000))]);
    },

    /* u = across the road, v = along it */
    road(lanes = true) {
      return make('road' + lanes, 1024, 1024, (g, w, h) => {
        fill(g, '#3a3d40', w, h);
        speckle(g, w, h, 14000, ['#2c2e31', '#4b4f53', '#55585b'], 3);
        if (!lanes) return;
        g.fillStyle = '#eeeeea';
        g.fillRect(34, 0, 18, h); g.fillRect(w - 52, 0, 18, h);
        g.fillStyle = '#f4c430';
        for (let y = 0; y < h; y += 256) g.fillRect(w / 2 - 10, y, 20, 150);
      });
    },

    footpath() {
      return make('foot', 512, 512, (g, w, h) =>
        bricks(g, w, h, 128, 64, '#77726b', ['#b9b2a6', '#a9a296', '#c4bdb0']));
    },

    brickSoling() {
      return make('soling', 1024, 1024, (g, w, h) => {
        bricks(g, w, h, 128, 64, '#7a5a43', ['#a9523a', '#964632', '#b65f41']);
        speckle(g, w, h, 5000, ['#8a6a4a', '#6f8a45'], 4);
      });
    },

    brick() {
      return make('brick', 512, 512, (g, w, h) =>
        bricks(g, w, h, 96, 40, '#c9bfae', ['#a84b32', '#993f2b', '#b8583b']));
    },

    plaster(color) {
      return make('plaster' + color, 512, 512, (g, w, h) => {
        fill(g, color, w, h);
        speckle(g, w, h, 3500, ['rgba(0,0,0,.07)', 'rgba(255,255,255,.09)'], 4);
      });
    },

    /* one storey with two windows; repeat per floor */
    facade(color) {
      return make('facade' + color, 512, 512, (g, w, h) => {
        fill(g, color, w, h);
        speckle(g, w, h, 2500, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.08)'], 4);
        [70, 302].forEach(x => {
          g.fillStyle = '#e8e2d4'; g.fillRect(x - 10, 130, 160, 230);
          g.fillStyle = '#24566b'; g.fillRect(x, 140, 140, 210);
          g.fillStyle = '#7fb6c9'; g.fillRect(x + 8, 148, 55, 90);
          g.strokeStyle = '#1b1b1b'; g.lineWidth = 6;
          for (let i = 1; i < 6; i++) {
            g.beginPath(); g.moveTo(x + i * 23, 140); g.lineTo(x + i * 23, 350); g.stroke();
          }
        });
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h - 36, w, 36);
      });
    },

    tin(color = '#8f9da3') {
      return make('tin' + color, 512, 512, (g, w, h) => {
        fill(g, color, w, h);
        for (let x = 0; x < w; x += 32) {
          g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, 0, 9, h);
          g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 18, 0, 9, h);
        }
        speckle(g, w, h, 900, ['rgba(140,70,30,.4)'], 5);
      });
    },

    grass() {
      return make('grass', 1024, 1024, (g, w, h) => {
        fill(g, '#4c8a3a', w, h);
        speckle(g, w, h, 22000, ['#3f7a30', '#5c9c44', '#71a84a', '#6b7f35'], 5);
      });
    },

    paddy() {
      return make('paddy', 1024, 1024, (g, w, h) => {
        fill(g, '#5f7f2c', w, h);
        for (let y = 16; y < h; y += 48)
          for (let x = 8; x < w; x += 24) {
            g.strokeStyle = Math.random() < .5 ? '#9ccc3c' : '#c3d455';
            g.lineWidth = 4;
            g.beginPath(); g.moveTo(x, y + 20);
            g.lineTo(x + Math.random() * 16 - 8, y - 12); g.stroke();
          }
      });
    },

    water() {
      return make('water', 1024, 1024, (g, w, h) => {
        fill(g, '#4f8f94', w, h);
        g.lineWidth = 4;
        for (let i = 0; i < 700; i++) {
          const x = Math.random() * w, y = Math.random() * h, r = 12 + Math.random() * 40;
          g.strokeStyle = i % 3 ? 'rgba(210,240,235,.35)' : 'rgba(20,70,80,.35)';
          g.beginPath(); g.arc(x, y, r, Math.PI * .15, Math.PI * .85); g.stroke();
        }
      });
    },

    /* signboard: TEX.sign('বিসমিল্লাহ হোটেল', 'চরফ্যাশন বাজার', '#0b6b3a') */
    sign(title, sub = '', bg = '#0b6b3a', fg = '#ffffff') {
      return make(['sign', title, sub, bg, fg].join('|'), 1024, 256, (g, w, h) => {
        fill(g, bg, w, h);
        g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28);
        g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '800 92px "Baloo Da 2", sans-serif';
        g.fillText(title, w / 2, sub ? 102 : h / 2, w - 70);
        if (sub) {
          g.font = '700 46px "Hind Siliguri", sans-serif';
          g.fillText(sub, w / 2, 196, w - 70);
        }
      });
    }
  };
})();
