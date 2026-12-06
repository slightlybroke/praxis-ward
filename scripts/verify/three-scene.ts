import {
  BASE_COLLIDERS,
  CORRIDOR_HALF_W,
  DEPARTMENTS,
  DOORS,
  END_Z,
  LOBBY_FRONT_Z,
} from '../../src/components/world/corridorLayout.ts';
import {
  BED,
  DESK,
  DOCTOR_SEAT,
  DOOR as CLINIC_DOOR,
  EXIT_POINT,
  PATIENT_PATH,
  PATIENT_SEAT,
  ROOM,
  ROOM_COLLIDERS,
} from '../../src/components/world/clinicLayout.ts';

type Violation = { case: string; rule: string; detail: string };

function pointInsideBox(px: number, pz: number, c: { x: number; z: number; w: number; d: number }): boolean {
  return Math.abs(px - c.x) < c.w / 2 && Math.abs(pz - c.z) < c.d / 2;
}

/** Verify spatial invariants for both the 3D ward corridor and outpatient clinic room. */
export function verifyThreeScene(): Violation[] {
  const out: Violation[] = [];

  if (DEPARTMENTS.length !== 9) {
    out.push({ case: 'corridor', rule: 'department-count', detail: `expected 9 departments, got ${DEPARTMENTS.length}` });
  }

  const ids = new Set<string>();
  const rooms = new Set<string>();
  for (const d of DOORS) {
    if (ids.has(d.dept.id)) {
      out.push({ case: 'corridor', rule: 'unique-dept-id', detail: `duplicate department id "${d.dept.id}"` });
    }
    ids.add(d.dept.id);
    if (rooms.has(d.room)) {
      out.push({ case: 'corridor', rule: 'unique-room-number', detail: `duplicate room number "${d.room}"` });
    }
    rooms.add(d.room);
    if (d.z <= END_Z || d.z >= 0) {
      out.push({ case: 'corridor', rule: 'door-z-bounds', detail: `door ${d.room} at z=${d.z} outside (${END_Z}, 0)` });
    }
  }

  for (const side of [-1, 1] as const) {
    const sideDoors = DOORS.filter((d) => d.side === side).sort((a, b) => a.z - b.z);
    for (let i = 1; i < sideDoors.length; i++) {
      const gap = sideDoors[i].z - sideDoors[i - 1].z;
      if (gap < 2.0) {
        out.push({ case: 'corridor', rule: 'door-spacing', detail: `doors ${sideDoors[i - 1].room} and ${sideDoors[i].room} overlap (${gap.toFixed(2)}m)` });
      }
    }
  }

  for (const c of BASE_COLLIDERS) {
    if (c.w <= 0 || c.d <= 0) {
      out.push({ case: 'corridor', rule: 'positive-collider', detail: `non-positive base collider at (${c.x}, ${c.z})` });
    }
  }

  if (LOBBY_FRONT_Z <= 0 || CORRIDOR_HALF_W <= 1) {
    out.push({ case: 'corridor', rule: 'walkway-dimensions', detail: 'corridor dimensions too narrow or inverted' });
  }

  // Clinic room geometry invariants
  const inRoom = (x: number, z: number) => x > ROOM.minX && x < ROOM.maxX && z > ROOM.minZ && z < ROOM.maxZ;
  if (!inRoom(DESK.x, DESK.z) || !inRoom(BED.x, BED.z) || !inRoom(EXIT_POINT.x, EXIT_POINT.z)) {
    out.push({ case: 'clinic-room', rule: 'furniture-in-room', detail: 'desk, bed, or exit point outside ROOM bounds' });
  }
  if (CLINIC_DOOR.x - CLINIC_DOOR.halfW <= ROOM.minX || CLINIC_DOOR.x + CLINIC_DOOR.halfW >= ROOM.maxX) {
    out.push({ case: 'clinic-room', rule: 'door-in-front-wall', detail: 'clinic doorway exceeds front wall width' });
  }
  for (const [label, pt] of [['doctor-seat', DOCTOR_SEAT], ['exit-point', EXIT_POINT]] as const) {
    for (const c of ROOM_COLLIDERS) {
      if (pointInsideBox(pt.x, pt.z, c)) {
        out.push({ case: 'clinic-room', rule: 'clear-walk-point', detail: `${label} overlaps collider at (${c.x}, ${c.z})` });
      }
    }
  }
  const dest = PATIENT_PATH[PATIENT_PATH.length - 1];
  if (dest[0] !== PATIENT_SEAT.x || dest[1] !== PATIENT_SEAT.z) {
    out.push({ case: 'clinic-room', rule: 'patient-path-end', detail: 'patient entry path does not terminate at PATIENT_SEAT' });
  }

  return out;
}
