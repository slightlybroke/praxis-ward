/* Pure isometric projection and multi-tone SVG geometry helpers. */

export type P2 = [number, number];
export type P3 = [number, number, number];

export interface Paths {
  fill: string;
  outline: string;
  crease: string;
  top: string;
  shades: string[];
  bevel?: string;
}

export interface Plan {
  x: number;
  y: number;
  w: number;
  d: number;
  r?: number;
}

export const DEG = Math.PI / 180;
export const AZ = 58 * DEG;
export const EL = 30 * DEG;
const sA = Math.sin(AZ);
const cA = Math.cos(AZ);
const sE = Math.sin(EL);
const cE = Math.cos(EL);
export const VIEW: P3 = [cA * cE, sA * cE, sE];
export const VH: P2 = [cA, sA];
const LIGHT: P2 = [-sA, cA];
export const W = 600;
export const PAD = 12;

let OX = 0;
let OY = 0;
let K = 1;

export function setIsoViewport(ox: number, oy: number, k: number) {
  OX = ox;
  OY = oy;
  K = k;
}

export const iso = ([x, y, z]: P3): P2 => [OX + (x * sA - y * cA) * K, OY + ((x * cA + y * sA) * sE - z * cE) * K];
export const vec = ([x, y, z]: P3): P2 => [(x * sA - y * cA) * K, ((x * cA + y * sA) * sE - z * cE) * K];

export const n1 = (v: number) => {
  const r = Math.round(v * 10) / 10;
  return Object.is(r, -0) ? '0' : String(r);
};
export const n3 = (v: number) => String(Math.round(v * 1000) / 1000);
export const pathOf = (pts: P2[], closed = false) =>
  pts.length ? pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('') + (closed ? 'Z' : '') : '';
export const poly3 = (pts: P3[], closed = false) => pathOf(pts.map(iso), closed);
export const seg3 = (a: P3, b: P3) => poly3([a, b]);
export const add3 = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub3 = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul3 = (a: P3, s: number): P3 => [a[0] * s, a[1] * s, a[2] * s];
export const lerp3 = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const len3 = (a: P3) => Math.hypot(a[0], a[1], a[2]);
export const dot3 = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export function roundedPlan({ x, y, w, d, r = 0 }: Plan, steps = 6): P2[] {
  const rad = Math.max(0, Math.min(r, w / 2, d / 2));
  const cs: [number, number, number][] = [
    [x + w - rad, y + rad, -90],
    [x + w - rad, y + d - rad, 0],
    [x + rad, y + d - rad, 90],
    [x + rad, y + rad, 180],
  ];
  const out: P2[] = [];
  for (const [cx, cy, start] of cs) {
    const count = rad > 0 ? steps : 0;
    for (let s = 0; s <= count; s++) {
      const a = (start + (count ? (90 * s) / count : 45)) * DEG;
      out.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
    }
  }
  return out;
}

const circleRing = (cx: number, cy: number, r: number, steps = 28): P2[] =>
  Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as P2;
  });

export function signedArea(pts: P2[]) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    a += ax * by - bx * ay;
  }
  return a / 2;
}

