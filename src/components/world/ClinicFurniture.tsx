import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Clone, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { ActivePatient, PatientCase } from '../../game/types';
import { CLINIC_LABELS, type ClinicId } from '../../game/clinic';
import { BED, DESK, DOOR, ROOM } from './clinicLayout';
import { canvasTex, makeArtTex } from './corridorMaterials';
import { hindiLabel, useSignFontsReady } from './hindi';

export const PLANT_URL = '/assets/models/potted_plant_02/potted_plant_02_lod.glb';
export const CLOCK_URL = '/assets/models/wall_clock/wall_clock_1k.gltf';

export function Box({
  p,
  s,
  c,
  r = 0.7,
  m = 0,
  cast = false,
  rot,
}: {
  p: [number, number, number];
  s: [number, number, number];
  c: string;
  r?: number;
  m?: number;
  cast?: boolean;
  rot?: [number, number, number];
}) {
  return (
    <mesh position={p} rotation={rot} castShadow={cast} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={r} metalness={m} />
    </mesh>
  );
}

export function Cyl({
  p,
  r,
  h,
  c,
  rough = 0.4,
  metal = 0,
  rot,
}: {
  p: [number, number, number];
  r: number;
  h: number;
  c: string;
  rough?: number;
  metal?: number;
  rot?: [number, number, number];
}) {
  return (
    <mesh position={p} rotation={rot} castShadow>
      <cylinderGeometry args={[r, r, h, 16]} />
      <meshStandardMaterial color={c} roughness={rough} metalness={metal} />
    </mesh>
  );
}

function makeEmrTex(c: PatientCase | null, clinic: string) {
  return canvasTex(640, 400, (g) => {
    g.fillStyle = '#f4f7fb';
    g.fillRect(0, 0, 640, 400);
    g.fillStyle = '#1d4f91';
    g.fillRect(0, 0, 640, 54);
    g.fillStyle = '#ffffff';
    g.font = '600 24px Inter, system-ui, sans-serif';
    g.fillText(`OPD · ${clinic}`, 20, 36);
    g.fillStyle = '#16233c';
    if (!c) {
      g.font = '500 26px Inter, system-ui, sans-serif';
      g.fillText('Waiting for the next patient', 20, 120);
      return;
    }
    g.font = '700 32px Inter, system-ui, sans-serif';
    g.fillText(`${c.name}`, 20, 104);
    g.font = '500 22px Inter, system-ui, sans-serif';
    g.fillStyle = '#4a5a72';
    g.fillText(`${c.age} y · ${c.gender === 'F' ? 'Female' : 'Male'} · UHID ${c.id.toUpperCase()}`, 20, 138);
    g.fillStyle = '#16233c';
    g.font = '600 20px Inter, system-ui, sans-serif';
    g.fillText('Chief complaint', 20, 184);
    g.font = '400 20px Inter, system-ui, sans-serif';
    const words = c.chiefComplaint.split(' ');
    let line = '';
    let y = 214;
    for (const w of words) {
      if (g.measureText(line + w).width > 590) {
        g.fillText(line, 20, y);
        line = '';
        y += 28;
        if (y > 300) break;
      }
      line += w + ' ';
    }
    if (y <= 300) g.fillText(line, 20, y);
    const v = c.vitals;
    g.fillStyle = '#e6edf6';
    g.fillRect(0, 330, 640, 70);
    g.fillStyle = '#16233c';
    g.font = '600 20px Inter, system-ui, sans-serif';
    g.fillText(`HR ${v.hr}   BP ${v.bp}   SpO₂ ${v.spo2}%   T ${v.temp}°C   RR ${v.rr}`, 20, 372);
  });
}

