import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CORRIDOR_HALF_W, END_Z } from './corridorLayout';
import { HumanCharacter, makeControl } from './HumanCharacter';
import { NURSE_LOOK, WARD_ATTENDANT_LOOK, patientLook, type Look } from './rigs';
import type { PlayerRuntime } from './ThirdPersonPlayer';

function PatrolNpc({
  look,
  a,
  b,
  speed = 1.25,
  runtime,
}: {
  look: Look;
  a: [number, number];
  b: [number, number];
  speed?: number;
  runtime: PlayerRuntime;
}) {
  const g = useRef<THREE.Group>(null);
  const control = useMemo(() => makeControl({ action: 'walk', speed }), [speed]);
  const st = useRef({ t: 0, dir: 1, pause: 0, yaw: 0 });
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const s = st.current;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const gp = g.current?.position;
    const near = gp ? Math.hypot(gp.x - runtime.pos.x, gp.z - runtime.pos.z) < 1.1 : false;
    if (s.pause > 0 || near) {
      s.pause = Math.max(0, s.pause - dt);
      control.action = 'idle';
      control.speed = 0;
    } else {
      control.action = 'walk';
      control.speed = speed;
      s.t += (s.dir * speed * dt) / len;
      if (s.t >= 1 || s.t <= 0) {
        s.t = THREE.MathUtils.clamp(s.t, 0, 1);
        s.dir *= -1;
        s.pause = 1.5;
      }
    }
    const x = a[0] + (b[0] - a[0]) * s.t;
    const z = a[1] + (b[1] - a[1]) * s.t;
    const wantYaw = Math.atan2((b[0] - a[0]) * s.dir, (b[1] - a[1]) * s.dir);
    s.yaw += Math.atan2(Math.sin(wantYaw - s.yaw), Math.cos(wantYaw - s.yaw)) * Math.min(1, dt * 4);
    if (g.current) {
      g.current.position.set(x, 0, z);
      g.current.rotation.y = s.yaw;
    }
    control.lookAt = near ? new THREE.Vector3(runtime.pos.x, 1.6, runtime.pos.z) : null;
  });
  return (
    <group ref={g}>
      <HumanCharacter look={look} control={control} />
    </group>
  );
}

function StaticNpc({
  look,
  position,
  rotY,
  sit,
  runtime,
  seatHeight,
}: {
  look: Look;
  position: [number, number, number];
  rotY: number;
  sit?: boolean;
  runtime: PlayerRuntime;
  seatHeight?: number;
}) {
  const control = useMemo(() => makeControl({ action: sit ? 'sit' : 'idle', seatHeight }), [sit, seatHeight]);
  const head = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const d = Math.hypot(position[0] - runtime.pos.x, position[2] - runtime.pos.z);
    if (d < 5) {
      head.set(runtime.pos.x, 1.6, runtime.pos.z);
      control.lookAt = head;
    } else {
      control.lookAt = null;
    }
  });
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <HumanCharacter look={look} control={control} />
    </group>
  );
}

export function CorridorNpcs({ runtime }: { runtime: PlayerRuntime }) {
  const elder = useMemo(() => patientLook(70, 'M', 'lobby-elder-2'), []);
  const mother = useMemo(() => patientLook(38, 'F', 'lobby-family-1'), []);
  const visitor = useMemo(() => patientLook(29, 'F', 'corridor-visitor-3'), []);
  const kid = useMemo(() => patientLook(8, 'M', 'lobby-family-kid'), []);
  const grandma = useMemo(() => patientLook(66, 'F', 'lobby-grandma-1'), []);
  return (
    <>
      <StaticNpc look={NURSE_LOOK} position={[-5.25, 0, 4.4]} rotY={Math.PI / 2} runtime={runtime} />
      <StaticNpc look={elder} position={[5.06, 0, 4.1]} rotY={-Math.PI / 2} sit seatHeight={0.48} runtime={runtime} />
      <StaticNpc look={mother} position={[5.06, 0, 5.3]} rotY={-Math.PI / 2} sit seatHeight={0.48} runtime={runtime} />
      <StaticNpc look={kid} position={[5.06, 0, 5.93]} rotY={-Math.PI / 2} sit seatHeight={0.48} runtime={runtime} />
      <StaticNpc look={grandma} position={[2.94, 0, 6.29]} rotY={Math.PI / 2} sit seatHeight={0.48} runtime={runtime} />
      <StaticNpc look={visitor} position={[-CORRIDOR_HALF_W + 0.36, 0, -19.1]} rotY={Math.PI / 2} sit seatHeight={0.48} runtime={runtime} />
      <PatrolNpc look={WARD_ATTENDANT_LOOK} a={[0.9, -3]} b={[0.9, END_Z + 3]} runtime={runtime} />
    </>
  );
}
