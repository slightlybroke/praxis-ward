/**
 * OSCE result normaliser (`src/agents/osceCore.ts`). Pure functions, no DOM.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeOsceResult, osceToEvaluation, ratingForScore, scoreItems } from '../../src/agents/osceCore.ts';

test('normalizeOsceResult validates verdicts, scores and ratings', () => {
  const r = normalizeOsceResult({
    globalRating: 'stellar',
    domains: [
      { id: 'data_gathering', items: [
        { id: 'a', label: 'Onset', weight: 1, verdict: 'met', evidence: ' "when did it start" ' },
        { id: 'b', label: 'Radiation', weight: 3, verdict: 'maybe' },
      ] },
      { id: 'bogus', items: [] },
    ],
    criticalErrors: [{ severity: 'catastrophic', title: 'Allergy conflict' }, { title: '' }],
    skills: { history: 120, tests: 'x' },
    strengths: ['Good', 3, ''],
  });
  assert.equal(r.domains.length, 1);
  assert.equal(r.domains[0].items[1].verdict, 'not-met');
  assert.equal(r.domains[0].score, 25);
  assert.equal(r.score, 25);
  assert.equal(r.globalRating, 'clear-fail');
  assert.deepEqual(r.criticalErrors, [{ severity: 'warning', title: 'Allergy conflict', detail: '' }]);
  assert.deepEqual(r.skills, { history: 100 });
  assert.deepEqual(r.strengths, ['Good']);

  const ev = osceToEvaluation('c1', { ...r, globalRating: 'clear-pass' });
  assert.equal(ev.global_rating, 'good');
  assert.equal(ev.criteria.length, 2);
  assert.equal(ev.criteria[1].verdict, 'missed');
  assert.equal(ev.domain_scores.data_gathering.raw, 25);
});

test('scoreItems and ratingForScore bands', () => {
  const it = (verdict: 'met' | 'partial' | 'not-met', weight = 1) =>
    ({ id: 'x', domain: 'interpersonal' as const, label: 'x', weight, verdict, evidence: '', note: '' });
  assert.equal(scoreItems([it('met'), it('partial'), it('not-met', 2)]), 38);
  assert.equal(scoreItems([]), 0);
  assert.deepEqual([39, 40, 54, 55, 79, 80].map(ratingForScore),
    ['clear-fail', 'borderline', 'borderline', 'clear-pass', 'clear-pass', 'excellent']);
});
