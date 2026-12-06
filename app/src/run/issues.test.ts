import { describe, expect, it } from 'vitest';
import { addIed, draftFromCatalog } from './runDraft';
import { draftIssues, mergeIssues } from './issues';

const catalogAttack = { id: 'uc08_grayhole', uc: 'uc08', attackType: 'grayhole', description: null, template: { attackType: 'grayhole' } };

describe('draftIssues', () => {
  it('asks for an attack on an empty draft', () => {
    expect(draftIssues(draftFromCatalog(null))).toEqual([{ field: 'attacks', message: 'Add at least one attack' }]);
  });

  it('flags an attack without targets only when the run has several IEDs', () => {
    const one = draftFromCatalog(null);
    const withAttack = { ...one, attacks: [{ key: 'a', templateId: catalogAttack.id, config: catalogAttack.template, targets: [] }] };
    expect(draftIssues(withAttack)).toEqual([]);
    const two = addIed(withAttack);
    const untargeted = { ...two, attacks: two.attacks.map(a => ({ ...a, targets: [] })) };
    expect(draftIssues(untargeted)).toEqual([{ field: 'attacks[0].targets', message: 'Choose at least one IED to attack' }]);
  });
});

describe('mergeIssues', () => {
  it('keeps one copy of an issue the backend also returned', () => {
    const live = [{ field: 'attacks', message: 'Add at least one attack' }];
    const submitted = [...live, { field: 'name', message: 'At most 120 characters' }];
    expect(mergeIssues(live, submitted)).toEqual(submitted);
  });
});
