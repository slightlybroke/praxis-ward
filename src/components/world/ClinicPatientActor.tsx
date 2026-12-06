import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ActivePatient } from '../../game/types';
import { POLYCLINIC_BED_INDEX } from '../../game/store';
import { getExistingConversation } from '../../voice/conversationStore';
import { parentGenderForId } from '../../voice/patientPersona';
import { PATIENT_PATH, PATIENT_SEAT } from './clinicLayout';
import { HumanCharacter, makeControl } from './HumanCharacter';
import { patientLook } from './rigs';
import type { PlayerRuntime } from './ThirdPersonPlayer';

const WALK_SPEED = 1.15;

function lerpPath(path: Array<[number, number]>, t: number): { x: number; z: number; yaw: number } {
  const seg: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const d = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
    seg.push(d);
    total += d;
  }
  let dist = THREE.MathUtils.clamp(t, 0, 1) * total;
  for (let i = 0; i < seg.length; i++) {
    if (dist <= seg[i] || i === seg.length - 1) {
      const u = seg[i] > 0 ? Math.min(1, dist / seg[i]) : 1;
      const [ax, az] = path[i];
      const [bx, bz] = path[i + 1];
      return { x: ax + (bx - ax) * u, z: az + (bz - az) * u, yaw: Math.atan2(bx - ax, bz - az) };
    }
    dist -= seg[i];
  }
  const l = path[path.length - 1];
  return { x: l[0], z: l[1], yaw: 0 };
}

function pathLength(path: Array<[number, number]>) {
  let d = 0;
  for (let i = 0; i < path.length - 1; i++) d += Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
  return d;
}

interface Actor {
  key: string;
  patient: ActivePatient;
  leaving: boolean;
  delay: number;
}

/** Keeps the outgoing patient walking out while the next one walks in. */
export function PatientCast({
  patient,
  runtime,
  onPhase,
}: {
  patient: ActivePatient | null;
  runtime: PlayerRuntime;
  onPhase: (p: string) => void;
}) {
  const [actors, setActors] = useState<Actor[]>(() =>
    patient ? [{ key: `${patient.case.id}-${patient.arrivedAt}`, patient, leaving: false, delay: 0 }] : [],
  );
  const key = patient ? `${patient.case.id}-${patient.arrivedAt}` : '';
  useEffect(() => {
    setActors((prev) => {
      if (key && prev.some((a) => a.key === key && !a.leaving)) return prev;
      const busy = prev.some((a) => !a.leaving);
      const next = prev.map((a) => (a.key === key ? a : { ...a, leaving: true }));
      if (patient && key && !next.some((a) => a.key === key)) {
        next.push({ key, patient, leaving: false, delay: busy ? 2.6 : 0 });
      }
      return next;
    });
  }, [key, patient]);
  const gone = (k: string) => setActors((prev) => prev.filter((a) => a.key !== k));
  return (
    <>
      {actors.map((a) => (
        <PatientActor
          key={a.key}
          patient={a.patient}
          leaving={a.leaving}
          delay={a.delay}
          runtime={runtime}
          onPhase={a.leaving ? undefined : onPhase}
          onGone={() => gone(a.key)}
        />
      ))}
    </>
  );
}

/** One patient (plus a parent for children): waits `delay`, walks in through
 *  the door, sits facing the doctor with lip-sync, walks out when `leaving`. */
