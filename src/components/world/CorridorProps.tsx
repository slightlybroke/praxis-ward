import { useMemo } from 'react';
import { Clone, Text, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  BASE_COLLIDERS,
  CEILING_H,
  CORRIDOR_HALF_W,
  DOORS,
  END_Z,
  LOBBY_HALF_W,
  WINGS,
  wingRange,
  wingStartZ,
  type WingId,
} from './corridorLayout';
import { FONT_BOLD, FONT_HEAVY, FONT_MED, PALETTE, makeArtTex } from './corridorMaterials';
import { Box } from './CorridorBox';
import type { Collider } from './ThirdPersonPlayer';

export const MODELS = {
  plant: '/assets/models/potted_plant_02/potted_plant_02_lod.glb',
  wheelchair: '/assets/models/wheelchair_01/wheelchair_01_lod.glb',
  extinguisher: '/assets/models/korean_fire_extinguisher_01/korean_fire_extinguisher_01_lod.glb',
  clock: '/assets/models/wall_clock/wall_clock_1k.gltf',
  chair: '/assets/models/plastic_monobloc_chair_01/plastic_monobloc_chair_01_1k.gltf',
};

function HangingSign({ z, lines }: { z: number; lines: Array<{ text: string; color: string }> }) {
  const h = 0.2 + lines.length * 0.16;
  const drop = 0.14;
  const y = CEILING_H - drop - h / 2;
  const face = (rot: number) => (
    <group rotation={[0, rot, 0]}>
      {lines.map((l, i) => (
        <group key={i} position={[0, h / 2 - 0.18 - i * 0.16, 0.031]}>
          <mesh position={[-1.18, 0, 0]}>
            <planeGeometry args={[0.055, 0.11]} />
            <meshBasicMaterial color={l.color} toneMapped={false} />
          </mesh>
          <Text font={FONT_BOLD} position={[-1.1, 0, 0]} fontSize={0.085} anchorX="left" anchorY="middle" color="#ffffff" letterSpacing={0.02}>
            {l.text}
          </Text>
        </group>
      ))}
    </group>
  );
  return (
    <group position={[0, y, z]}>
      {[-1.0, 1.0].map((x) => (
        <mesh key={x} position={[x, h / 2 + drop / 2, 0]}>
          <cylinderGeometry args={[0.008, 0.008, drop]} />
          <meshStandardMaterial color="#9aa1a8" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      <mesh castShadow>
        <boxGeometry args={[2.6, h, 0.05]} />
        <meshStandardMaterial color={PALETTE.navy} roughness={0.35} />
      </mesh>
      {face(0)}
      {face(Math.PI)}
    </group>
  );
}

function wingLines(): Array<{ text: string; color: string }> {
  return (Object.keys(WINGS) as WingId[]).map((w) => ({
    text: `${WINGS[w].label}  ${wingRange(w)}`,
    color: WINGS[w].color,
  }));
}

function Directory({ position, rotY }: { position: [number, number, number]; rotY: number }) {
  const cols = (Object.keys(WINGS) as WingId[]).map((w) => ({
    w,
    text: DOORS.filter((d) => d.dept.wing === w)
      .map((d) => `${d.room}  ${d.dept.label}${d.dept.clinic ? '' : '  · soon'}`)
      .join('\n'),
  }));
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Box p={[0, 1.2, 0]} s={[2.5, 2.4, 0.12]} color={PALETTE.navy} rough={0.35} cast />
      <Box p={[0, 0.03, 0]} s={[2.7, 0.06, 0.5]} color="#30363e" metal={0.6} rough={0.35} />
      <Text font={FONT_HEAVY} position={[-1.12, 2.22, 0.065]} fontSize={0.13} anchorX="left" anchorY="middle" color="#ffffff" letterSpacing={0.06}>
        FLOOR DIRECTORY · LEVEL 1
      </Text>
      <mesh position={[0, 2.08, 0.065]}>
        <planeGeometry args={[2.25, 0.008]} />
        <meshBasicMaterial color="#e8b18c" toneMapped={false} />
      </mesh>
      {cols.map((c, i) => (
        <group key={c.w} position={[-1.12 + i * 0.78, 1.96, 0.065]}>
          <mesh position={[0.035, 0, 0]}>
            <planeGeometry args={[0.07, 0.07]} />
            <meshBasicMaterial color={WINGS[c.w].color} toneMapped={false} />
          </mesh>
          <Text font={FONT_BOLD} position={[0.1, 0, 0]} fontSize={0.05} maxWidth={0.62} anchorX="left" anchorY="middle" color="#ffffff">
            {WINGS[c.w].label.toUpperCase()}
          </Text>
          <Text font={FONT_MED} position={[0, -0.1, 0]} fontSize={0.04} lineHeight={1.45} anchorX="left" anchorY="top" color="#cdd7e6">
            {c.text}
          </Text>
        </group>
      ))}
      <Text font={FONT_MED} position={[-1.12, 0.32, 0.065]} fontSize={0.05} anchorX="left" anchorY="middle" color="#e8b18c" letterSpacing={0.06}>
        YOU ARE HERE · MAIN LOBBY
      </Text>
    </group>
  );
}

function useShadowed(url: string, cast = true) {
  const g = useGLTF(url);
  useMemo(() => {
    g.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = cast;
        m.receiveShadow = true;
      }
    });
  }, [g.scene, cast]);
  return g.scene;
}

