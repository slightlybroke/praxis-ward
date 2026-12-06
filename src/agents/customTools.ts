/** Shared evaluation shape for debrief, OSCE, and saved history. */
export type VerdictBand = 'clear-fail' | 'borderline' | 'satisfactory' | 'good' | 'excellent';

export interface DomainScore {
  raw: number;
  max: number;
  verdict: VerdictBand;
}

export interface CriterionResult {
  criterion_id: string;
  domain: 'data_gathering' | 'clinical_management' | 'interpersonal';
  verdict: 'met' | 'partially-met' | 'missed';
  evidence: string;
  guideline_ref?: string | null;
}

export interface CaseEvaluationInput {
  case_id: string;
  global_rating: VerdictBand;
  domain_scores: {
    data_gathering: DomainScore;
    clinical_management: DomainScore;
    interpersonal: DomainScore;
  };
  criteria: CriterionResult[];
  safety_breach?: { what: string; guideline_ref?: string | null } | null;
  highlights: string[];
  improvements: string[];
  narrative: string;
}
