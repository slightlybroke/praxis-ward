import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, Text, createInstances, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  CEILING_H,
  CORRIDOR_HALF_W,
  DEPARTMENTS,
  DOORS,
  DOOR_SPACING,
  END_Z,
  LOBBY_CEILING_H,
  LOBBY_FRONT_Z,
  LOBBY_HALF_W,
  WINGS,
  wingStartZ,
  type DoorSpec,
  type WingId,
} from './corridorLayout';
import {
  FONT_BOLD,
  FONT_HEAVY,
  FONT_MED,
  PALETTE as M,
  canvasTex,
  makeArtTex,
  makeCeilingTex,
  makeFloorTex,
  makeOutdoorTex,
} from './corridorMaterials';
import { Box } from './CorridorBox';
import { CORRIDOR_COLLIDERS, CorridorProps, MODELS, PROP_COLLIDERS } from './CorridorProps';
import { CorridorNpcs } from './CorridorNpcs';
import { hindiLabel, useSignFontsReady } from './hindi';
import type { PlayerRuntime } from './ThirdPersonPlayer';

export { CORRIDOR_COLLIDERS, FONT_BOLD, FONT_HEAVY, FONT_MED, PROP_COLLIDERS, canvasTex, makeArtTex, makeCeilingTex, makeFloorTex, makeOutdoorTex };

/** Bilingual header above a door (English + Hindi), drawn on a canvas so
 *  Devanagari is shaped by the browser. */
function DoorHeader({ door }: { door: DoorSpec }) {
  const ready = useSignFontsReady();
  const tex = useMemo(() => {
    void ready;
    const hi = hindiLabel(door.dept.id);
    return canvasTex(768, 134, (g) => {
      g.fillStyle = '#15233c';
      g.fillRect(0, 0, 768, 134);
      g.fillStyle = WINGS[door.dept.wing].color;
      g.fillRect(0, 0, 768, 8);
      g.textAlign = 'center';
      g.fillStyle = '#ffffff';
      const en = door.dept.label.toUpperCase();
      g.font = '800 ' + (en.length > 24 ? 34 : 46) + 'px Inter, system-ui, sans-serif';
      g.fillText(en, 384, hi ? 62 : 82, 740);
      if (hi) {
        g.font = '600 36px "Noto Sans Devanagari", "Nirmala UI", sans-serif';
        g.fillStyle = '#cdd7e6';
        g.fillText(hi, 384, 114, 740);
      }
    });
  }, [door, ready]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={[0, 2.5, 0.036]}>
      <planeGeometry args={[1.93, 0.33]} />
      <meshStandardMaterial map={tex} roughness={0.45} />
    </mesh>
  );
}

const [RecessI, Recess] = createInstances();
const [JambI, Jamb] = createInstances();
const [HeadI, Head] = createInstances();
const [LeafI, Leaf] = createInstances();
const [KickI, Kick] = createInstances();
const [LeverI, Lever] = createInstances();
const [GlassLitI, GlassLit] = createInstances();
const [GlassDarkI, GlassDark] = createInstances();
const [HeaderI, Header] = createInstances();
const [PlateI, Plate] = createInstances();
const [LedI, Led] = createInstances();
const [DispenserI, Dispenser] = createInstances();
const [RailI, Rail] = createInstances();
const [BracketI, Bracket] = createInstances();
const [PanelI, Panel] = createInstances();
const [WainI, Wain] = createInstances();
const [StripeI, Stripe] = createInstances();

export interface DoorFx {
  open: number;
  openTarget: number;
  shake: number;
}