export function Desk({ patient, clinicLabel }: { patient: ActivePatient | null; clinicLabel: string }) {
  const patientCase = patient?.case ?? null;
  const tex = useMemo(() => makeEmrTex(patientCase, clinicLabel), [patientCase, clinicLabel]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <group position={[DESK.x, 0, DESK.z]}>
      <Box p={[0, DESK.h - 0.02, 0]} s={[DESK.w, 0.04, DESK.d]} c="#d9c3a2" r={0.45} cast />
      <Box p={[-DESK.w / 2 + 0.22, DESK.h / 2 - 0.02, 0]} s={[0.42, DESK.h - 0.04, DESK.d - 0.04]} c="#eeeae2" r={0.5} cast />
      <Box p={[DESK.w / 2 - 0.03, DESK.h / 2 - 0.02, 0]} s={[0.04, DESK.h - 0.04, DESK.d - 0.04]} c="#eeeae2" r={0.5} />
      <Box p={[0.2, DESK.h / 2 + 0.05, DESK.d / 2 - 0.03]} s={[DESK.w - 0.5, DESK.h - 0.3, 0.02]} c="#eeeae2" r={0.5} />
      {[0.12, 0.3, 0.48].map((y) => (
        <Box key={y} p={[-DESK.w / 2 + 0.22, y, -DESK.d / 2 + 0.005]} s={[0.36, 0.14, 0.012]} c="#e3ddd2" r={0.5} />
      ))}
      {/* Monitor faces the doctor (-z), set to the left so the patient stays in view */}
      <group position={[0.55, DESK.h, 0.1]} rotation={[0, Math.PI - 0.35, 0]}>
        <Box p={[0, 0.03, 0]} s={[0.22, 0.02, 0.16]} c="#2a2d31" r={0.4} />
        <Box p={[0, 0.16, 0.02]} s={[0.04, 0.24, 0.03]} c="#2a2d31" r={0.4} />
        <Box p={[0, 0.36, 0]} s={[0.58, 0.36, 0.03]} c="#121417" r={0.3} cast />
        <mesh position={[0, 0.36, 0.0155]}>
          <planeGeometry args={[0.54, 0.33]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
      <Box p={[-0.3, DESK.h + 0.012, -0.15]} s={[0.42, 0.02, 0.14]} c="#2b2e33" r={0.5} />
      <Box p={[0.05, DESK.h + 0.01, -0.12]} s={[0.07, 0.015, 0.1]} c="#2b2e33" r={0.5} />
      {/* Prescription pad, pen stand, BP machine */}
      <Box p={[0.35, DESK.h + 0.008, -0.1]} s={[0.15, 0.012, 0.21]} c="#fbfaf6" r={0.8} />
      <Cyl p={[0.6, DESK.h + 0.05, 0.25]} r={0.035} h={0.1} c="#2e3b52" rough={0.5} />
      <Box p={[0.45, DESK.h + 0.05, 0.22]} s={[0.24, 0.09, 0.16]} c="#e9edf1" r={0.4} />
      <Box p={[0.45, DESK.h + 0.096, 0.2]} s={[0.12, 0.004, 0.07]} c="#1d2b3b" r={0.3} />
      <Box p={[0.12, DESK.h + 0.025, 0.25]} s={[0.24, 0.03, 0.3]} c="#f4f1e8" r={0.8} />
    </group>
  );
}

export function OfficeChair({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <Box p={[0.15, 0.06, 0]} s={[0.3, 0.03, 0.04]} c="#2a2d31" r={0.4} />
          <Cyl p={[0.29, 0.03, 0]} r={0.025} h={0.03} c="#1a1c1f" rot={[Math.PI / 2, 0, 0]} />
        </group>
      ))}
      <Cyl p={[0, 0.25, 0]} r={0.025} h={0.35} c="#9aa1a8" metal={0.9} rough={0.3} />
      <Box p={[0, 0.46, 0]} s={[0.5, 0.08, 0.48]} c="#2d3a4f" r={0.7} cast />
      <Box p={[0, 0.82, -0.25]} s={[0.46, 0.55, 0.07]} c="#2d3a4f" r={0.7} cast rot={[0.08, 0, 0]} />
    </group>
  );
}

