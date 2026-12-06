import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyThreeScene } from '../verify/three-scene.ts';
import { DEPARTMENTS, DOORS, END_Z } from '../../src/components/world/corridorLayout.ts';
import { DOCTOR_SEAT, EXIT_POINT, ROOM, ROOM_COLLIDERS } from '../../src/components/world/clinicLayout.ts';

test('corridor and clinic 3D spatial invariants pass with zero violations', () => {
  const violations = verifyThreeScene();
  assert.deepEqual(violations, []);
});

test('all 9 clinic doors sit cleanly inside the walkable corridor bounds', () => {
  assert.equal(DEPARTMENTS.length, 9);
  assert.equal(DOORS.length, 9);
  for (const d of DOORS) {
    assert.ok(d.z > END_Z && d.z < 0, `door ${d.room} z=${d.z} should sit inside (${END_Z}, 0)`);
  }
  assert.ok(DOCTOR_SEAT.x > ROOM.minX && DOCTOR_SEAT.x < ROOM.maxX);
  assert.ok(EXIT_POINT.z > ROOM.minZ && EXIT_POINT.z < ROOM.maxZ);
  assert.ok(ROOM_COLLIDERS.length >= 6);
});
