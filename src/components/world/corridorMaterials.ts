import * as THREE from 'three';

export const FONT_BOLD = '/assets/fonts/inter-700.woff';
export const FONT_MED = '/assets/fonts/inter-500.woff';
export const FONT_HEAVY = '/assets/fonts/inter-800.woff';

export const PALETTE = {
  wall: '#e8e5de',
  wallLobby: '#ece8df',
  skirting: '#4a4f57',
  rail: '#b9c3cc',
  railWood: '#a77b52',
  leaf: '#c9a77d',
  frame: '#cfd5dc',
  steel: '#b8bec6',
  navy: '#15233c',
};

export function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function makeCeilingTex() {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = '#efeeea';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const v = 225 + Math.random() * 25;
      g.fillStyle = `rgba(${v},${v},${v - 4},0.55)`;
      g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
    }
    g.fillStyle = '#c9cbcd';
    g.fillRect(0, 0, 256, 5);
    g.fillRect(0, 0, 5, 256);
  });
}

export function makeOutdoorTex() {
  return canvasTex(1024, 512, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 340);
    sky.addColorStop(0, '#7fb2e6');
    sky.addColorStop(0.7, '#cfe3f3');
    sky.addColorStop(1, '#eef3f2');
    g.fillStyle = sky;
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 14; i++) {
      const x = Math.random() * 1024;
      const y = 40 + Math.random() * 160;
      const r = 40 + Math.random() * 80;
      const cg = g.createRadialGradient(x, y, 0, x, y, r);
      cg.addColorStop(0, 'rgba(255,255,255,0.55)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = cg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 22; i++) {
      const w = 40 + Math.random() * 70;
      const h = 60 + Math.random() * 170;
      const x = i * 48 - 20;
      const shade = 180 + Math.random() * 40;
      g.fillStyle = `rgb(${shade - 20},${shade - 8},${shade + 6})`;
      g.fillRect(x, 340 - h, w, h);
      g.fillStyle = 'rgba(255,255,255,0.25)';
      for (let yy = 340 - h + 8; yy < 330; yy += 14) {
        for (let xx = x + 6; xx < x + w - 8; xx += 12) g.fillRect(xx, yy, 6, 7);
      }
    }
    g.fillStyle = '#8aa26f';
    g.fillRect(0, 380, 1024, 132);
    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * 1024;
      const y = 300 + Math.random() * 95;
      const r = 4 + Math.random() * 9;
      const lit = (395 - y) / 95;
      g.fillStyle = `rgb(${50 + lit * 50 + Math.random() * 15},${80 + lit * 60 + Math.random() * 20},${45 + lit * 25})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    const src = g.canvas;
    const copy = document.createElement('canvas');
    copy.width = src.width;
    copy.height = src.height;
    copy.getContext('2d')!.drawImage(src, 0, 0);
    g.filter = 'blur(2.5px)';
    g.drawImage(copy, 0, 0);
    g.filter = 'none';
  });
}

export function makeArtTex(seed: number) {
  const palettes = [
    ['#2f5d8a', '#8fb7d6', '#e9dcc4', '#d88b5a'],
    ['#3d7a6a', '#a9cdb8', '#f1e7d0', '#c9a24a'],
    ['#6b4f7a', '#c6b3d4', '#f3ece0', '#d7836f'],
    ['#24496b', '#e3c79a', '#f6f1e7', '#7aa5b8'],
  ];
  const p = palettes[seed % palettes.length];
  return canvasTex(256, 320, (g) => {
    g.fillStyle = p[2];
    g.fillRect(0, 0, 256, 320);
    let s = seed * 9301 + 49297;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 7; i++) {
      g.fillStyle = p[i % 4];
      g.globalAlpha = 0.55 + rnd() * 0.4;
      g.beginPath();
      g.arc(rnd() * 256, rnd() * 320, 30 + rnd() * 90, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = p[0];
    g.fillRect(0, 250 + rnd() * 30, 256, 6);
  });
}

/** Polished speckled vinyl / terrazzo, 0.6 m tiles (one texture = 2.4 m). */
export function makeFloorTex() {
  return canvasTex(1024, 1024, (g) => {
    g.fillStyle = '#d8d9d5';
    g.fillRect(0, 0, 1024, 1024);
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const v = Math.random() * 10 - 5;
        g.fillStyle = `rgba(${128 + v * 8},${128 + v * 8},${128 + v * 7},0.05)`;
        g.fillRect(tx * 256, ty * 256, 256, 256);
      }
    }
    const chips = ['#9aa0a6', '#7d8288', '#b9b6ae', '#eeeeea', '#a59c8e', '#6f7b86', '#c9c4b8'];
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = chips[(Math.random() * chips.length) | 0];
      g.globalAlpha = 0.35 + Math.random() * 0.5;
      const r = Math.random() < 0.92 ? 0.6 + Math.random() * 1.3 : 2 + Math.random() * 2.5;
      g.beginPath();
      g.arc(Math.random() * 1024, Math.random() * 1024, r, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(70,74,78,0.55)';
    for (let i = 0; i <= 4; i++) {
      g.fillRect(i * 256 - 1, 0, 2, 1024);
      g.fillRect(0, i * 256 - 1, 1024, 2);
    }
  });
}