export function PatientChair({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      {[[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].map(([a, b]) => (
        <Cyl key={`${a}${b}`} p={[a, 0.22, b]} r={0.015} h={0.44} c="#aab2ba" metal={0.9} rough={0.3} />
      ))}
      <Box p={[0, 0.45, 0]} s={[0.5, 0.06, 0.48]} c="#2f5f8f" r={0.6} cast />
      <Box p={[0, 0.78, -0.23]} s={[0.5, 0.5, 0.05]} c="#2f5f8f" r={0.6} cast rot={[-0.08, 0, 0]} />
      {[-0.26, 0.26].map((a) => (
        <Box key={a} p={[a, 0.64, 0]} s={[0.04, 0.03, 0.42]} c="#aab2ba" m={0.9} r={0.3} />
      ))}
    </group>
  );
}

export function ExamBed() {
  return (
    <group position={[BED.x, 0, BED.z]}>
      <Box p={[0, BED.h - 0.06, 0]} s={[BED.w, 0.1, BED.len]} c="#3a5f86" r={0.55} cast />
      <Box p={[0, BED.h, 0.1]} s={[BED.w - 0.04, 0.012, BED.len - 0.3]} c="#f4f2ec" r={0.85} />
      <Box p={[0, BED.h + 0.12, -BED.len / 2 + 0.3]} s={[BED.w - 0.02, 0.1, 0.55]} c="#3a5f86" r={0.55} rot={[0.35, 0, 0]} />
      <Box p={[0, BED.h + 0.09, -BED.len / 2 + 0.22]} s={[0.45, 0.08, 0.3]} c="#ffffff" r={0.9} rot={[0.35, 0, 0]} />
      <Box p={[0, 0.3, 0]} s={[BED.w - 0.12, 0.5, BED.len - 0.3]} c="#e9ecef" r={0.4} />
      <Box p={[0, 0.08, BED.len / 2 + 0.12]} s={[0.4, 0.16, 0.24]} c="#cfd4d9" r={0.4} m={0.3} />
      <Cyl p={[0, BED.h + 0.06, -BED.len / 2 + 0.02]} r={0.05} h={0.5} c="#fbfaf6" rough={0.9} rot={[0, 0, Math.PI / 2]} />
      <Box p={[-BED.w / 2 - 0.35, ROOM.h - 0.05, 0]} s={[0.03, 0.03, BED.len + 0.6]} c="#c9ced4" m={0.8} r={0.3} />
      <mesh position={[-BED.w / 2 - 0.35, 1.6, BED.len / 2 - 0.1]} castShadow>
        <boxGeometry args={[0.04, 2.6, 0.8]} />
        <meshStandardMaterial color="#9cc7cf" roughness={0.9} />
      </mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[-BED.w / 2 - 0.34 + (i % 2) * 0.03, 1.6, BED.len / 2 - 0.45 + i * 0.13]}>
          <cylinderGeometry args={[0.025, 0.025, 2.6, 8]} />
          <meshStandardMaterial color="#9cc7cf" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function makeVitalsTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 300;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { canvas: c, tex: t };
}

export function VitalsMonitor({ patient }: { patient: ActivePatient | null }) {
  const { canvas, tex } = useMemo(makeVitalsTex, []);
  const st = useRef({ t: 0, acc: 0 });
  useFrame((_, dt) => {
    const s = st.current;
    s.t += dt;
    s.acc += dt;
    if (s.acc < 0.1) return;
    s.acc = 0;
    const g = canvas.getContext('2d')!;
    g.fillStyle = '#05080c';
    g.fillRect(0, 0, 512, 300);
    const v = patient?.case.vitals;
    const hr = v?.hr ?? 0;
    g.strokeStyle = '#3cff7a';
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x < 330; x += 2) {
      const ph = ((x / 330) * 4 + s.t * (hr / 60)) % 1;
      const y = 80 - (v ? (ph > 0.42 && ph < 0.46 ? 50 : ph > 0.46 && ph < 0.5 ? -18 : Math.sin(ph * 30) * 2) : 0);
      if (x === 0) g.moveTo(x + 14, y);
      else g.lineTo(x + 14, y);
    }
    g.stroke();
    g.strokeStyle = '#3cc8ff';
    g.beginPath();
    for (let x = 0; x < 330; x += 2) {
      const y = 190 - (v ? Math.sin(x / 40 + s.t * 1.6) * 16 : 0);
      if (x === 0) g.moveTo(x + 14, y);
      else g.lineTo(x + 14, y);
    }
    g.stroke();
    g.font = '700 44px Inter, system-ui, sans-serif';
    g.fillStyle = '#3cff7a';
    g.fillText(v ? String(hr) : '--', 370, 80);
    g.fillStyle = '#3cc8ff';
    g.fillText(v ? `${v.spo2}` : '--', 370, 190);
    g.font = '600 18px Inter, system-ui, sans-serif';
    g.fillStyle = '#9aa7b5';
    g.fillText('HR', 370, 36);
    g.fillText('SpO₂ %', 370, 146);
    g.fillStyle = '#ffd36b';
    g.font = '700 30px Inter, system-ui, sans-serif';
    g.fillText(v ? `NIBP ${v.bp}` : 'NIBP --/--', 14, 270);
    g.fillStyle = '#ff8fa3';
    g.fillText(v ? `${v.temp}°C` : '', 370, 270);
    tex.needsUpdate = true;
  });
  return (
    <group position={[ROOM.maxX - 0.08, 1.75, BED.z - 0.75]} rotation={[0, -Math.PI / 2, 0]}>
      <Box p={[0, 0, -0.04]} s={[0.56, 0.38, 0.08]} c="#d9dde2" r={0.4} cast />
      <mesh position={[0, 0.01, 0.002]}>
        <planeGeometry args={[0.48, 0.28]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function SinkUnit() {
  return (
    <group position={[1.6, 0, ROOM.minZ + 0.3]}>
      <Box p={[0, 0.43, 0]} s={[1.3, 0.86, 0.6]} c="#f1efe9" r={0.45} cast />
      <Box p={[0, 0.88, 0]} s={[1.34, 0.04, 0.62]} c="#cfd3d6" r={0.25} />
      <Box p={[0, 0.87, 0.02]} s={[0.5, 0.03, 0.36]} c="#e9edf0" m={0.6} r={0.2} />
      <Cyl p={[0, 1.0, -0.2]} r={0.015} h={0.24} c="#dfe3e6" metal={1} rough={0.15} />
      <Box p={[0, 1.11, -0.13]} s={[0.03, 0.03, 0.15]} c="#dfe3e6" m={1} r={0.15} />
      <mesh position={[0, 1.65, -0.285]}>
        <planeGeometry args={[0.7, 0.8]} />
        <meshStandardMaterial color="#cdd6dc" metalness={1} roughness={0.05} />
      </mesh>
      <Box p={[0.6, 1.35, -0.26]} s={[0.12, 0.22, 0.09]} c="#f6f6f6" r={0.35} />
      <Box p={[-0.6, 1.4, -0.24]} s={[0.3, 0.38, 0.12]} c="#f3f4f5" r={0.35} />
      {[-0.42, -0.14, 0.14, 0.42].map((x) => (
        <Box key={x} p={[x, 0.45, 0.302]} s={[0.25, 0.7, 0.01]} c="#e6e2d8" r={0.45} />
      ))}
    </group>
  );
}

/** Colour-coded biomedical waste bins (yellow, red, blue, black). */
export function WasteBins() {
  const cols = ['#e2b52b', '#c8302c', '#2b5fb4', '#26282b'];
  return (
    <group position={[3.0, 0, ROOM.minZ + 0.32]}>
      {cols.map((c, i) => (
        <group key={c} position={[i * 0.3 - 0.45, 0, 0]}>
          <Cyl p={[0, 0.25, 0]} r={0.12} h={0.5} c={c} rough={0.55} />
          <Cyl p={[0, 0.51, 0]} r={0.125} h={0.03} c={c} rough={0.45} />
        </group>
      ))}
    </group>
  );
}

export function GlassCabinet() {
  return (
    <group position={[-3.3, 0, ROOM.minZ + 0.26]}>
      <Box p={[0, 1.0, 0]} s={[1.0, 2.0, 0.45]} c="#eeebe4" r={0.5} cast />
      <mesh position={[0, 1.35, 0.228]}>
        <planeGeometry args={[0.9, 1.15]} />
        <meshStandardMaterial color="#cfe3ee" transparent opacity={0.25} roughness={0.05} />
      </mesh>
      {[0.95, 1.35, 1.75].map((y) => (
        <group key={y}>
          <Box p={[0, y, 0]} s={[0.9, 0.02, 0.4]} c="#dcd8cf" r={0.5} />
          {Array.from({ length: 6 }, (_, i) => (
            <Box key={i} p={[-0.36 + i * 0.14, y + 0.07, 0.02]} s={[0.08, 0.12, 0.08]} c={['#f4f4f4', '#d9e8f5', '#f5e3c9', '#e3f1e0'][i % 4]} r={0.5} />
          ))}
        </group>
      ))}
    </group>
  );
}

export function EyeChart() {
  const tex = useMemo(
    () =>
      canvasTex(256, 384, (g) => {
        g.fillStyle = '#fbfbf8';
        g.fillRect(0, 0, 256, 384);
        g.fillStyle = '#111';
        const rows = ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D', 'E D F C Z P', 'F E L O P Z D'];
        rows.forEach((r, i) => {
          const size = 64 - i * 8;
          g.font = `700 ${size}px Inter, Arial, sans-serif`;
          const w = g.measureText(r).width;
          g.fillText(r, 128 - w / 2, 70 + i * 46);
        });
      }),
    [],
  );
  return (
    <mesh position={[-2.2, 1.7, ROOM.minZ + 0.012]}>
      <planeGeometry args={[0.42, 0.63]} />
      <meshStandardMaterial map={tex} roughness={0.8} />
    </mesh>
  );
}

export function ClinicSign({ clinic, room, wing }: { clinic: string; room: string; wing: string }) {
  const hi = hindiLabel(clinic);
  const ready = useSignFontsReady();
  const tex = useMemo(
    () =>
      canvasTex(1024, 220, (g) => {
        g.fillStyle = '#15233c';
        g.fillRect(0, 0, 1024, 220);
        g.fillStyle = wing;
        g.fillRect(0, 0, 16, 220);
        g.fillStyle = '#ffffff';
        g.font = '800 64px Inter, system-ui, sans-serif';
        g.fillText(CLINIC_LABELS[clinic as ClinicId]?.toUpperCase() ?? clinic.toUpperCase(), 48, 92);
        g.font = '600 52px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
        g.fillStyle = '#cdd7e6';
        if (hi) g.fillText(hi, 48, 170);
        g.font = '700 40px Inter, system-ui, sans-serif';
        g.fillStyle = '#e8b18c';
        const t = `OPD ${room}`;
        g.fillText(t, 1000 - g.measureText(t).width, 92);
      }),
    [clinic, room, wing, hi, ready],
  );
  return (
    <mesh position={[-0.6, 2.35, ROOM.minZ + 0.012]}>
      <planeGeometry args={[2.6, 0.56]} />
      <meshStandardMaterial map={tex} roughness={0.4} />
    </mesh>
  );
}

export function Decor({ wingColor }: { wingColor: string }) {
  const plant = useGLTF(PLANT_URL).scene;
  const clock = useGLTF(CLOCK_URL).scene;
  const art = useMemo(() => makeArtTex(7), []);
  return (
    <>
      <Clone object={plant} position={[-3.55, 0, -0.5]} scale={1.25} />
      <Clone object={clock} position={[0.6, 2.45, -0.01]} rotation={[0, Math.PI, 0]} scale={1.2} />
      <group position={[ROOM.maxX - 0.02, 1.7, -1.6]} rotation={[0, -Math.PI / 2, 0]}>
        <Box p={[0, 0, 0]} s={[0.7, 0.86, 0.03]} c="#2a2d31" r={0.4} />
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.6, 0.76]} />
          <meshStandardMaterial map={art} roughness={0.7} />
        </mesh>
      </group>
      <Box p={[-3.5, 0.03, -1.6]} s={[0.36, 0.06, 0.36]} c="#e9ecef" r={0.3} cast />
      <Box p={[-3.5, 0.065, -1.6]} s={[0.12, 0.004, 0.06]} c="#1d2b3b" r={0.3} />
      <Box p={[DOOR.x - 0.95, 1.25, -0.04]} s={[0.12, 0.24, 0.09]} c="#f3f4f5" r={0.35} />
      <Box p={[DOOR.x - 0.95, 1.18, -0.09]} s={[0.04, 0.03, 0.02]} c={wingColor} r={0.35} />
      <group position={[BED.x - 0.55, 0, BED.z - 1.0]}>
        <Cyl p={[0, 1.0, 0]} r={0.012} h={2.0} c="#d6dade" metal={0.95} rough={0.2} />
        <Cyl p={[0, 0.03, 0]} r={0.22} h={0.02} c="#c8cdd2" metal={0.9} rough={0.3} />
        <Box p={[0.1, 1.86, 0]} s={[0.1, 0.18, 0.04]} c="#e8f2f6" r={0.15} />
      </group>
    </>
  );
}
