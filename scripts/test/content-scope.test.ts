import test from 'node:test';
import assert from 'node:assert/strict';
import { CLINIC_IDS } from '../../src/game/clinic.ts';
import { POLYCLINIC_CASES } from '../../src/data/polyclinicPatients.ts';
import { DEPARTMENTS, DOORS, END_Z } from '../../src/components/world/corridorLayout.ts';
import { TEST_PANELS, TESTS } from '../../src/data/tests.ts';

test('nine clinics have 81 unique cases in an uneven roster and reachable doors', () => {
  const clinics = CLINIC_IDS.filter(id => id !== 'all-specialties');
  assert.equal(clinics.length, 9);
  assert.equal(POLYCLINIC_CASES['all-specialties'].length, 81);
  assert.equal(new Set(POLYCLINIC_CASES['all-specialties'].map(c => c.id)).size, 81);
  for (const clinic of clinics) {
    assert.ok(POLYCLINIC_CASES[clinic].length > 0, clinic);
    assert.equal(DEPARTMENTS.filter(d => d.clinic === clinic).length, 1, clinic);
  }
  assert.equal(DEPARTMENTS.filter(d => d.clinic).length, 9);
  assert.ok(new Set(clinics.map(id => POLYCLINIC_CASES[id].length)).size > 1);
  for (const door of DOORS) assert.ok(door.z > END_Z, door.dept.id);
  const tests = new Set(TESTS.map(t => t.id));
  for (const panel of TEST_PANELS) {
    for (const id of panel.testIds) assert.ok(tests.has(id), `${panel.id}: ${id}`);
    for (const clinic of panel.clinicIds ?? []) assert.ok(clinics.includes(clinic), clinic);
  }
});
