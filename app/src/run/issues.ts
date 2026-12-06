import type { FieldError, RunDraft } from '../types/run';

// Problems the editor can see before the run is submitted. Field paths and
// messages match RunSpecValidator, so a check here and the same error coming
// back from POST /api/runs are shown (and counted) once.

export function draftIssues(draft: RunDraft): FieldError[] {
  const issues: FieldError[] = [];
  if (draft.attacks.length === 0) issues.push({ field: 'attacks', message: 'Add at least one attack' });
  if (draft.ieds.length > 1) {
    draft.attacks.forEach((a, i) => {
      if (a.targets.length === 0) issues.push({ field: `attacks[${i}].targets`, message: 'Choose at least one IED to attack' });
    });
  }
  if (!Number.isFinite(draft.randomSeed)) issues.push({ field: 'randomSeed', message: 'Required, so the run can be reproduced' });
  return issues;
}

/** Live checks first, then the errors of the last submit that are not already covered. */
export function mergeIssues(live: FieldError[], submitted: FieldError[]): FieldError[] {
  const seen = new Set(live.map(e => `${e.field}\u0000${e.message}`));
  return [...live, ...submitted.filter(e => !seen.has(`${e.field}\u0000${e.message}`))];
}