function hull(points: P2[]): P2[] {
  const s = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (s.length < 3) return s;
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: P2[] = [];
  for (const p of s) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  const up: P2[] = [];
  for (let i = s.length - 1; i >= 0; i--) {
    const p = s[i];
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}

export function runsOf(flags: boolean[], want: boolean) {
  const n = flags.length;
  const runs: number[][] = [];
  const start = flags.findIndex((f, i) => f !== flags[(i + n - 1) % n]);
  if (start < 0) return flags[0] === want ? [Array.from({ length: n + 1 }, (_, i) => i % n)] : [];
  let run: number[] | null = null;
  for (let s = 0; s < n; s++) {
    const i = (start + s) % n;
    if (flags[i] === want) {
      if (!run) run = [i];
      run.push((i + 1) % n);
    } else if (run) {
      runs.push(run);
      run = null;
    }
  }
  if (run) runs.push(run);
  return runs;
}

function bucketOf(nx: number, ny: number) {
  const hl = Math.hypot(nx, ny) || 1;
  const lit = ((nx * LIGHT[0] + ny * LIGHT[1]) / hl + 1) / 2;
  return Math.min(3, Math.max(0, Math.floor(lit * 4)));
}

/** Vertical extrusion of a plan ring: four side tones by facing, lighter top. */
export function extrude(ring: P2[], z: number, h: number, bevel = 0): Paths {
  const n = ring.length;
  const ccw = signedArea(ring) > 0;
  const normals = ring.map(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % n];
    const dx = bx - ax;
    const dy = by - ay;
    const l = Math.hypot(dx, dy) || 1;
    return (ccw ? [dy / l, -dx / l] : [-dy / l, dx / l]) as P2;
  });
  const facing = normals.map(([nx, ny]) => nx * VH[0] + ny * VH[1] > 1e-9);
  const top = ring.map(([x, y]) => iso([x, y, z + h]));
  const bot = ring.map(([x, y]) => iso([x, y, z]));
  const outline: string[] = [];
  const crease: string[] = [];
  for (const run of runsOf(facing, false)) outline.push(pathOf(run.map((i) => top[i])));
  for (const run of runsOf(facing, true)) {
    crease.push(pathOf(run.map((i) => top[i])));
    if (h > 0) outline.push(pathOf(run.map((i) => bot[i])));
  }
  if (h > 0) for (let i = 0; i < n; i++) if (facing[(i + n - 1) % n] !== facing[i]) outline.push(pathOf([top[i], bot[i]]));
  const shades: string[][] = [[], [], [], []];
  if (h > 0) {
    for (let i = 0; i < n; i++) {
      if (!facing[i]) continue;
      const j = (i + 1) % n;
      shades[bucketOf(normals[i][0], normals[i][1])].push(pathOf([top[i], top[j], bot[j], bot[i]], true));
    }
  }
  let bev: string | undefined;
  if (bevel > 0) {
    const inset = ring.map(([x, y], i) => {
      const [ax, ay] = normals[(i + n - 1) % n];
      const [bx, by] = normals[i];
      const mx = ax + bx;
      const my = ay + by;
      const l = Math.hypot(mx, my) || 1;
      return iso([x - (mx / l) * bevel, y - (my / l) * bevel, z + h]);
    });
    bev = runsOf(facing, true)
      .map((run) => pathOf([top[run[0]], ...run.slice(1, -1).map((i) => inset[i]), top[run[run.length - 1]]]))
      .join('');
  }
  return {
    fill: pathOf(hull([...top, ...bot]), true),
    outline: outline.join(''),
    crease: crease.join(''),
    top: pathOf(top, true),
    shades: shades.map((s) => s.join('')),
    bevel: bev,
  };
}

export const slab = (p: Plan, z: number, h: number, bevel = 0, steps = 6) => extrude(roundedPlan(p, steps), z, h, bevel);
export const cyl = (cx: number, cy: number, r: number, z: number, h: number, steps = 28, bevel = 0) =>
  extrude(circleRing(cx, cy, r, steps), z, h, bevel);

/** A convex profile in the (u, z) plane extruded along x or y: rollers, wheels, wedges. */
export function prism(profile: P2[], axis: 'x' | 'y', a: number, b: number, smooth = false): Paths {
  const at = (u: number, w: number, t: number): P3 => (axis === 'y' ? [u, t, w] : [t, u, w]);
  const n = profile.length;
  const cu = profile.reduce((s, p) => s + p[0], 0) / n;
  const cw = profile.reduce((s, p) => s + p[1], 0) / n;
  const ax: P3 = axis === 'y' ? [0, 1, 0] : [1, 0, 0];
  const faces: { pts: P3[]; nrm: P3; cap: boolean }[] = [
    { pts: profile.map(([u, w]) => at(u, w, b)), nrm: ax, cap: true },
    { pts: profile.map(([u, w]) => at(u, w, a)), nrm: mul3(ax, -1), cap: true },
  ];
  for (let i = 0; i < n; i++) {
    const [u0, w0] = profile[i];
    const [u1, w1] = profile[(i + 1) % n];
    let nu = w1 - w0;
    let nw = -(u1 - u0);
    if (nu * ((u0 + u1) / 2 - cu) + nw * ((w0 + w1) / 2 - cw) < 0) {
      nu = -nu;
      nw = -nw;
    }
    const l = Math.hypot(nu, nw) || 1;
    const nrm: P3 = axis === 'y' ? [nu / l, 0, nw / l] : [0, nu / l, nw / l];
    faces.push({ pts: [at(u0, w0, a), at(u1, w1, a), at(u1, w1, b), at(u0, w0, b)], nrm, cap: false });
  }
  const shades: string[][] = [[], [], [], []];
  const tops: string[] = [];
  const crease: string[] = [];
  const all: P2[] = [];
  for (const f of faces) {
    const pr = f.pts.map(iso);
    all.push(...pr);
    if (dot3(f.nrm, VIEW) <= 1e-6) continue;
    const d = pathOf(pr, true);
    if (f.nrm[2] > 0.55) tops.push(d);
    else shades[f.nrm[2] < -0.3 ? 0 : bucketOf(f.nrm[0], f.nrm[1])].push(d);
    if (!smooth || f.cap) crease.push(d);
  }
  const h = pathOf(hull(all), true);
  return { fill: h, outline: h, crease: crease.join(''), top: tops.join(''), shades: shades.map((s) => s.join('')) };
}

