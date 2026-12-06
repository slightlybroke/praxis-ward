import { useEffect, useState } from 'react';
import type { ActivePatient } from '../game/types';
import type { CaseEvaluationInput } from './customTools';
import type { SimpleDebrief } from './simpleDebrief';
import { requestSimpleDebrief, simpleDebriefToEvaluation } from './simpleDebrief';
import { getLastTranscript } from '../voice/conversationStore';

export interface DebriefState {
  status: 'starting' | 'got-evaluation' | 'error';
  evaluation: CaseEvaluationInput | null;
  simple: SimpleDebrief | null;
  error: string | null;
}

export function useDebrief(encounter: ActivePatient): DebriefState {
  const [state, setState] = useState<DebriefState>({
    status: 'starting', evaluation: null, simple: null, error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    const transcript = getLastTranscript(encounter.case.id);
    requestSimpleDebrief(encounter, transcript, controller.signal)
      .then((simple) => {
        if (!controller.signal.aborted) setState({
          status: 'got-evaluation',
          evaluation: simpleDebriefToEvaluation(encounter.case.id, simple),
          simple, error: null,
        });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setState({
          status: 'error', evaluation: null, simple: null,
          error: error instanceof Error ? error.message : String(error),
        });
    });
    return () => controller.abort();
  }, [encounter]);

  return state;
}
