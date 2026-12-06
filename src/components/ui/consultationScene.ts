import {
  AZ,
  DEG,
  PAD,
  VH,
  W,
  add3,
  circleProfile,
  cyl,
  dot,
  dot3,
  extrude,
  faceMatrix,
  flat,
  iso,
  knob,
  len3,
  lerp3,
  limb,
  line,
  mul3,
  n1,
  planD,
  poly3,
  prism,
  roundedPlan,
  runsOf,
  seg3,
  setIsoViewport,
  shadow,
  sideArc,
  signedArea,
  slab,
  solid,
  sub3,
  type P2,
  type P3,
  type Plan,
} from './isoPrimitives';

export const LOOP = 12;
export const STEPS = [
  { at: 0, label: 'Doctor asks' },
  { at: 2.6, label: 'Patient answers' },
  { at: 5.4, label: 'Nurse runs orders' },
  { at: 9.0, label: 'Vitals settle' },
];
export const CHIP_AT = [6.1, 6.9, 7.7, 8.5];
export const CHIPS = [
  { label: 'CBC', tool: 'order_test', held: false },
  { label: 'CRP', tool: 'order_test', held: false },
  { label: 'AMOXICILLIN', tool: '', held: true },
  { label: 'FOLLOW-UP 7D', tool: 'follow_up', held: false },
];
export const STILL_T = 11.1;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
export const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
export const windowed = (t: number, a: number, b: number) => ramp(t, a, a + 0.35) * (1 - ramp(t, b - 0.35, b));
export const stepOf = (t: number) => (t >= 9 ? 3 : t >= 5.4 ? 2 : t >= 2.6 ? 1 : 0);

export function vitalsAt(t: number) {
  const settle = ramp(t, 9.0, 11.0) * (1 - ramp(t, 11.4, 12.0));
  const calls = t < 11.55 ? CHIP_AT.filter((c) => t >= c).length : 0;
  return { settle, hr: Math.round(108 - 16 * settle), spo2: Math.round(95 + 2 * settle), calls };
}

export const readoutOf = (t: number) => {
  const v = vitalsAt(t);
  return `HR ${v.hr} bpm · SpO2 ${v.spo2}% · ${v.calls} tool call${v.calls === 1 ? '' : 's'}`;
};

const gauss = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s));
export const ecgAt = (p: number) =>
  0.12 * gauss(p, 0.16, 0.025) - 0.13 * gauss(p, 0.27, 0.008) + gauss(p, 0.295, 0.009) - 0.3 * gauss(p, 0.32, 0.01) + 0.27 * gauss(p, 0.55, 0.045);
export const plethAt = (p: number) => {
  const q = (p + 0.75) % 1;
  return 0.95 * gauss(q, 0.2, 0.075) + 0.32 * gauss(q, 0.45, 0.06);
};

const DX = 154;
const DY = 37;
export const D_SHOULDER: P3 = [DX + 0.2, 46.6, 65.2];
export const D_NECK: P3 = [DX - 1.2, 40.4, 70.2];
export const D_REST: P3 = [DX - 2.6, 50.4, 45.4];
export const DISC_ON_CHEST: P3 = [125.6, 40.2, 50.4];
export const HAND_FROM_DISC: P3 = [3.2, 1.8, 0.6];
export const LEAN: P3 = [-2.6, 0, -1.7];
const ARM_U = 14.5;
const ARM_F = 15.5;

const MON_FACE: P3 = [22, 20.5, 88];
export const ECG = { u0: 3, u1: 20.4, base: 8.4, amp: 4.4, n: 120, sweep: 2.6 };
export const PL = { base: 19.4, amp: 3.1 };
const CART_FACE: P3 = [3, 78, 84];
const CHIP_TOP = (i: number) => 9.8 + i * 5.0;
export const WAVE_X = [133.6, 141.4];
export const WAVE_Y = 36.4;
export const CLOCK: P3 = [96, 6.8, 82];

export interface ConsultationScene {
  svg: string;
  H: number;
}

let cachedScene: ConsultationScene | null = null;

function fit() {
  const pts: P3[] = [
    [0, 0, 98],
    [184, 0, 98],
    [0, 63, 98],
    [0, 96, -15],
    [184, 96, -15],
    [184, 0, -15],
    [3, 78, 84],
  ];
  setIsoViewport(0, 0, 1);
  const f = pts.map(iso);
  const xs = f.map((p) => p[0]);
  const ys = f.map((p) => p[1]);
  const l = Math.min(...xs);
  const r = Math.max(...xs);
  const u = Math.min(...ys);
  const d = Math.max(...ys);
  const k = (W - PAD * 2) / (r - l);
  const H = Math.round((d - u) * k + PAD * 2);
  setIsoViewport(W / 2 - ((l + r) / 2) * k, H / 2 - ((u + d) / 2) * k, k);
  return H;
}

