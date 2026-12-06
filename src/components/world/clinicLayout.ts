import type { Collider, Seat } from './ThirdPersonPlayer';

/** Interior spatial layout constants and collision boxes for the 3D clinic room. */
export const ROOM = { minX: -4, maxX: 4, minZ: -7, maxZ: 0, h: 3 };
export const DOOR = { x: 2.7, halfW: 0.62 };
export const DESK = { x: -1.2, z: -4.4, w: 1.7, d: 0.8, h: 0.76 };
export const DOCTOR_SEAT: Seat = { x: -1.2, z: -5.25, yaw: 0, height: 0.5 };
export const PATIENT_SEAT = { x: -1.2, z: -3.4, yaw: Math.PI, height: 0.47 };
export const BED = { x: 3.25, z: -4.3, w: 0.75, len: 1.95, h: 0.66 };

export const PATIENT_PATH: Array<[number, number]> = [
  [DOOR.x, 1.5],
  [DOOR.x, -1.0],
  [-0.2, -2.6],
  [PATIENT_SEAT.x, PATIENT_SEAT.z],
];

export const EXIT_POINT = { x: DOOR.x, z: -0.7 };

const WALL_T = 0.3;

export const ROOM_COLLIDERS: Collider[] = [
  { x: 0, z: ROOM.minZ - WALL_T / 2, w: 8.6, d: WALL_T },
  { x: ROOM.minX - WALL_T / 2, z: -3.5, w: WALL_T, d: 7.6 },
  { x: ROOM.maxX + WALL_T / 2, z: -3.5, w: WALL_T, d: 7.6 },
  // Front wall either side of the door
  { x: (ROOM.minX + DOOR.x - DOOR.halfW) / 2, z: WALL_T / 2, w: DOOR.x - DOOR.halfW - ROOM.minX, d: WALL_T },
  { x: (DOOR.x + DOOR.halfW + ROOM.maxX) / 2, z: WALL_T / 2, w: ROOM.maxX - DOOR.x - DOOR.halfW, d: WALL_T },
  // Doorway closed to player walk-through (leave with E)
  { x: DOOR.x, z: 0.35, w: DOOR.halfW * 2, d: 0.2 },
  { x: DESK.x, z: DESK.z, w: DESK.w, d: DESK.d, h: 0.8 },
  { x: PATIENT_SEAT.x, z: PATIENT_SEAT.z, w: 0.6, d: 0.6, h: 1.0 },
  { x: BED.x, z: BED.z, w: BED.w + 0.1, d: BED.len + 0.1, h: 0.9 },
  { x: 1.6, z: -6.7, w: 1.3, d: 0.6, h: 1.0 },
  { x: -3.3, z: -6.75, w: 1.0, d: 0.5 },
  { x: 3.6, z: -6.6, w: 0.6, d: 0.6, h: 1.4 },
];