function Door({
  door,
  fx,
  onClick,
}: {
  door: DoorSpec;
  fx: DoorFx;
  onClick: (d: DoorSpec) => void;
}) {
  const pivot = useRef<THREE.Group>(null);
  const textGroup = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const built = !!door.dept.clinic;
  const wp = useMemo(() => new THREE.Vector3(door.x, 1.5, door.z), [door]);

  useFrame((_, dt) => {
    fx.open += (fx.openTarget - fx.open) * Math.min(1, dt * 5);
    let r = fx.open * 1.35;
    if (fx.shake > 0) {
      fx.shake = Math.max(0, fx.shake - dt);
      r += Math.sin(fx.shake * 70) * 0.02 * Math.min(1, fx.shake * 2.5);
    }
    if (pivot.current) pivot.current.rotation.y = r;
    if (textGroup.current) textGroup.current.visible = camera.position.distanceToSquared(wp) < 26 * 26;
  });

  return (
    <group position={[door.x, 0, door.z]} rotation={[0, door.rotY, 0]}>
      <Recess position={[0, 1.07, 0.012]} color={built ? '#3b3229' : '#15181d'} />
      <Jamb position={[-0.62, 1.1, 0.05]} />
      <Jamb position={[0.62, 1.1, 0.05]} />
      <Head position={[0, 2.215, 0.05]} />
      <group ref={pivot} position={[-0.55, 0, 0.055]}>
        <Leaf position={[0.55, 1.055, 0]} />
        <Kick position={[0.55, 0.14, 0.002]} />
        <Lever position={[0.98, 1.02, 0.045]} />
        <Lever position={[0.98, 1.02, -0.045]} />
        {built ? <GlassLit position={[0.78, 1.45, 0]} /> : <GlassDark position={[0.78, 1.45, 0]} />}
      </group>
      <Header position={[0, 2.5, 0.02]} color="#15233c" />
      <Plate position={[0.98, 1.55, 0.012]} />
      <Led position={[1.13, 1.64, 0.024]} color={built ? '#5dff7a' : '#ffb02e'} />
      <Dispenser position={[-0.95, 1.25, 0.05]} />
      <group ref={textGroup}>
        <DoorHeader door={door} />
        <Text font={FONT_HEAVY} position={[0.85, 1.6, 0.024]} fontSize={0.1} anchorX="left" anchorY="middle" color="#ffffff">
          {door.room}
        </Text>
        <Text
          font={FONT_MED}
          position={[0.79, 1.47, 0.024]}
          fontSize={0.038}
          anchorX="left"
          anchorY="middle"
          color={built ? '#9fe3b0' : '#ffc46b'}
          letterSpacing={0.08}
        >
          {built ? 'CLINIC OPEN' : 'COMING SOON'}
        </Text>
      </group>
      <mesh
        position={[0, 1.1, 0.2]}
        onClick={(e) => {
          e.stopPropagation();
          onClick(door);
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <boxGeometry args={[1.3, 2.2, 0.3]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

function DoorInstances({ children }: { children: React.ReactNode }) {
  return (
    <RecessI frustumCulled={false} limit={40} receiveShadow>
      <boxGeometry args={[1.18, 2.14, 0.02]} />
      <meshStandardMaterial roughness={0.9} />
      <JambI frustumCulled={false} limit={80} castShadow receiveShadow>
        <boxGeometry args={[0.08, 2.2, 0.1]} />
        <meshStandardMaterial color={M.frame} metalness={0.5} roughness={0.35} />
        <HeadI frustumCulled={false} limit={40} castShadow>
          <boxGeometry args={[1.32, 0.07, 0.1]} />
          <meshStandardMaterial color={M.frame} metalness={0.5} roughness={0.35} />
          <LeafI frustumCulled={false} limit={40} castShadow receiveShadow>
            <boxGeometry args={[1.1, 2.11, 0.05]} />
            <meshStandardMaterial color={M.leaf} roughness={0.5} metalness={0} />
            <KickI frustumCulled={false} limit={40}>
              <boxGeometry args={[1.06, 0.26, 0.056]} />
              <meshStandardMaterial color={M.steel} metalness={0.85} roughness={0.32} />
              <LeverI frustumCulled={false} limit={80}>
                <boxGeometry args={[0.16, 0.028, 0.035]} />
                <meshStandardMaterial color="#e3e7ea" metalness={1} roughness={0.18} />
                <GlassLitI frustumCulled={false} limit={40}>
                  <boxGeometry args={[0.2, 0.75, 0.056]} />
                  <meshStandardMaterial color="#fff1d6" emissive="#ffd9a0" emissiveIntensity={0.9} roughness={0.1} />
                  <GlassDarkI frustumCulled={false} limit={40}>
                    <boxGeometry args={[0.2, 0.75, 0.056]} />
                    <meshStandardMaterial color="#1c2733" roughness={0.08} metalness={0.2} />
                    <HeaderI frustumCulled={false} limit={40}>
                      <boxGeometry args={[1.95, 0.34, 0.03]} />
                      <meshStandardMaterial roughness={0.45} />
                      <PlateI frustumCulled={false} limit={40}>
                        <boxGeometry args={[0.44, 0.3, 0.02]} />
                        <meshStandardMaterial color={M.navy} roughness={0.4} />
                        <LedI frustumCulled={false} limit={40}>
                          <boxGeometry args={[0.035, 0.035, 0.01]} />
                          <meshBasicMaterial toneMapped={false} />
                          <DispenserI frustumCulled={false} limit={40} castShadow>
                            <boxGeometry args={[0.12, 0.24, 0.09]} />
                            <meshStandardMaterial color="#f3f4f5" roughness={0.35} />
                            {children}
                          </DispenserI>
                        </LedI>
                      </PlateI>
                    </HeaderI>
                  </GlassDarkI>
                </GlassLitI>
              </LeverI>
            </KickI>
          </LeafI>
        </HeadI>
      </JambI>
    </RecessI>
  );
}

function wallRuns(): Array<{ z0: number; z1: number }> {
  const zs = Array.from(new Set(DOORS.map((d) => d.z))).sort((a, b) => b - a);
  const runs: Array<{ z0: number; z1: number }> = [];
  let start = -0.15;
  for (const z of zs) {
    runs.push({ z0: start, z1: z + 0.7 });
    start = z - 0.7;
  }
  runs.push({ z0: start, z1: END_Z + 0.1 });
  return runs;
}

function wingAt(z: number): WingId {
  return z > wingStartZ('surgical') ? 'medicine' : 'surgical';
}

function pale(hex: string, k: number) {
  return '#' + new THREE.Color(hex).lerp(new THREE.Color('#f4f2ec'), k).getHexString();
}

function WallDressing() {
  const runs = useMemo(wallRuns, []);
  const items = useMemo(() => {
    const rails: JSX.Element[] = [];
    const brackets: JSX.Element[] = [];
    const wains: JSX.Element[] = [];
    const stripes: JSX.Element[] = [];
    let k = 0;
    for (const side of [-1, 1]) {
      const wx = side * CORRIDOR_HALF_W;
      for (const r of runs) {
        const len = r.z0 - r.z1;
        if (len < 0.2) continue;
        const zc = (r.z0 + r.z1) / 2;
        const color = WINGS[wingAt(zc)].color;
        rails.push(<Rail key={`r${k}`} position={[wx - side * 0.075, 0.92, zc]} scale={[1, 1, len]} />);
        wains.push(<Wain key={`w${k}`} position={[wx - side * 0.011, 0.5, zc]} scale={[1, 1, len]} color={pale(color, 0.72)} />);
        stripes.push(<Stripe key={`s${k}`} position={[wx - side * 0.012, 1.36, zc]} scale={[1, 1, len]} color={color} />);
        const nb = Math.max(2, Math.round(len / 1.2) + 1);
        for (let i = 0; i < nb; i++) {
          const z = r.z0 - 0.15 - (i * (len - 0.3)) / (nb - 1);
          brackets.push(<Bracket key={`b${k}-${i}`} position={[wx - side * 0.04, 0.88, z]} />);
        }
        k++;
      }
    }
    return { rails, brackets, wains, stripes };
  }, [runs]);

  return (
    <>
      <RailI frustumCulled={false} limit={80} castShadow>
        <boxGeometry args={[0.05, 0.07, 1]} />
        <meshStandardMaterial color={M.railWood} roughness={0.42} />
        {items.rails}
      </RailI>
      <BracketI frustumCulled={false} limit={200}>
        <boxGeometry args={[0.07, 0.05, 0.03]} />
        <meshStandardMaterial color="#d7dbe0" metalness={0.9} roughness={0.25} />
        {items.brackets}
      </BracketI>
      <WainI frustumCulled={false} limit={80} receiveShadow>
        <boxGeometry args={[0.022, 1.0, 1]} />
        <meshStandardMaterial roughness={0.55} />
        {items.wains}
      </WainI>
      <StripeI frustumCulled={false} limit={80}>
        <boxGeometry args={[0.024, 0.07, 1]} />
        <meshStandardMaterial roughness={0.5} />
        {items.stripes}
      </StripeI>
    </>
  );
}

const FLOOR_MIN_Z = END_Z - 0.2;
const FLOOR_MAX_Z = LOBBY_FRONT_Z + 0.2;

function Floor({ reflections }: { reflections: boolean }) {
  const w = LOBBY_HALF_W * 2 + 0.4;
  const d = FLOOR_MAX_Z - FLOOR_MIN_Z;
  const map = useMemo(() => {
    const t = makeFloorTex();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(w / 2.4, d / 2.4);
    return t;
  }, [w, d]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (FLOOR_MIN_Z + FLOOR_MAX_Z) / 2]} receiveShadow>
      <planeGeometry args={[w, d]} />
      {reflections ? (
        <MeshReflectorMaterial
          map={map}
          roughness={0.32}
          color="#ffffff"
          blur={[500, 180]}
          resolution={256}
          mixBlur={1}
          mixStrength={0.9}
          mixContrast={1}
          mirror={0.5}
          depthScale={0}
          metalness={0}
        />
      ) : (
        <meshStandardMaterial map={map} roughness={0.32} color="#ffffff" />
      )}
    </mesh>
  );
}

const WIN = { halfW: 1.65, y0: 0.45, y1: 2.75 };

function Shell() {
  const ceilTex = useMemo(() => {
    const t = makeCeilingTex();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, []);
  const corrCeil = useMemo(() => {
    const t = ceilTex.clone();
    t.repeat.set((CORRIDOR_HALF_W * 2) / 0.6, -END_Z / 0.6);
    t.needsUpdate = true;
    return t;
  }, [ceilTex]);
  const lobbyCeil = useMemo(() => {
    const t = ceilTex.clone();
    t.repeat.set((LOBBY_HALF_W * 2) / 0.6, LOBBY_FRONT_Z / 0.6);
    t.needsUpdate = true;
    return t;
  }, [ceilTex]);
  const outdoor = useMemo(makeOutdoorTex, []);
  const L = -END_Z;

  return (
    <>
      <Box p={[-CORRIDOR_HALF_W - 0.1, CEILING_H / 2, END_Z / 2]} s={[0.2, CEILING_H, L]} color={M.wall} />
      <Box p={[CORRIDOR_HALF_W + 0.1, CEILING_H / 2, END_Z / 2]} s={[0.2, CEILING_H, L]} color={M.wall} />
      <Box p={[-CORRIDOR_HALF_W + 0.008, 0.06, END_Z / 2]} s={[0.016, 0.12, L]} color={M.skirting} rough={0.5} />
      <Box p={[CORRIDOR_HALF_W - 0.008, 0.06, END_Z / 2]} s={[0.016, 0.12, L]} color={M.skirting} rough={0.5} />
      <mesh position={[0, CEILING_H, END_Z / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[CORRIDOR_HALF_W * 2, L]} />
        <meshStandardMaterial map={corrCeil} roughness={0.95} />
      </mesh>

      <group position={[0, 0, END_Z]}>
        <Box p={[-(CORRIDOR_HALF_W + WIN.halfW) / 2, CEILING_H / 2, -0.1]} s={[CORRIDOR_HALF_W - WIN.halfW, CEILING_H, 0.2]} color={M.wall} />
        <Box p={[(CORRIDOR_HALF_W + WIN.halfW) / 2, CEILING_H / 2, -0.1]} s={[CORRIDOR_HALF_W - WIN.halfW, CEILING_H, 0.2]} color={M.wall} />
        <Box p={[0, WIN.y0 / 2, -0.1]} s={[WIN.halfW * 2, WIN.y0, 0.2]} color={M.wall} />
        <Box p={[0, (WIN.y1 + CEILING_H) / 2, -0.1]} s={[WIN.halfW * 2, CEILING_H - WIN.y1, 0.2]} color={M.wall} />
        <Box p={[0, WIN.y0 + 0.02, 0.04]} s={[WIN.halfW * 2 + 0.1, 0.04, 0.22]} color="#f0f0ee" rough={0.4} />
        {[-WIN.halfW, -WIN.halfW / 3, WIN.halfW / 3, WIN.halfW].map((x, i) => (
          <Box key={i} p={[x, (WIN.y0 + WIN.y1) / 2, -0.05]} s={[0.06, WIN.y1 - WIN.y0, 0.08]} color="#9aa3ab" metal={0.7} rough={0.3} />
        ))}
        <Box p={[0, 1.65, -0.05]} s={[WIN.halfW * 2, 0.05, 0.08]} color="#9aa3ab" metal={0.7} rough={0.3} />
        <mesh position={[0, (WIN.y0 + WIN.y1) / 2, -0.08]}>
          <planeGeometry args={[WIN.halfW * 2, WIN.y1 - WIN.y0]} />
          <meshStandardMaterial color="#d9ecf5" transparent opacity={0.12} roughness={0.02} metalness={0.1} depthWrite={false} />
        </mesh>
        <mesh position={[0, 1.4, -6]}>
          <planeGeometry args={[26, 13]} />
          <meshBasicMaterial map={outdoor} toneMapped={false} color="#ffffff" />
        </mesh>
      </group>

      <Box p={[-(LOBBY_HALF_W + CORRIDOR_HALF_W) / 2, LOBBY_CEILING_H / 2, -0.1]} s={[LOBBY_HALF_W - CORRIDOR_HALF_W, LOBBY_CEILING_H, 0.2]} color={M.wallLobby} />
      <Box p={[(LOBBY_HALF_W + CORRIDOR_HALF_W) / 2, LOBBY_CEILING_H / 2, -0.1]} s={[LOBBY_HALF_W - CORRIDOR_HALF_W, LOBBY_CEILING_H, 0.2]} color={M.wallLobby} />
      <Box p={[0, (CEILING_H + LOBBY_CEILING_H) / 2, -0.1]} s={[CORRIDOR_HALF_W * 2 + 0.4, LOBBY_CEILING_H - CEILING_H, 0.2]} color={M.wallLobby} />
      <Box p={[-LOBBY_HALF_W - 0.1, LOBBY_CEILING_H / 2, LOBBY_FRONT_Z / 2]} s={[0.2, LOBBY_CEILING_H, LOBBY_FRONT_Z]} color={M.wallLobby} />
      <Box p={[LOBBY_HALF_W + 0.1, LOBBY_CEILING_H / 2, LOBBY_FRONT_Z / 2]} s={[0.2, LOBBY_CEILING_H, LOBBY_FRONT_Z]} color={M.wallLobby} />
      <Box p={[-LOBBY_HALF_W + 0.015, 0.6, LOBBY_FRONT_Z / 2]} s={[0.03, 1.2, LOBBY_FRONT_Z]} color="#b48a5e" rough={0.5} />
      <Box p={[LOBBY_HALF_W - 0.015, 0.6, LOBBY_FRONT_Z / 2]} s={[0.03, 1.2, LOBBY_FRONT_Z]} color="#b48a5e" rough={0.5} />
      <group position={[0, 0, LOBBY_FRONT_Z]}>
        <Box p={[0, LOBBY_CEILING_H - 0.3, 0.1]} s={[LOBBY_HALF_W * 2, 0.6, 0.2]} color={M.wallLobby} />
        {Array.from({ length: 8 }, (_, i) => -LOBBY_HALF_W + (i * LOBBY_HALF_W * 2) / 7).map((x, i) => (
          <Box key={i} p={[x, (LOBBY_CEILING_H - 0.6) / 2, 0.05]} s={[0.08, LOBBY_CEILING_H - 0.6, 0.12]} color="#8e979f" metal={0.7} rough={0.3} />
        ))}
        <Box p={[0, 2.4, 0.05]} s={[LOBBY_HALF_W * 2, 0.06, 0.1]} color="#8e979f" metal={0.7} rough={0.3} />
        <mesh position={[0, (LOBBY_CEILING_H - 0.6) / 2, 0.06]}>
          <planeGeometry args={[LOBBY_HALF_W * 2, LOBBY_CEILING_H - 0.6]} />
          <meshStandardMaterial color="#d9ecf5" transparent opacity={0.1} roughness={0.02} depthWrite={false} />
        </mesh>
        <mesh position={[0, 3, 9]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[60, 22]} />
          <meshBasicMaterial map={outdoor} toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, LOBBY_CEILING_H, LOBBY_FRONT_Z / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[LOBBY_HALF_W * 2, LOBBY_FRONT_Z]} />
        <meshStandardMaterial map={lobbyCeil} roughness={0.95} />
      </mesh>
    </>
  );
}

const PANEL_POS: Array<[number, number, number]> = (() => {
  const out: Array<[number, number, number]> = [];
  for (let z = -1.4; z > END_Z + 0.8; z -= DOOR_SPACING / 2) out.push([0, CEILING_H - 0.012, z]);
  for (const x of [-4.2, 0, 4.2]) for (const z of [2.2, 5.6, 9]) out.push([x, LOBBY_CEILING_H - 0.012, z]);
  return out;
})();

function CeilingPanels() {
  return (
    <PanelI frustumCulled={false} limit={PANEL_POS.length}>
      <boxGeometry args={[1.2, 0.025, 0.6]} />
      <meshStandardMaterial color="#ffffff" emissive="#fff6ea" emissiveIntensity={2.6} toneMapped={false} />
      {PANEL_POS.map((p, i) => (
        <Panel key={i} position={p} />
      ))}
    </PanelI>
  );
}

function LightPool({ runtime, count = 4 }: { runtime: PlayerRuntime; count?: number }) {
  const refs = useRef<Array<THREE.PointLight | null>>([]);
  const anchors = useMemo(() => PANEL_POS.map((p) => new THREE.Vector3(p[0], p[1] - 0.25, p[2])), []);
  useFrame(() => {
    const pos = runtime.pos;
    const sorted = anchors
      .map((a, i) => ({ i, d: (a.x - pos.x) ** 2 + (a.z - pos.z) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(0, count);
    sorted.forEach((s, k) => {
      const l = refs.current[k];
      if (l) l.position.copy(anchors[s.i]);
    });
  });
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <pointLight key={i} ref={(l) => (refs.current[i] = l)} intensity={7} distance={9} decay={1.6} color="#fff3e2" />
      ))}
    </>
  );
}

function FollowSun({ runtime }: { runtime: PlayerRuntime }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();
  useEffect(() => {
    if (light.current) scene.add(light.current.target);
  }, [scene]);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    const p = runtime.pos;
    l.position.set(p.x + 1.5, 6, p.z + 2.5);
    l.target.position.set(p.x, 0, p.z);
    l.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={light}
      intensity={0.9}
      color="#fff4e6"
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={7}
      shadow-camera-bottom={-7}
      shadow-camera-near={0.5}
      shadow-camera-far={16}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
    />
  );
}

export function CorridorWorld({
  runtime,
  doorFx,
  onDoorClick,
  reflections = true,
}: {
  runtime: PlayerRuntime;
  doorFx: DoorFx[];
  onDoorClick: (d: DoorSpec) => void;
  reflections?: boolean;
}) {
  return (
    <>
      <hemisphereLight args={['#f4f6ff', '#b8ab96', 0.35]} />
      <FollowSun runtime={runtime} />
      <LightPool runtime={runtime} />
      <pointLight position={[0, 2.2, END_Z + 1.2]} intensity={14} distance={16} decay={1.5} color="#eaf3ff" />
      <pointLight position={[0, 3.2, LOBBY_FRONT_Z - 1]} intensity={12} distance={12} decay={1.5} color="#eef5ff" />

      <Floor reflections={reflections} />
      <Shell />
      <WallDressing />
      <CeilingPanels />
      <DoorInstances>
        {DOORS.map((d, i) => (
          <Door key={d.dept.id} door={d} fx={doorFx[i]} onClick={onDoorClick} />
        ))}
      </DoorInstances>
      <CorridorProps />
      <CorridorNpcs runtime={runtime} />
    </>
  );
}

export const DEPARTMENT_COUNT = DEPARTMENTS.length;

Object.values(MODELS).forEach((u) => useGLTF.preload(u));