function PatientActor({
  patient,
  leaving,
  delay,
  runtime,
  onPhase,
  onGone,
}: {
  patient: ActivePatient;
  leaving: boolean;
  delay: number;
  runtime: PlayerRuntime;
  onPhase?: (p: string) => void;
  onGone: () => void;
}) {
  const st = useRef({ phase: 'wait' as 'wait' | 'in' | 'seated' | 'out' | 'gone', t: 0, wait: delay, yaw: Math.PI });
  const group = useRef<THREE.Group>(null);
  const parentGroup = useRef<THREE.Group>(null);
  const control = useMemo(() => makeControl({ seatHeight: PATIENT_SEAT.height }), []);
  const parentControl = useMemo(() => makeControl(), []);
  const doctorHead = useMemo(() => new THREE.Vector3(), []);
  const len = useMemo(() => pathLength(PATIENT_PATH), []);
  const reversed = useMemo(() => [...PATIENT_PATH].reverse() as Array<[number, number]>, []);
  const phaseRef = useRef(onPhase);
  phaseRef.current = onPhase;
  const goneRef = useRef(onGone);
  goneRef.current = onGone;

  useEffect(() => {
    const s = st.current;
    if (!leaving) return;
    if (s.phase === 'wait') {
      s.phase = 'gone';
      goneRef.current();
      return;
    }
    if (s.phase === 'in') {
      s.t = 1 - s.t;
    } else s.t = 0;
    s.phase = 'out';
    phaseRef.current?.('out');
  }, [leaving]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const s = st.current;
    const g = group.current;
    if (!g || s.phase === 'gone') return;
    if (s.phase === 'wait') {
      g.visible = false;
      if (parentGroup.current) parentGroup.current.visible = false;
      s.wait -= dt;
      if (s.wait <= 0) {
        s.phase = 'in';
        s.t = 0;
        phaseRef.current?.('in');
      }
      return;
    }
    g.visible = true;
    if (parentGroup.current) parentGroup.current.visible = true;
    let x = PATIENT_SEAT.x;
    let z = PATIENT_SEAT.z;
    let yaw = PATIENT_SEAT.yaw;
    if (s.phase === 'in' || s.phase === 'out') {
      const speed = s.phase === 'out' ? WALK_SPEED * 1.25 : WALK_SPEED;
      s.t += (dt * speed) / len;
      const p = lerpPath(s.phase === 'in' ? PATIENT_PATH : reversed, s.t);
      x = p.x;
      z = p.z;
      yaw = p.yaw;
      control.action = 'walk';
      control.speed = speed;
      if (s.t >= 1) {
        if (s.phase === 'in') {
          s.phase = 'seated';
          phaseRef.current?.('seated');
        } else {
          s.phase = 'gone';
          phaseRef.current?.('gone');
          goneRef.current();
          return;
        }
      }
    } else {
      control.action = 'sit';
      control.speed = 0;
    }
    const wantYaw = s.phase === 'seated' ? PATIENT_SEAT.yaw : yaw;
    s.yaw += Math.atan2(Math.sin(wantYaw - s.yaw), Math.cos(wantYaw - s.yaw)) * Math.min(1, dt * 6);
    g.position.set(x, 0, z);
    g.rotation.y = s.yaw;
    doctorHead.set(runtime.pos.x, runtime.seated ? 1.2 : 1.65, runtime.pos.z);
    control.lookAt = s.phase === 'seated' ? doctorHead : null;
    const pg = parentGroup.current;
    if (pg) {
      if (s.phase === 'seated') {
        pg.position.set(PATIENT_SEAT.x + 0.75, 0, PATIENT_SEAT.z + 0.15);
        pg.rotation.y = Math.PI - 0.3;
        parentControl.action = 'idle';
        parentControl.speed = 0;
        parentControl.lookAt = doctorHead;
      } else {
        const back = lerpPath(s.phase === 'in' ? PATIENT_PATH : reversed, Math.max(0, s.t - 0.9 / len));
        pg.position.set(back.x + 0.35, 0, back.z + 0.2);
        pg.rotation.y = back.yaw;
        parentControl.action = 'walk';
        parentControl.speed = WALK_SPEED;
        parentControl.lookAt = null;
      }
    }
  });

  const mouth = useMemo(
    () => () => {
      const conv = getExistingConversation(POLYCLINIC_BED_INDEX);
      return conv ? conv.getMouthAmplitude() : 0;
    },
    [],
  );
  const c = patient.case;
  const isChild = c.age < 14;
  // Child cases: the parent speaks for the child, so the parent's mouth moves.
  control.mouth = leaving ? undefined : isChild ? undefined : mouth;
  parentControl.mouth = !leaving && isChild ? mouth : undefined;
  const look = useMemo(() => patientLook(c.age, c.gender, c.id), [c]);
  const parentLook = useMemo(
    () => (isChild ? patientLook(36, parentGenderForId(c.id), `${c.id}-parent`) : null),
    [c, isChild],
  );
  return (
    <>
      <group ref={group} position={[PATIENT_PATH[0][0], 0, PATIENT_PATH[0][1]]} visible={false}>
        <HumanCharacter look={look} control={control} />
      </group>
      {parentLook && (
        <group ref={parentGroup} position={[PATIENT_PATH[0][0], 0, PATIENT_PATH[0][1] + 0.6]} visible={false}>
          <HumanCharacter look={parentLook} control={parentControl} />
        </group>
      )}
    </>
  );
}