function sideSeamPlan(p: Plan, z: number) {
  const ring = roundedPlan(p, 4);
  const n = ring.length;
  const ccw = signedArea(ring) > 0;
  const facing = ring.map(([ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % n];
    const dx = bx - ax;
    const dy = by - ay;
    const [nx, ny] = ccw ? [dy, -dx] : [-dy, dx];
    return nx * VH[0] + ny * VH[1] > 1e-9;
  });
  return runsOf(facing, true)
    .map((run) => poly3(run.map((i) => [ring[i][0], ring[i][1], z] as P3)))
    .join('');
}

function buildScene(): ConsultationScene {
  const H = fit();
  const o: string[] = [];
  const FLOOR: Plan = { x: 0, y: 0, w: 184, d: 96, r: 3 };

  o.push(`<path class="halo" d="${slab(FLOOR, -14, 12).fill}"/>`);
  const feet: P2[] = [
    [14, 14],
    [170, 14],
    [14, 82],
    [170, 82],
  ];
  for (const [x, y] of feet) {
    o.push(solid(cyl(x, y, 7.4, -15, 1.6, 28), 'm-navy'));
    o.push(solid(cyl(x, y, 5.6, -13.4, 5.4, 28), 'm-steel'));
  }
  o.push(solid(slab(FLOOR, -8, 8, 1.4, 4), 'm-navy', { inner: line(sideSeamPlan(FLOOR, -4.2), 'faint') }));
  const VINYL: Plan = { x: 4, y: 4, w: 176, d: 88, r: 1.5 };
  o.push(flat(planD(VINYL, 0), 'vinyl'));
  let seams = '';
  for (const x of [44, 84, 124, 164]) seams += seg3([x, 5, 0], [x, 92, 0]);
  for (const y of [34, 63]) seams += seg3([5, y, 0], [180, y, 0]);
  o.push(line(seams, 'faint'));
  o.push(line(planD(VINYL, 0), 'lo'));
  for (const [x, y] of [
    [175, 91],
    [9, 91],
    [175, 9],
  ] as P2[]) {
    o.push(line(planD({ x: x - 1.8, y: y - 1.8, w: 3.6, d: 3.6, r: 1.8 }, 0, 4), 'lo'));
    o.push(dot(iso([x, y, 0]), 0.7));
  }
  const plateM = faceMatrix([12, 96, 0], 'y');
  o.push(
    `<g transform="${plateM}"><rect class="plate" x="0" y="1.4" width="30" height="5" rx="0.6"/>` +
      `<circle class="pscrew" cx="1.6" cy="3.9" r="0.55"/><circle class="pscrew" cx="28.4" cy="3.9" r="0.55"/>` +
      `<text class="ptext" x="15" y="5.2" font-size="3.6" text-anchor="middle">EXAM 03</text></g>`,
  );

  const BACK: Plan = { x: 0, y: 0, w: 184, d: 5 };
  const LEFT: Plan = { x: 0, y: 5, w: 5, d: 58 };
  o.push(solid(slab(BACK, 0, 96, 0.8, 1), 'm-wall'));
  o.push(solid(slab(LEFT, 0, 96, 0.8, 1), 'm-wall'));
  o.push(solid(slab({ x: 5, y: 5, w: 179, d: 1 }, 0, 4.5), 'm-navy', { crease: false }));
  o.push(solid(slab({ x: 5, y: 6, w: 1, d: 57 }, 0, 4.5), 'm-navy', { crease: false }));
  o.push(solid(slab({ x: 5, y: 5, w: 179, d: 1.4 }, 34, 2.6), 'm-wallhi'));
  o.push(solid(slab({ x: 5, y: 6.4, w: 1.4, d: 56.6 }, 34, 2.6), 'm-wallhi'));
  let joints = '';
  for (const x of [62, 124]) joints += seg3([x, 5, 4.5], [x, 5, 34]) + seg3([x, 5, 36.6], [x, 5, 96]);
  o.push(line(joints, 'faint'));

  const posterM = faceMatrix([5.8, 34, 76], 'x');
  o.push(solid(slab({ x: 5, y: 15, w: 0.8, d: 19 }, 52, 24), 'm-cream'));
  o.push(
    `<g transform="${posterM}"><path class="pcross" d="M8 3.4h3v3h3v3h-3v3H8v-3H5v-3h3z"/>` +
      `<path class="prule" d="M3 15.4h13M3 17.8h10M3 20.2h12"/></g>`,
  );
  o.push(solid(slab({ x: 5, y: 47, w: 0.9, d: 3.6, r: 0.4 }, 45, 5.4), 'm-cream'));

  o.push(solid(slab({ x: 56, y: 5, w: 40, d: 2.2, r: 0.6 }, 55, 3), 'm-steel'));
  o.push(solid(slab({ x: 63.5, y: 7.2, w: 5, d: 3, r: 0.8 }, 46, 9), 'm-steel'));
  o.push(solid(cyl(66, 11.6, 1.5, 47.5, 6.5, 16), 'm-glass'));
  o.push(solid(cyl(66, 8.7, 1.6, 55, 2.2, 16), 'm-lime'));
  o.push(solid(slab({ x: 82.5, y: 7.2, w: 3, d: 2, r: 0.4 }, 52, 3), 'm-steel'));
  o.push(solid(cyl(84, 11.5, 3.4, 42, 10, 24, 0.5), 'm-glass', { inner: line(sideArc(84, 11.5, 3.4, 46), 'lo') }));
  o.push(solid(cyl(84, 11.5, 3.6, 52, 1.6, 24), 'm-navy'));

  o.push(solid(slab({ x: 106, y: 5, w: 42, d: 1.2 }, 50, 38), 'm-wallhi'));
  const winM = faceMatrix([108, 6.4, 86], 'y');
  o.push(
    `<g transform="${winM}"><rect class="sky" x="0" y="0" width="38" height="34"/>` +
      `<circle class="moon" cx="29" cy="8" r="3.2"/><circle class="star" cx="8" cy="6" r="0.5"/><circle class="star" cx="17" cy="11" r="0.4"/><circle class="star" cx="34" cy="20" r="0.4"/>` +
      `<path class="city" d="M0 34V26h5v-3h4v5h5v-7h6v4h4v-2h6v6h4v-6h4V34Z"/>` +
      `<path class="glint" d="M3 30 13 4h3L6 30ZM20 30 27 12h1.6L21.6 30Z"/>` +
      `<path class="mullion" d="M19 0V34M0 17H38"/><rect class="wframe" x="0" y="0" width="38" height="34"/></g>`,
  );
  o.push(solid(slab({ x: 104.6, y: 5, w: 44.8, d: 3.4, r: 0.6 }, 48.4, 1.8, 0.4), 'm-cream'));

  o.push(solid(prism(circleProfile(CLOCK[0], CLOCK[2], 6.6, 32), 'y', 5, 6.6, true), 'm-cream'));
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r0 = i % 3 === 0 ? 4.4 : 5.0;
    ticks += seg3([CLOCK[0] + Math.sin(a) * r0, 6.7, CLOCK[2] + Math.cos(a) * r0], [CLOCK[0] + Math.sin(a) * 5.7, 6.7, CLOCK[2] + Math.cos(a) * 5.7]);
  }
  o.push(line(ticks, 'dark'));
  o.push(line(seg3([CLOCK[0], 6.7, CLOCK[2]], [CLOCK[0] + 2.2, 6.7, CLOCK[2] + 2.6]), 'dark', ' stroke-width="1.4"'));
  o.push(line(seg3([CLOCK[0], 6.7, CLOCK[2]], [CLOCK[0] - 3.8, 6.7, CLOCK[2] + 1.1]), 'dark', ' stroke-width="1.1"'));
  o.push(`<path class="ln t-red" data-ref="clockS" d=""/>`);
  o.push(dot(iso([CLOCK[0], 6.7, CLOCK[2]]), 0.9, 'dt-dark'));

  let mon = '';
  mon += solid(slab({ x: 34, y: 5, w: 12, d: 1.5, r: 0.6 }, 68, 15), 'm-navy');
  mon += dot(iso([36, 6.5, 81]), 0.6) + dot(iso([44, 6.5, 81]), 0.6) + dot(iso([36, 6.5, 70]), 0.6) + dot(iso([44, 6.5, 70]), 0.6);
  mon += solid(slab({ x: 37.5, y: 6.5, w: 5, d: 6.4, r: 0.8 }, 72.5, 4), 'm-steel');
  mon += solid(cyl(40, 9.7, 2.6, 71.8, 5.4, 18), 'm-steel', { inner: line(sideArc(40, 9.7, 2.6, 74.5), 'lo') });
  mon += solid(slab({ x: 31, y: 14.5, w: 16, d: 3, r: 1.4 }, 88, 2.6), 'm-navy');
  mon += solid(slab({ x: 22, y: 12.5, w: 34, d: 8, r: 1.5 }, 62, 26, 0.8), 'm-case', { cls: 'mon-case' });
  mon += solid(cyl(51.8, 16.5, 1.3, 88, 1.5, 16), 'm-red', { ref: 'alarm' });
  mon += solid(prism(circleProfile(16.5, 70, 1.8, 16), 'x', 56, 57.8, true), 'm-steel');
  mon += solid(prism(circleProfile(16.5, 76, 1.2, 14), 'x', 56, 57.2, true), 'm-steel');
  let ui = `<rect class="scr" x="1.6" y="1.6" width="30.8" height="20.2" rx="0.6"/>`;
  ui += `<path class="grid" d="M${ECG.u0} 4.8H${ECG.u1}M${ECG.u0} ${ECG.base}H${ECG.u1}M${ECG.u0} 12H${ECG.u1}M${ECG.u0} 16.2H${ECG.u1}M21.4 2.8V20.6"/>`;
  ui += `<text class="mt mt-mute" x="3.2" y="4" font-size="2.2">II</text>`;
  ui += `<path class="ecg" data-ref="ecg" d=""/><circle class="ecg-head" data-ref="ecgHead" r="0.55" cx="0" cy="0"/>`;
  ui += `<path class="pleth" data-ref="pleth" d=""/>`;
  ui += `<text class="mt" data-ref="hrLbl" x="22.4" y="4.9" font-size="2.6">HR</text>`;
  ui += `<g data-ref="heart" transform="translate(27.6 3.9)"><path class="heart" d="M0 1C-1.6-0.1-1.1-1.5 0-0.7C1.1-1.5 1.6-0.1 0 1Z"/></g>`;
  ui += `<text class="mt mt-big" data-ref="hr" x="31.6" y="11.9" font-size="7.2" text-anchor="end">108</text>`;
  ui += `<text class="mt mt-cyan" x="22.4" y="16" font-size="2.6">SpO2</text>`;
  ui += `<text class="mt mt-cyan" data-ref="spo2" x="31.6" y="20.9" font-size="5.6" text-anchor="end">95</text>`;
  for (let i = 0; i < 4; i++) ui += `<rect class="btn" x="${3 + i * 4.4}" y="22.7" width="3" height="1.5" rx="0.4"/>`;
  ui += `<circle class="pwr" cx="30.6" cy="23.5" r="0.7"/>`;
  mon += `<g transform="${faceMatrix(MON_FACE, 'y')}">${ui}</g>`;
  o.push(`<g data-hit="monitor">${mon}</g>`);

  o.push(solid(slab({ x: 154, y: 5, w: 6.5, d: 4, r: 0.8 }, 50, 13), 'm-cream'));
  o.push(solid(slab({ x: 156, y: 9, w: 2.4, d: 1.4, r: 0.4 }, 49, 2.4), 'm-teal'));
  o.push(solid(slab({ x: 165, y: 5, w: 11, d: 4.4, r: 0.6 }, 38, 8), 'm-gold'));
  o.push(solid(slab({ x: 165, y: 5, w: 11, d: 4.4, r: 0.6 }, 46, 1.6), 'm-red'));
  o.push(shadow({ x: 165, y: 8, w: 13, d: 13, r: 6 }));
  o.push(solid(cyl(171.5, 14.5, 5.6, 0, 15, 28), 'm-steel', { inner: line(sideArc(171.5, 14.5, 5.6, 3), 'lo') }));
  o.push(solid(cyl(171.5, 14.5, 5.9, 15, 1.8, 28, 0.5), 'm-navy'));
  o.push(solid(slab({ x: 169.5, y: 19.6, w: 4, d: 2.4, r: 0.5 }, 0.4, 1.2), 'm-navy'));

  o.push(shadow({ x: 40, y: 10, w: 98, d: 36, r: 3 }));
  o.push(solid(slab({ x: 66, y: 16, w: 46, d: 22, r: 3 }, 0, 2.6, 0.6), 'm-navy'));
  o.push(solid(cyl(89, 27, 5.5, 2.6, 11, 28), 'm-steel', { inner: line(sideArc(89, 27, 5.5, 7.6), 'lo') }));
  o.push(solid(cyl(89, 27, 6.6, 12.6, 3.4, 28), 'm-navy'));
  o.push(solid(prism(circleProfile(39.6, 30, 3.2, 18), 'y', 15, 41, true), 'm-cream'));
  o.push(solid(slab({ x: 37.6, y: 13.4, w: 4, d: 1.6, r: 0.4 }, 19, 12), 'm-steel'));
  o.push(solid(slab({ x: 42, y: 12, w: 94, d: 32, r: 2 }, 16, 4.5, 0.6), 'm-steel'));
  o.push(
    solid(
      prism(
        [
          [43, 20.5],
          [64, 20.5],
          [64, 27.5],
          [43, 35],
        ],
        'y',
        12.6,
        43.4,
      ),
      'm-blue',
    ),
  );
  o.push(solid(slab({ x: 37.6, y: 41, w: 4, d: 1.6, r: 0.4 }, 19, 12), 'm-steel'));
  o.push(solid(slab({ x: 64, y: 12.6, w: 71, d: 30.8, r: 3 }, 20.5, 7, 0.9), 'm-blue'));
  o.push(flat(planD({ x: 66, y: 16.6, w: 69, d: 23.6 }, 27.6, 2), 'paper'));
  o.push(line(planD({ x: 66, y: 16.6, w: 69, d: 23.6 }, 27.6, 2), 'paper-e'));
  o.push(shadow({ x: 106, y: 46, w: 31, d: 16, r: 2 }));
  o.push(solid(slab({ x: 108, y: 47, w: 28, d: 13, r: 1.5 }, 0, 9.5, 0.6), 'm-navy'));
  o.push(solid(slab({ x: 109, y: 48, w: 26, d: 11, r: 1.2 }, 9.5, 0.8), 'm-hair'));
  let tread = '';
  for (const y of [50.5, 53, 55.5]) tread += seg3([109.6, y, 10.3], [134.4, y, 10.3]);
  o.push(line(tread, 'faint'));

  const leadPts: P3[] = [];
  const L0: P3 = [56, 19, 63];
  const L1: P3 = [82, 48, 18];
  const L2: P3 = [114.6, 46.4, 36.4];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    leadPts.push(add3(add3(mul3(L0, (1 - t) ** 2), mul3(L1, 2 * t * (1 - t))), mul3(L2, t * t)));
  }
  o.push(`<path class="cable" d="${poly3(leadPts)}"/>`);
  o.push(dot(iso(L0), 1.2, 'plug'));

  const PX = 122;
  o.push(solid(slab({ x: 114.3, y: 45.4, w: 5.8, d: 9.8, r: 2 }, 10.3, 2.2), 'm-sandal'));
  o.push(solid(slab({ x: 124.3, y: 45.4, w: 5.8, d: 9.8, r: 2 }, 10.3, 2.2), 'm-sandal'));
  o.push(solid(slab({ x: 115, y: 48, w: 4.4, d: 6, r: 1.8 }, 12.5, 1.6), 'm-skinA'));
  o.push(solid(slab({ x: 125, y: 48, w: 4.4, d: 6, r: 1.8 }, 12.5, 1.6), 'm-skinA'));
  o.push(solid(cyl(117.2, 48.4, 3.0, 13.6, 16, 24), 'm-pyjama', { inner: line(sideArc(117.2, 48.4, 3, 16), 'faint') }));
  o.push(solid(cyl(127.2, 48.4, 3.0, 13.6, 16, 24), 'm-pyjama', { inner: line(sideArc(127.2, 48.4, 3, 16), 'faint') }));
  o.push(solid(slab({ x: 112, y: 26, w: 20, d: 14, r: 3 }, 27.8, 6.4, 0.6), 'm-kurta'));
  o.push(solid(slab({ x: 112.4, y: 33, w: 9.2, d: 15, r: 3 }, 27.8, 6.8, 0.6), 'm-kurta'));
  o.push(solid(slab({ x: 122.4, y: 33, w: 9.2, d: 15, r: 3 }, 27.8, 6.8, 0.6), 'm-kurta'));
  o.push(limb([112.6, 33.5, 54], [111.2, 37.6, 43.4], 2.5, 'm-kurta'));
  const TORSO: Plan = { x: 113, y: 27.5, w: 18, d: 11.5, r: 3.2 };
  const kurtaM = faceMatrix([113, 39, 56], 'y');
  const kurtaUi =
    `<g transform="${kurtaM}"><path class="kplacket" d="M7.6 0.2V9.4H10.4V0.2"/>` +
    `<circle class="kbtn" cx="9" cy="3" r="0.45"/><circle class="kbtn" cx="9" cy="5.4" r="0.45"/><circle class="kbtn" cx="9" cy="7.8" r="0.45"/>` +
    `<path class="kprint" d="M2.6 13.6h.01M5.6 15.4h.01M12.4 15.4h.01M15.4 13.6h.01M2.6 18.6h.01M5.6 20.4h.01M12.4 20.4h.01M15.4 18.6h.01"/></g>`;
  o.push(solid(slab(TORSO, 34, 22, 0.8), 'm-kurta', { inner: kurtaUi }));
  o.push(solid(slab({ x: 117, y: 29.2, w: 10, d: 8.4, r: 3 }, 56, 1.6), 'm-kurtadk'));
  o.push(solid(cyl(PX, 33.2, 2.6, 56.6, 3, 20), 'm-skinA'));
  o.push(solid(cyl(PX, 31.2, 6.0, 63, 7.6, 28), 'm-hair'));
  o.push(solid(cyl(PX, 33.4, 6.3, 58.8, 12.6, 30, 0.8), 'm-skinA'));
  o.push(solid(cyl(PX - 0.1, 32.4, 6.5, 70.2, 2.6, 30, 1.1), 'm-hair'));
  o.push(solid(slab({ x: 127.8, y: 32, w: 1.6, d: 2.8, r: 0.7 }, 63, 4), 'm-skinA'));
  const headY = (x: number) => 33.4 + Math.sqrt(Math.max(0, 6.3 ** 2 - (x - PX) ** 2));
  for (const ex of [119.6, 124.4]) {
    o.push(dot(iso([ex, headY(ex) + 0.05, 66.2]), 0.85, 'eye'));
    o.push(line(seg3([ex - 1.1, headY(ex - 1.1) + 0.05, 67.8], [ex + 1.1, headY(ex + 1.1) + 0.05, 67.8]), 'brow'));
  }
  o.push(line(poly3([[119.9, headY(119.9) + 0.1, 64.4], [122, headY(122) + 0.1, 64.9], [124.1, headY(124.1) + 0.1, 64.4]]), 'stache'));
  o.push(`<g transform="${faceMatrix([120.7, headY(120.7) + 0.05, 63.5], 'y')}"><path class="mouth" data-ref="pMouth" d="M0 0h2.6v0.4H0z"/></g>`);
  o.push(limb([131.4, 33.5, 54], [132.6, 37.6, 43.4], 2.5, 'm-kurta'));
  o.push(limb([132.6, 37.6, 43.4], [128.4, 44.6, 36.2], 2.1, 'm-skinA'));
  o.push(limb(lerp3([132.6, 37.6, 43.4], [128.4, 44.6, 36.2], 0.14), lerp3([132.6, 37.6, 43.4], [128.4, 44.6, 36.2], 0.24), 2.6, 'm-kurta'));
  o.push(knob([128.4, 44.6, 36.2], 2.2, 'm-skinA'));
  o.push(limb([111.2, 37.6, 43.4], [115.8, 44.6, 36.2], 2.1, 'm-skinA'));
  o.push(limb(lerp3([111.2, 37.6, 43.4], [115.8, 44.6, 36.2], 0.14), lerp3([111.2, 37.6, 43.4], [115.8, 44.6, 36.2], 0.24), 2.6, 'm-kurta'));
  o.push(knob([115.8, 44.6, 36.2], 2.2, 'm-skinA'));
  o.push(solid(slab({ x: 113.4, y: 45, w: 3.2, d: 3, r: 0.8 }, 35.4, 2.4), 'm-steel'));
  o.push(`<circle class="spo2led" data-ref="spo2Led" cx="${n1(iso([115, 48.05, 36.6])[0])}" cy="${n1(iso([115, 48.05, 36.6])[1])}" r="1.1"/>`);

  o.push(shadow({ x: DX - 7, y: 27, w: 15, d: 20, r: 6 }));
  o.push(solid(slab({ x: DX - 6.4, y: 29, w: 11.8, d: 5, r: 1.8 }, 0, 3, 0.4), 'm-hair'));
  o.push(solid(cyl(DX + 0.5, 31.5, 3.2, 3, 37, 24), 'm-scrub'));
  o.push(solid(slab({ x: DX - 6.4, y: 40, w: 11.8, d: 5, r: 1.8 }, 0, 3, 0.4), 'm-hair'));
  o.push(solid(cyl(DX + 0.5, 42.5, 3.2, 3, 37, 24), 'm-scrub', { inner: line(sideArc(DX + 0.5, 42.5, 3.2, 8), 'faint') }));
  const tailM = faceMatrix([DX - 5.5, 47.5, 44], 'y');
  o.push(
    solid(slab({ x: DX - 5.5, y: 27, w: 12, d: 20.5, r: 3 }, 29, 15, 0.6), 'm-coat', {
      inner: `<g transform="${tailM}"><path class="pocket" d="M2.2 3.4h6v6.6h-6z"/></g>` + line(seg3([DX + 6.5, 37.25, 29], [DX + 6.5, 37.25, 44]), 'coat-l'),
    }),
  );
  o.push(solid(slab({ x: DX - 1.6, y: 47.5, w: 1, d: 0.8, r: 0.3 }, 38.6, 4.2), 'm-cyan'));
  o.push(`<path class="tube" data-ref="tube" d=""/>`);
  let up = '';
  up += limb([DX, 28, 65], [DX - 2, 25.4, 54], 2.7, 'm-coat');
  up += limb([DX - 2, 25.4, 54], [DX - 4, 26.6, 45.6], 2.4, 'm-coat');
  up += knob([DX - 4.2, 26.8, 44.6], 2.2, 'm-skinB');
  const backM = faceMatrix([DX + 6.5, 47, 68.5], 'x');
  up += solid(slab({ x: DX - 5.5, y: 27.5, w: 12, d: 19.5, r: 3.6 }, 42, 26.5, 0.8), 'm-coat', {
    inner: `<g transform="${backM}"><path class="coat-seam" d="M9.75 0V20.5"/></g>`,
  });
  up += solid(slab({ x: DX + 6.3, y: 31.2, w: 1, d: 12, r: 0.4 }, 46, 2.2), 'm-coat');
  up += dot(iso([DX + 7.3, 33, 47.1]), 0.6, 'dt-dark') + dot(iso([DX + 7.3, 41.4, 47.1]), 0.6, 'dt-dark');
  up += solid(slab({ x: DX - 4.5, y: 30, w: 11, d: 14, r: 3 }, 68.5, 2, 0.4), 'm-coat');
  up += solid(cyl(DX, DY, 2.9, 69, 3.6, 20), 'm-skinB');
  const loop: P3[] = [];
  for (let a = -30; a <= 100; a += 10) loop.push([DX + 3.8 * Math.cos(a * DEG), DY + 3.8 * Math.sin(a * DEG), 70.9]);
  up += `<path class="tube" d="${poly3(loop)}"/>`;
  up += solid(cyl(DX - 0.4, DY, 6.6, 71.8, 13.2, 30, 0.8), 'm-skinB');
  up += solid(cyl(DX + 3.2, DY, 4.6, 77.5, 8, 28), 'm-hair');
  up += solid(cyl(DX + 0.2, DY, 6.8, 84.2, 2.8, 30, 1.1), 'm-hair');
  up += solid(slab({ x: DX + 0.6, y: 43.3, w: 2.6, d: 1.4, r: 0.6 }, 77, 4), 'm-skinB');
  const eyeA = 130 * DEG;
  const eye: P3 = [DX - 0.4 + 6.65 * Math.cos(eyeA), DY + 6.65 * Math.sin(eyeA), 80];
  const tan: P3 = [-Math.sin(eyeA), Math.cos(eyeA), 0];
  up += dot(iso(eye), 0.85, 'eye');
  up += line(poly3([add3(eye, add3(mul3(tan, 1.5), [0, 0, 1])), add3(eye, add3(mul3(tan, -1.5), [0, 0, 1])), add3(eye, add3(mul3(tan, -1.5), [0, 0, -1])), add3(eye, add3(mul3(tan, 1.5), [0, 0, -1]))], true), 'specs');
  up += line(poly3([add3(eye, add3(mul3(tan, -1.5), [0, 0, 0.6])), [DX + 0.7, 44.4, 80.6]]), 'specs');
  up += line(seg3(add3(eye, add3(mul3(tan, 1.6), [0, 0, 2])), add3(eye, add3(mul3(tan, -1.4), [0, 0, 2.2]))), 'brow');
  o.push(`<g data-ref="docUpper">${up}</g>`);
  o.push(
    `<g data-ref="disc">${solid(prism(circleProfile(DISC_ON_CHEST[0], DISC_ON_CHEST[2], 2.2, 18), 'y', DISC_ON_CHEST[1] - 1, DISC_ON_CHEST[1] + 1, true), 'm-steel', { cls: 'disc' })}</g>`,
  );
  o.push(limb(D_SHOULDER, D_REST, 2.7, 'm-coat', 'armU'));
  o.push(limb(D_SHOULDER, D_REST, 2.4, 'm-coat', 'armF'));
  o.push(knob(D_REST, 2.3, 'm-skinB', 'hand'));

  o.push(shadow({ x: 151, y: 71, w: 18, d: 18, r: 9 }));
  const legs = [18, 90, 162, 234, 306].map((a) => a * DEG).sort((p, q) => Math.cos(p - AZ) - Math.cos(q - AZ));
  for (const a of legs) {
    const [c, sn] = [Math.cos(a), Math.sin(a)];
    const at = (r: number, w: number): P2 => [160 + r * c - w * sn, 80 + r * sn + w * c];
    o.push(solid(cyl(160 + 7.2 * c, 80 + 7.2 * sn, 1.4, 0, 2.4, 12), 'm-hair'));
    o.push(solid(extrude([at(0, -0.9), at(7.6, -0.7), at(7.6, 0.7), at(0, 0.9)], 2.4, 1.4), 'm-navy'));
  }
  o.push(solid(cyl(160, 80, 2.6, 4, 2.4, 20), 'm-navy'));
  o.push(solid(cyl(160, 80, 1.4, 6.4, 10.6, 16), 'm-steel'));
  o.push(solid(cyl(160, 80, 7.2, 17, 1.4, 32), 'm-navy'));
  o.push(solid(cyl(160, 80, 7, 18.4, 3.4, 32, 1), 'm-teal', { inner: line(sideArc(160, 80, 7, 20.1), 'faint') }));

  let cart = '';
  cart += shadow({ x: 3, y: 70.0, w: 50, d: 27, r: 3 });
  const casters: P2[] = [
    [8, 74],
    [46, 74],
    [8, 90],
    [46, 90],
  ];
  for (const [x, y] of casters) {
    cart += solid(prism(circleProfile(y, 2.3, 2.3, 16), 'x', x - 0.9, x + 0.9, true), 'm-hair');
    cart += solid(slab({ x: x - 1.6, y: y - 1.3, w: 3.2, d: 2.6, r: 0.6 }, 3.6, 2.4), 'm-navy');
  }
  cart += solid(slab({ x: 4, y: 70.0, w: 46, d: 24, r: 2 }, 6, 3, 0.6), 'm-navy');
  let drawers = '';
  const tabs = ['lime', 'cyan', 'gold'];
  [1.5, 11.6, 21.7].forEach((v, i) => {
    drawers += `<rect class="drawer" x="1.6" y="${v}" width="38.8" height="8.6" rx="0.6"/>`;
    drawers += `<rect class="dtab dtab-${tabs[i]}" x="33" y="${v + 1.4}" width="5" height="2.2" rx="0.3"/>`;
  });
  cart += solid(slab({ x: 6, y: 72.0, w: 42, d: 20, r: 1.5 }, 9, 31, 0.6), 'm-steel', {
    inner: `<g transform="${faceMatrix([6, 92, 40], 'y')}">${drawers}</g>`,
  });
  for (const z of [34.4, 24.3, 14.2]) cart += solid(slab({ x: 15, y: 92.0, w: 12, d: 1.3, r: 0.5 }, z - 0.8, 1.6), 'm-navy');
  cart += solid(slab({ x: 48, y: 74.4, w: 3, d: 1.4, r: 0.4 }, 30.6, 1.8), 'm-steel');
  cart += solid(slab({ x: 48, y: 88.2, w: 3, d: 1.4, r: 0.4 }, 30.6, 1.8), 'm-steel');
  cart += solid(prism(circleProfile(51.4, 31.5, 1.15, 14), 'y', 73.6, 90.6, true), 'm-steel');
  cart += solid(slab({ x: 3, y: 69.0, w: 48, d: 26, r: 2.4 }, 40, 3, 0.8), 'm-cream');
  cart += line(planD({ x: 5.4, y: 71.4, w: 43.2, d: 21.2, r: 1.2 }, 43), 'faint-c');
  cart += solid(cyl(27, 73.6, 3, 43, 2, 20), 'm-navy');
  cart += solid(cyl(27, 73.6, 1.8, 45, 7, 18), 'm-steel');
  cart += solid(slab({ x: 3, y: 75.0, w: 48, d: 3, r: 1.2 }, 51, 33, 0.6), 'm-case', { cls: 'cart-case' });
  let cui = `<rect class="scr" x="1.8" y="1.8" width="44.4" height="28.6" rx="0.6"/>`;
  cui += `<text class="mt mt-mute" x="4" y="6.7" font-size="4">NURSE AGENT</text>`;
  cui += `<circle class="cled" data-ref="cartLed" cx="35.2" cy="5.4" r="0.95"/>`;
  cui += `<text class="mt mt-lime" data-ref="calls" x="44.2" y="6.7" font-size="4" text-anchor="end">0/4</text>`;
  cui += `<path class="grid" d="M3.4 8.4H44.6"/>`;
  CHIPS.forEach((c, i) => {
    const t = CHIP_TOP(i);
    let g = `<rect class="chip${c.held ? ' chip-held' : ''}" x="3.4" y="${t}" width="41.2" height="4.3" rx="0.5"/>`;
    g += `<rect class="tick ${c.held ? 'tick-gold' : 'tick-lime'}" x="4.3" y="${t + 0.65}" width="3" height="3" rx="0.3"/>`;
    g += c.held
      ? `<path class="tickmark" d="M5.8 ${t + 1.25}V${t + 2.55}M5.8 ${t + 3.05}V${t + 3.1}"/>`
      : `<path class="tickmark" d="M4.9 ${t + 2.2}L5.6 ${t + 2.95}L6.95 ${t + 1.35}"/>`;
    g += `<text class="mt mt-chip" x="8.8" y="${t + 3.5}" font-size="4.1">${c.label}</text>`;
    g += c.held
      ? `<rect class="tag" x="35.6" y="${t + 0.65}" width="8.2" height="3" rx="0.3"/><text class="mt mt-tag" x="39.7" y="${t + 2.95}" font-size="3" text-anchor="middle">HELD</text>`
      : `<text class="mono" x="43.8" y="${t + 3.1}" font-size="2.3" text-anchor="end">${c.tool}</text>`;
    const cx = 24;
    const cy = t + 2.15;
    cui += `<g data-ref="chip${i}" opacity="0"><g data-ref="chipIn${i}" data-c="${cx} ${cy}">${g}</g></g>`;
  });
  cui += `<circle class="cam" cx="24" cy="31.6" r="0.5"/>`;
  cart += `<g transform="${faceMatrix(CART_FACE, 'y')}">${cui}</g>`;
  cart += solid(slab({ x: 31, y: 82.0, w: 15, d: 10, r: 1 }, 43, 5.6, 0.5), 'm-cream', {});
  cart += line(planD({ x: 35, y: 85.6, w: 7, d: 2.8, r: 1.4 }, 48.6, 4), 'dark');
  cart += solid(cyl(11.5, 88, 2.6, 43, 8.6, 20), 'm-teal', { inner: line(sideArc(11.5, 88, 2.6, 46.6), 'lo') });
  cart += solid(cyl(11.5, 88, 1, 51.6, 2.4, 12), 'm-navy');
  cart += solid(slab({ x: 11, y: 88.5, w: 1.1, d: 3.6, r: 0.4 }, 53, 1), 'm-navy');
  o.push(`<g data-hit="cart">${cart}</g>`);

  o.push(`<path class="wave wave-d" data-ref="waveD" d=""/><path class="wave wave-p" data-ref="waveP" d=""/>`);
  return { svg: o.join(''), H };
}

export const getConsultationScene = () => (cachedScene ??= buildScene());

export function armIK(s: P3, h: P3): P3 {
  const d = sub3(h, s);
  const dist = Math.min(len3(d), ARM_U + ARM_F - 0.01);
  const dir = mul3(d, 1 / (len3(d) || 1));
  const a = (ARM_U * ARM_U - ARM_F * ARM_F + dist * dist) / (2 * dist);
  const hh = Math.sqrt(Math.max(0, ARM_U * ARM_U - a * a));
  const pole: P3 = [0.15, 0.75, -0.65];
  const perp = sub3(pole, mul3(dir, dot3(pole, dir)));
  const pl = len3(perp) || 1;
  return add3(add3(s, mul3(dir, a)), mul3(perp, hh / pl));
}

export const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};
