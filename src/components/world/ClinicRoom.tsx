import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { ActivePatient } from '../../game/types';
import { CLINIC_LABELS, type ClinicId } from '../../game/clinic';
import {
  BED,
  DOCTOR_SEAT,
  DOOR,
  EXIT_POINT,
  PATIENT_SEAT,
  ROOM,
  ROOM_COLLIDERS,
} from './clinicLayout';
import {
  Box,
  CLOCK_URL,
  ClinicSign,
  Decor,
  Desk,
  ExamBed,
  EyeChart,
  GlassCabinet,
  OfficeChair,
  PLANT_URL,
  PatientChair,
  SinkUnit,
  VitalsMonitor,
  WasteBins,
} from './ClinicFurniture';
import { PatientCast } from './ClinicPatientActor';
import { FONT_BOLD, FONT_HEAVY, FONT_MED, makeCeilingTex, makeFloorTex, makeOutdoorTex } from './corridorMaterials';
import { doorForClinic, WINGS } from './corridorLayout';
import type { PlayerRuntime } from './ThirdPersonPlayer';

export { DOCTOR_SEAT, DOOR, EXIT_POINT, ROOM, ROOM_COLLIDERS };

function Shell({ wing }: { wing: string }) {
  const floor = useMemo(() => {
    const t = makeFloorTex();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(9 / 2.4, 9.5 / 2.4);
    return t;
  }, []);
  const ceil = useMemo(() => {
    const t = makeCeilingTex();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(8 / 0.6, 7 / 0.6);
    return t;
  }, []);
  const outdoor = useMemo(makeOutdoorTex, []);
  const wall = '#ebe7df';
  const wain = '#' + new THREE.Color(wing).lerp(new THREE.Color('#f4f2ec'), 0.7).getHexString();
  const win = { z0: -5.4, z1: -2.4, y0: 0.9, y1: 2.35 };
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.75]} receiveShadow>
        <planeGeometry args={[9, 9.5]} />
        <meshStandardMaterial map={floor} roughness={0.34} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.h, -3.5]}>
        <planeGeometry args={[8, 7]} />
        <meshStandardMaterial map={ceil} roughness={0.95} />
      </mesh>
      <Box p={[0, ROOM.h / 2, ROOM.minZ - 0.1]} s={[8.4, ROOM.h, 0.2]} c={wall} r={0.9} />
      <Box p={[ROOM.maxX + 0.1, ROOM.h / 2, -3.5]} s={[0.2, ROOM.h, 7.4]} c={wall} r={0.9} />
      <Box p={[ROOM.minX - 0.1, ROOM.h / 2, (ROOM.minZ + win.z0) / 2]} s={[0.2, ROOM.h, win.z0 - ROOM.minZ]} c={wall} r={0.9} />
      <Box p={[ROOM.minX - 0.1, ROOM.h / 2, (win.z1 + ROOM.maxZ) / 2]} s={[0.2, ROOM.h, ROOM.maxZ - win.z1]} c={wall} r={0.9} />
      <Box p={[ROOM.minX - 0.1, win.y0 / 2, (win.z0 + win.z1) / 2]} s={[0.2, win.y0, win.z1 - win.z0]} c={wall} r={0.9} />
      <Box p={[ROOM.minX - 0.1, (win.y1 + ROOM.h) / 2, (win.z0 + win.z1) / 2]} s={[0.2, ROOM.h - win.y1, win.z1 - win.z0]} c={wall} r={0.9} />
      <Box p={[ROOM.minX + 0.05, win.y0, (win.z0 + win.z1) / 2]} s={[0.22, 0.04, win.z1 - win.z0 + 0.1]} c="#f2f2ef" r={0.4} />
      {[win.z0, (win.z0 + win.z1) / 2, win.z1].map((z) => (
        <Box key={z} p={[ROOM.minX - 0.05, (win.y0 + win.y1) / 2, z]} s={[0.08, win.y1 - win.y0, 0.05]} c="#9aa3ab" m={0.7} r={0.3} />
      ))}
      <mesh position={[ROOM.minX - 0.06, (win.y0 + win.y1) / 2, (win.z0 + win.z1) / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[win.z1 - win.z0, win.y1 - win.y0]} />
        <meshStandardMaterial color="#d9ecf5" transparent opacity={0.1} roughness={0.02} depthWrite={false} />
      </mesh>
      <mesh position={[ROOM.minX - 5, 1.6, -3.9]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[22, 11]} />
        <meshBasicMaterial map={outdoor} toneMapped={false} />
      </mesh>
      {Array.from({ length: 9 }, (_, i) => (
        <Box key={i} p={[ROOM.minX + 0.12, win.y1 - 0.05 - i * 0.07, (win.z0 + win.z1) / 2]} s={[0.04, 0.012, win.z1 - win.z0 - 0.1]} c="#f3f1ec" r={0.5} rot={[0, 0, 0.5]} />
      ))}
      <Box p={[(ROOM.minX + DOOR.x - DOOR.halfW) / 2, ROOM.h / 2, 0.1]} s={[DOOR.x - DOOR.halfW - ROOM.minX, ROOM.h, 0.2]} c={wall} r={0.9} />
      <Box p={[(DOOR.x + DOOR.halfW + ROOM.maxX) / 2, ROOM.h / 2, 0.1]} s={[ROOM.maxX - DOOR.x - DOOR.halfW, ROOM.h, 0.2]} c={wall} r={0.9} />
      <Box p={[DOOR.x, (2.2 + ROOM.h) / 2, 0.1]} s={[DOOR.halfW * 2, ROOM.h - 2.2, 0.2]} c={wall} r={0.9} />
      <Box p={[DOOR.x, 1.5, 2.3]} s={[2.4, 3, 0.2]} c="#e8e5de" r={0.9} />
      <Box p={[DOOR.x - 1.2, 1.5, 1.2]} s={[0.2, 3, 2.2]} c="#e8e5de" r={0.9} />
      <Box p={[DOOR.x + 1.2, 1.5, 1.2]} s={[0.2, 3, 2.2]} c="#e8e5de" r={0.9} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[DOOR.x, 3, 1.2]}>
        <planeGeometry args={[2.4, 2.2]} />
        <meshStandardMaterial color="#efeeea" />
      </mesh>
      <pointLight position={[DOOR.x, 2.6, 1.2]} intensity={2.5} distance={4} decay={1.5} color="#fff3e2" />
      <Box p={[0, 0.5, ROOM.minZ + 0.012]} s={[8, 1, 0.024]} c={wain} r={0.55} />
      <Box p={[ROOM.maxX - 0.012, 0.5, -3.5]} s={[0.024, 1, 7]} c={wain} r={0.55} />
      <Box p={[0, 1.02, ROOM.minZ + 0.014]} s={[8, 0.05, 0.028]} c={wing} r={0.5} />
      <Box p={[ROOM.maxX - 0.014, 1.02, -3.5]} s={[0.028, 0.05, 7]} c={wing} r={0.5} />
      <Box p={[ROOM.minX + 0.008, 0.06, -3.5]} s={[0.016, 0.12, 7]} c="#4a4f57" r={0.5} />
      <Box p={[0, 0.06, ROOM.minZ + 0.008]} s={[8, 0.12, 0.016]} c="#4a4f57" r={0.5} />
      <Box p={[DOOR.x - DOOR.halfW, 1.1, 0.0]} s={[0.07, 2.2, 0.26]} c="#cfd5dc" m={0.5} r={0.35} />
      <Box p={[DOOR.x + DOOR.halfW, 1.1, 0.0]} s={[0.07, 2.2, 0.26]} c="#cfd5dc" m={0.5} r={0.35} />
      <Box p={[DOOR.x, 2.2, 0.0]} s={[DOOR.halfW * 2 + 0.07, 0.07, 0.26]} c="#cfd5dc" m={0.5} r={0.35} />
    </>
  );
}

