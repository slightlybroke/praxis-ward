import type { PatientCase } from '../game/types';
import type { ClinicId } from '../game/clinic';
import { POLYCLINIC_CASES } from './polyclinicPatients';

/** Case-library summary descriptor derived from `PatientCase`. */
export interface Case {
  id: string;
  name: string;
  age: number;
  sex: 'M' | 'F';
  complaint: string;
  clinic: ClinicId;
}

function toCase(p: PatientCase, clinic: ClinicId): Case {
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    sex: p.gender,
    complaint: p.chiefComplaint,
    clinic,
  };
}

// ── Build the library deterministically from POLYCLINIC_CASES ────────

const BY_ID = new Map<string, { p: PatientCase; clinic: ClinicId }>();
const ALL_CASES_RAW: Case[] = [];

for (const [clinic, list] of Object.entries(POLYCLINIC_CASES) as Array<[ClinicId, PatientCase[]]>) {
  if (clinic === 'all-specialties') continue; // skip the synthetic mixed bucket
  for (const p of list) {
    if (BY_ID.has(p.id)) continue;
    BY_ID.set(p.id, { p, clinic });
    ALL_CASES_RAW.push(toCase(p, clinic));
  }
}

export const CASES: Case[] = ALL_CASES_RAW;

/** Lookup by id, used by every screen that needs the current case. */
export function getCase(id: string): Case {
  const found = CASES.find((c) => c.id === id);
  if (found) return found;
  return CASES[0];
}

/** Look up the underlying medical PatientCase (anamnesis, vitals,
 *  diagnosis options, test results, etc.). */
export function getPatientCase(id: string): PatientCase | undefined {
  return BY_ID.get(id)?.p;
}

/** Which clinic does this case belong to? */
export function getCaseClinic(id: string): ClinicId | undefined {
  return BY_ID.get(id)?.clinic;
}
