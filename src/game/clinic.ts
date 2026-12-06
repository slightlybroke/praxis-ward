// Polyclinic (outpatient) specialty identifiers.
//
// These IDs key both patient rosters (`POLYCLINIC_CASES`) and UI labels.
// Kept in a separate module so the store, 3D scene, HUD view, and the
// patient-data file (owned by another agent) can all import from a
// single location without a circular dependency.

export type ClinicId =
  | 'all-specialties'
  | 'internal-medicine'
  | 'cardiology'
  | 'neurology'
  | 'dermatology'
  | 'endocrinology'
  | 'gastroenterology'
  | 'pulmonology'
  | 'pediatrics'
  | 'general-surgery';

/** Display order, also used by the specialty selector UI. The first entry
 *  is the "mixed" option that pulls cases from every specialty, so the
 *  doctor sees a rapid variety of demographics (kids, elderly, men, women)
 *  without having to switch clinics manually. */
export const CLINIC_IDS: ClinicId[] = [
  'all-specialties',
  'internal-medicine',
  'cardiology',
  'neurology',
  'dermatology',
  'endocrinology',
  'gastroenterology',
  'pulmonology',
  'pediatrics',
  'general-surgery',
];

/** English display labels for each specialty. */
export const CLINIC_LABELS: Record<ClinicId, string> = {
  'all-specialties': 'All Specialties (mixed)',
  'internal-medicine': 'Internal Medicine',
  cardiology: 'Cardiology',
  neurology: 'Neurology',
  dermatology: 'Dermatology',
  endocrinology: 'Endocrinology',
  gastroenterology: 'Gastroenterology',
  pulmonology: 'Pulmonology',
  pediatrics: 'Pediatrics',
  'general-surgery': 'General Surgery',
};

export const DEFAULT_CLINIC: ClinicId = 'internal-medicine';