function DoorLeaf({ open }: { open: boolean }) {
  const pivot = useRef<THREE.Group>(null);
  const cur = useRef(0);
  useFrame((_, dt) => {
    cur.current += ((open ? 1 : 0) - cur.current) * Math.min(1, dt * 3);
    if (pivot.current) pivot.current.rotation.y = -cur.current * 1.5;
  });
  return (
    <group ref={pivot} position={[DOOR.x - DOOR.halfW + 0.04, 0, -0.08]}>
      <group position={[0.58, 1.06, 0]}>
        <Box p={[0, 0, 0]} s={[1.14, 2.1, 0.05]} c="#c9a77d" r={0.5} cast />
        <Box p={[0, -0.92, 0.002]} s={[1.1, 0.25, 0.056]} c="#b8bec6" m={0.85} r={0.32} />
        <Box p={[0.42, -0.04, -0.045]} s={[0.16, 0.028, 0.035]} c="#e3e7ea" m={1} r={0.18} />
        <Box p={[0.24, 0.4, 0]} s={[0.2, 0.75, 0.056]} c="#1c2733" m={0.2} r={0.08} />
      </group>
    </group>
  );
}

function CeilingLights() {
  const pos: Array<[number, number]> = [
    [-1.4, -4.6],
    [1.6, -4.6],
    [-1.4, -1.8],
    [1.6, -1.8],
  ];
  return (
    <>
      {pos.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, ROOM.h - 0.012, z]}>
          <boxGeometry args={[1.2, 0.025, 0.6]} />
          <meshStandardMaterial color="#ffffff" emissive="#fff6ea" emissiveIntensity={2.6} toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[-1.3, 2.6, -4.2]} intensity={6} distance={8} decay={1.6} color="#fff3e2" />
      <pointLight position={[1.8, 2.6, -2.2]} intensity={5} distance={8} decay={1.6} color="#fff3e2" />
      <pointLight position={[3.1, 2.4, -4.4]} intensity={3} distance={5} decay={1.6} color="#ffffff" />
      <directionalLight
        position={[-6, 6, -2]}
        intensity={1.1}
        color="#fff1dc"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <hemisphereLight args={['#f4f6ff', '#b8ab96', 0.35]} />
    </>
  );
}