function Bench({ position, rotY = 0, seats = 3 }: { position: [number, number, number]; rotY?: number; seats?: number }) {
  const w = seats * 0.62;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {Array.from({ length: seats }, (_, i) => {
        const x = -w / 2 + 0.31 + i * 0.62;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 0.07, 0.5]} />
              <meshStandardMaterial color="#2f5f8f" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.78, -0.24]} rotation={[-0.12, 0, 0]} castShadow>
              <boxGeometry args={[0.56, 0.48, 0.06]} />
              <meshStandardMaterial color="#2f5f8f" roughness={0.6} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.39, 0]} castShadow>
        <boxGeometry args={[w, 0.04, 0.08]} />
        <meshStandardMaterial color="#aab2ba" metalness={0.9} roughness={0.3} />
      </mesh>
      {[-w / 2 + 0.08, w / 2 - 0.08].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <boxGeometry args={[0.05, 0.4, 0.05]} />
            <meshStandardMaterial color="#aab2ba" metalness={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.07, 0.04, 0.5]} />
            <meshStandardMaterial color="#aab2ba" metalness={0.9} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function IVStand({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <mesh position={[0.16, 0.05, 0]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.32, 0.02, 0.025]} />
            <meshStandardMaterial color="#c8cdd2" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0.31, 0.03, 0]}>
            <sphereGeometry args={[0.028, 10, 8]} />
            <meshStandardMaterial color="#2b2f35" roughness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.012, 0.014, 2.0, 10]} />
        <meshStandardMaterial color="#d6dade" metalness={0.95} roughness={0.2} />
      </mesh>
      <mesh position={[0, 2.03, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.36, 8]} />
        <meshStandardMaterial color="#d6dade" metalness={0.95} roughness={0.2} />
      </mesh>
      <mesh position={[0.14, 1.86, 0]} castShadow>
        <boxGeometry args={[0.12, 0.2, 0.04]} />
        <meshStandardMaterial color="#e8f2f6" transparent opacity={0.75} roughness={0.15} />
      </mesh>
      <mesh position={[0.14, 1.3, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.95, 4]} />
        <meshStandardMaterial color="#e8eef2" />
      </mesh>
    </group>
  );
}

