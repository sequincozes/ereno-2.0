import { stepForField, type StepId } from '../../run/runDraft';
import type { SectionId } from '../../content/help';

// The editor's sections, in page order. `step` is the wizard step id that
// runDraft.stepForField still returns for a field path.

export interface SectionDef { id: SectionId; step: StepId; number: string; title: string }

export const SECTIONS: SectionDef[] = [
  { id: 'ieds', step: 'ied', number: '01', title: 'IEDs' },
  { id: 'goose', step: 'goose', number: '02', title: 'GOOSE stream' },
  { id: 'benign', step: 'benign', number: '03', title: 'Benign traffic' },
  { id: 'attacks', step: 'attacks', number: '04', title: 'Attacks' },
  { id: 'output', step: 'generate', number: '05', title: 'Output' },
];

export function sectionForField(field: string): SectionDef {
  const step = stepForField(field);
  return SECTIONS.find(s => s.step === step) ?? SECTIONS[SECTIONS.length - 1];
}

/** Scrolls the editor to a section (and leaves the hash for reloads). */
export function goToSection(id: SectionId) {
  const el = document.getElementById(id);
  if (!el) return;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}