export const circleProfile = (cu: number, cw: number, r: number, steps = 18): P2[] => circleRing(cu, cw, r, steps);

export interface SolidOpts {
  inner?: string;
  crease?: boolean;
  ref?: string;
  cls?: string;
}

export function solid(p: Paths, mat: string, o: SolidOpts = {}) {
  let s = `<g class="s ${mat}${o.cls ? ` ${o.cls}` : ''}"${o.ref ? ` data-ref="${o.ref}"` : ''}>`;
  s += `<path class="f" d="${p.fill}"/>`;
  p.shades.forEach((d, i) => {
    if (d) s += `<path class="sh${i}" d="${d}"/>`;
  });
  if (p.top) s += `<path class="tp" d="${p.top}"/>`;
  if (o.crease !== false && p.crease) s += `<path class="c" d="${p.crease}"/>`;
  if (p.bevel) s += `<path class="c" d="${p.bevel}"/>`;
  if (o.inner) s += o.inner;
  s += `<path class="e" d="${p.outline}"/>`;
  return `${s}</g>`;
}

export const flat = (d: string, cls: string) => `<path class="${cls}" d="${d}"/>`;
export const line = (d: string, tone = 'lo', extra = '') => (d ? `<path class="ln t-${tone}"${extra} d="${d}"/>` : '');
export const dot = (p: P2, r: number, cls = 'dt') => `<circle class="${cls}" cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}"/>`;
export const planD = (p: Plan, z: number, steps = 6) => pathOf(roundedPlan(p, steps).map(([x, y]) => iso([x, y, z])), true);
export const shadow = (p: Plan) => `<path class="shd" d="${planD(p, 0)}"/>`;

/** Visible near half of a horizontal ring (seams round a cylinder). */
export function sideArc(cx: number, cy: number, r: number, z: number, steps = 18) {
  const f = Math.atan2(VH[1], VH[0]);
  const pts: P3[] = [];
  for (let s = 0; s <= steps; s++) {
    const a = f - Math.PI / 2 + (s / steps) * Math.PI;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a), z]);
  }
  return poly3(pts);
}

/** Affine map from a face's (u right, v down) coordinates onto a vertical face. */
export function faceMatrix(origin: P3, face: 'y' | 'x') {
  const o = iso(origin);
  const u = vec(face === 'y' ? [1, 0, 0] : [0, -1, 0]);
  const v = vec([0, 0, -1]);
  return `matrix(${n3(u[0])} ${n3(u[1])} ${n3(v[0])} ${n3(v[1])} ${n3(o[0])} ${n3(o[1])})`;
}

/** Limb as a shaded capsule: edge, body, highlight on the lit side. */
export function limbPaths(a: P3, b: P3, r: number) {
  const A = iso(a);
  const B = iso(b);
  let px = -(B[1] - A[1]);
  let py = B[0] - A[0];
  const l = Math.hypot(px, py) || 1;
  px /= l;
  py /= l;
  if (px > 0) {
    px = -px;
    py = -py;
  }
  const o = r * K * 0.42;
  const dx = ((B[0] - A[0]) / l) * o * 0.6;
  const dy = ((B[1] - A[1]) / l) * o * 0.6;
  const short = l > o * 2.4;
  const d = `M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}`;
  const h = short
    ? `M${n1(A[0] + px * o + dx)} ${n1(A[1] + py * o + dy)}L${n1(B[0] + px * o - dx)} ${n1(B[1] + py * o - dy)}`
    : `M${n1(A[0] + px * o)} ${n1(A[1] + py * o)}l0 0`;
  return { d, h };
}

export function limb(a: P3, b: P3, r: number, mat: string, ref?: string) {
  const { d, h } = limbPaths(a, b, r);
  const w = 2 * r * K;
  return (
    `<g class="limb ${mat}"${ref ? ` data-ref="${ref}"` : ''}>` +
    `<path class="lo" d="${d}" stroke-width="${n1(w + 1.6)}"/>` +
    `<path class="lf" d="${d}" stroke-width="${n1(w)}"/>` +
    `<path class="lh" d="${h}" stroke-width="${n1(r * K * 0.5)}"/></g>`
  );
}

export function knob(p: P3, r: number, mat: string, ref?: string) {
  const [x, y] = iso(p);
  return `<circle class="knob ${mat}"${ref ? ` data-ref="${ref}"` : ''} cx="${n1(x)}" cy="${n1(y)}" r="${n1(r * K)}"/>`;
}