function SupplyCart({ position, rotY = 0, color = '#3f7cc4' }: { position: [number, number, number]; rotY?: number; color?: string }) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.75, 0.85, 0.5]} />
        <meshStandardMaterial color="#e9ecef" roughness={0.4} />
      </mesh>
      {[0.3, 0.52, 0.74].map((y) => (
        <mesh key={y} position={[0, y, 0.252]}>
          <boxGeometry args={[0.68, 0.17, 0.01]} />
          <meshStandardMaterial color={color} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.8, 0.04, 0.55]} />
        <meshStandardMaterial color="#cfd4d9" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0.43, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.45, 8]} />
        <meshStandardMaterial color="#d6dade" metalness={0.95} roughness={0.2} />
      </mesh>
      {[[-0.3, -0.2], [0.3, -0.2], [-0.3, 0.2], [0.3, 0.2]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.05, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 12]} />
          <meshStandardMaterial color="#25282d" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function WallArt({ position, rotY, seed }: { position: [number, number, number]; rotY: number; seed: number }) {
  const tex = useMemo(() => makeArtTex(seed), [seed]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.66, 0.82, 0.03]} />
        <meshStandardMaterial color="#2a2d31" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.56, 0.72]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
    </group>
  );
}

function LobbyDesk({ position, rotY }: { position: [number, number, number]; rotY: number }) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Box p={[0, 0.55, 0]} s={[3.2, 1.1, 0.7]} color="#f2efe9" rough={0.35} cast />
      <Box p={[0, 1.13, 0.08]} s={[3.3, 0.05, 0.9]} color="#b48a5e" rough={0.4} cast />
      <Box p={[0, 0.45, 0.352]} s={[3.0, 0.5, 0.01]} color="#3f7cc4" rough={0.4} />
      <Box p={[0, 0.78, -0.2]} s={[3.1, 0.04, 0.4]} color="#d9d4ca" rough={0.5} />
      {[-0.8, 0.6].map((x) => (
        <group key={x} position={[x, 1.16, -0.15]}>
          <Box p={[0, 0.22, 0]} s={[0.5, 0.32, 0.03]} color="#15181c" rough={0.3} cast />
          <Box p={[0, 0.06, 0.05]} s={[0.05, 0.12, 0.05]} color="#2a2d31" rough={0.4} />
        </group>
      ))}
    </group>
  );
}

function Planter({ position, scale = 1.3 }: { position: [number, number, number]; scale?: number }) {
  const plant = useShadowed(MODELS.plant, false);
  return <Clone object={plant} position={position} scale={scale} />;
}