export function ClinicRoomWorld({
  patient,
  clinic,
  runtime,
  onPatientPhase,
}: {
  patient: ActivePatient | null;
  clinic: string;
  runtime: PlayerRuntime;
  onPatientPhase: (p: string) => void;
}) {
  const door = doorForClinic(clinic);
  const wing = door ? WINGS[door.dept.wing].color : '#3f7cc4';
  const label = CLINIC_LABELS[clinic as ClinicId] ?? 'Outpatient clinic';
  const [doorOpen, setDoorOpen] = useState(true);
  const phase = (p: string) => {
    setDoorOpen(p === 'in' || p === 'out');
    onPatientPhase(p);
  };
  return (
    <>
      <CeilingLights />
      <Shell wing={wing} />
      <DoorLeaf open={doorOpen} />
      <Desk patient={patient} clinicLabel={label} />
      <OfficeChair x={DOCTOR_SEAT.x} z={DOCTOR_SEAT.z - 0.08} yaw={0} />
      <PatientChair x={PATIENT_SEAT.x} z={PATIENT_SEAT.z} yaw={Math.PI} />
      <ExamBed />
      <VitalsMonitor patient={patient} />
      <SinkUnit />
      <WasteBins />
      <GlassCabinet />
      <EyeChart />
      <ClinicSign clinic={clinic} room={door?.room ?? '101'} wing={wing} />
      <Text font={FONT_MED} position={[DOOR.x, 2.45, -0.02]} rotation={[0, Math.PI, 0]} fontSize={0.09} color="#15233c" anchorX="center" letterSpacing={0.1}>
        EXIT TO CORRIDOR
      </Text>
      <Text font={FONT_HEAVY} position={[-3.98, 2.6, -1.1]} rotation={[0, Math.PI / 2, 0]} fontSize={0.12} color="#15233c" anchorX="center" letterSpacing={0.08}>
        {`OPD ${door?.room ?? ''}`}
      </Text>
      <Text font={FONT_BOLD} position={[ROOM.maxX - 0.02, 2.35, BED.z]} rotation={[0, -Math.PI / 2, 0]} fontSize={0.08} color="#15233c" anchorX="center" letterSpacing={0.1}>
        EXAMINATION
      </Text>
      <Decor wingColor={wing} />
      <PatientCast patient={patient} runtime={runtime} onPhase={phase} />
    </>
  );
}

useGLTF.preload(PLANT_URL);
useGLTF.preload(CLOCK_URL);