export function CorridorProps() {
  const wheelchair = useShadowed(MODELS.wheelchair);
  const ext = useShadowed(MODELS.extinguisher);
  const clock = useShadowed(MODELS.clock);
  const chair = useShadowed(MODELS.chair);

  return (
    <>
      <LobbyDesk position={[-4.6, 0, 4.6]} rotY={Math.PI / 2} />
      <Text font={FONT_HEAVY} position={[-LOBBY_HALF_W + 0.02, 3.1, 4.6]} rotation={[0, Math.PI / 2, 0]} fontSize={0.42} anchorX="center" anchorY="middle" color="#15233c" letterSpacing={0.04}>
        PRAXIS WARD
      </Text>
      <Text font={FONT_MED} position={[-LOBBY_HALF_W + 0.02, 2.62, 4.6]} rotation={[0, Math.PI / 2, 0]} fontSize={0.16} anchorX="center" anchorY="middle" color="#3f7cc4" letterSpacing={0.18}>
        OUTPATIENT CLINICS
      </Text>
      <Directory position={[3.1, 0, 1.6]} rotY={-0.5} />
      <Bench position={[5.0, 0, 5.0]} rotY={-Math.PI / 2} seats={4} />
      <Bench position={[5.0, 0, 8.2]} rotY={-Math.PI / 2} seats={4} />
      <Bench position={[3.0, 0, 6.6]} rotY={Math.PI / 2} seats={4} />
      <Planter position={[6.3, 0, 0.7]} />
      <Planter position={[-6.3, 0, 0.7]} />
      <Planter position={[6.3, 0, 10.2]} />
      <Planter position={[-6.3, 0, 10.2]} />
      <Clone object={wheelchair} position={[-5.8, 0, 8.6]} rotation={[0, 2.2, 0]} />
      <Clone object={wheelchair} position={[-5.1, 0, 9.3]} rotation={[0, 2.5, 0]} />
      <Clone object={clock} position={[0, 3.55, 0.01]} scale={1.4} />
      {[0, 1, 2].map((i) => (
        <Clone key={i} object={chair} position={[-3.1, 0, 6.8 + i * 0.7]} rotation={[0, -Math.PI / 2, 0]} />
      ))}

      <HangingSign z={-0.9} lines={wingLines()} />
      <HangingSign z={wingStartZ('surgical') + 0.4} lines={[{ text: `${WINGS.surgical.label}  ${wingRange('surgical')}`, color: WINGS.surgical.color }]} />

      <Bench position={[-CORRIDOR_HALF_W + 0.32, 0, -5.0]} rotY={Math.PI / 2} />
      <Bench position={[CORRIDOR_HALF_W - 0.32, 0, -12.2]} rotY={-Math.PI / 2} />
      <Bench position={[-CORRIDOR_HALF_W + 0.32, 0, -19.4]} rotY={Math.PI / 2} />
      <Planter position={[CORRIDOR_HALF_W - 0.35, 0, -5.0]} scale={1.15} />
      <Planter position={[-CORRIDOR_HALF_W + 0.4, 0, END_Z + 0.5]} scale={1.3} />
      <Planter position={[CORRIDOR_HALF_W - 0.4, 0, END_Z + 0.5]} scale={1.3} />
      <IVStand position={[-CORRIDOR_HALF_W + 0.3, 0, -12.3]} />
      <SupplyCart position={[CORRIDOR_HALF_W - 0.35, 0, -19.3]} rotY={-Math.PI / 2} />
      {[-8.6, -15.8].map((z, i) => (
        <group key={z} position={[i % 2 ? CORRIDOR_HALF_W - 0.08 : -CORRIDOR_HALF_W + 0.08, 0, z]} rotation={[0, i % 2 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <Clone object={ext} position={[0, 0.0, 0.08]} />
          <mesh position={[0, 1.75, 0]}>
            <boxGeometry args={[0.3, 0.2, 0.02]} />
            <meshStandardMaterial color="#c8302c" roughness={0.5} />
          </mesh>
        </group>
      ))}
      <WallArt position={[-CORRIDOR_HALF_W + 0.02, 1.7, -15.8]} rotY={Math.PI / 2} seed={1} />
      <WallArt position={[CORRIDOR_HALF_W - 0.02, 1.7, -17.6]} rotY={-Math.PI / 2} seed={2} />
      <WallArt position={[-LOBBY_HALF_W + 0.02, 1.9, 8.6]} rotY={Math.PI / 2} seed={5} />
      <Clone object={clock} position={[0, 2.62, END_Z + 0.02]} />
    </>
  );
}

/** Obstacles from props (keeps the doctor out of benches, desk, and carts). */
export const PROP_COLLIDERS: Collider[] = [
  { x: -4.6, z: 4.6, w: 0.9, d: 3.4, h: 1.2 },
  { x: 3.15, z: 1.6, w: 2.2, d: 1.2, h: 2.4 },
  { x: 5.0, z: 5.0, w: 0.6, d: 2.6, h: 1.0 },
  { x: 5.0, z: 8.2, w: 0.6, d: 2.6, h: 1.0 },
  { x: 3.0, z: 6.6, w: 0.6, d: 2.6, h: 1.0 },
  { x: -CORRIDOR_HALF_W + 0.32, z: -5.0, w: 0.55, d: 1.9, h: 1.0 },
  { x: CORRIDOR_HALF_W - 0.32, z: -12.2, w: 0.55, d: 1.9, h: 1.0 },
  { x: -CORRIDOR_HALF_W + 0.32, z: -19.4, w: 0.55, d: 1.9, h: 1.0 },
  { x: CORRIDOR_HALF_W - 0.35, z: -19.3, w: 0.55, d: 0.8, h: 1.0 },
  { x: -5.4, z: 8.9, w: 1.6, d: 1.6, h: 1.0 },
  { x: -3.1, z: 6.8, w: 0.6, d: 2.2, h: 0.9 },
];

export const CORRIDOR_COLLIDERS: Collider[] = [...BASE_COLLIDERS, ...PROP_COLLIDERS];
