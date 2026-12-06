import { Plus as IconPlus, X as IconX } from 'lucide-react';
import { Callout, ErrorList, FieldBlock, Section, TextField } from '../../components/common/Fields';
import { ErrorDot } from '../../components/common/RunPlan';
import { useRunDraft } from '../../context/runDraftContext';
import { addIed, errorAt, errorsFor, iedLabel, MAX_IEDS, removeIed, updateIed } from '../../run/runDraft';
import { BLOCK_HELP, fieldHelp, SECTION_HELP } from '../../content/help';
import type { SetupIED } from '../../types/run';

// 01 · IEDs: the publishers as a table (one row per GOOSE stream), and the
// selected IED's identity, timing and counters underneath.

type Field = { key: keyof SetupIED; label: string; unit?: string; mono?: boolean; wide?: boolean };

const IDENTITY: Field[] = [
  { key: 'iedName', label: 'IED name' },
  { key: 'gocbRef', label: 'GoCB reference', mono: true, wide: true },
  { key: 'datSet', label: 'Data set', mono: true, wide: true },
];
const TIMING: Field[] = [
  { key: 'minTime', label: 'Min time', unit: 'ms', mono: true },
  { key: 'maxTime', label: 'Max time', unit: 'ms', mono: true },
];
const COUNTERS: Field[] = [
  { key: 'timestamp', label: 'Initial timestamp', unit: 's', mono: true },
  { key: 'stNum', label: 'Initial stNum', mono: true },
  { key: 'sqNum', label: 'Initial sqNum', mono: true },
];

export default function IedsSection() {
  const { draft, update, issues, selectedIed, selectIed, catalog } = useRunDraft();
  const several = draft.ieds.length > 1;
  const shared = draft.benign.eventSchedule === 'shared';
  const index = Math.max(0, draft.ieds.findIndex(i => i.key === selectedIed));
  const ied = draft.ieds[index];
  const prefix = `ieds[${index}].`;
  const roleLabel = (id: string) => catalog?.reactionRoles?.find(r => r.id === id)?.label ?? id;

  const add = () => {
    const next = addIed(draft);
    if (next === draft) return;
    update(() => next);
    selectIed(next.ieds[next.ieds.length - 1].key);
  };
  const set = (key: keyof SetupIED, value: string) =>
    update(d => updateIed(d, ied.key, i => ({ ...i, setupIED: { ...i.setupIED, [key]: value } })));
  const field = (f: Field) => (
    <TextField key={f.key} label={f.label} unit={f.unit} mono={f.mono} wide={f.wide} value={ied.setupIED[f.key]}
      help={fieldHelp(`ied.${f.key}`)} error={errorAt(issues, `${prefix}setupIED.${f.key}`)} onChange={v => set(f.key, v)} />
  );

  return (
    <Section id="ieds" number="01" title="IEDs" help={SECTION_HELP.ieds}
      aside={(
        <button type="button" className="btn" onClick={add} disabled={draft.ieds.length >= MAX_IEDS}
          title={draft.ieds.length >= MAX_IEDS ? `At most ${MAX_IEDS} IEDs per run` : undefined}>
          <IconPlus className="h-4 w-4" aria-hidden /> Add IED
        </button>
      )}>
      <ErrorList errors={issues.filter(e => e.field === 'ieds')} />

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[560px] text-[13px]">
          <caption className="sr-only">IEDs in this run; select one to edit it</caption>
          <thead>
            <tr className="border-b border-line bg-subtle text-left text-[12px] text-muted">
              <th scope="col" className="w-10 py-2 pl-3 font-medium">#</th>
              <th scope="col" className="py-2 font-medium">Name</th>
              <th scope="col" className="py-2 font-medium">APPID</th>
              <th scope="col" className="py-2 font-medium">Destination MAC</th>
              <th scope="col" className="py-2 font-medium">{shared ? 'Role' : 'goID'}</th>
              <th scope="col" className="w-10 py-2"><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {draft.ieds.map((d, i) => {
              const active = d.key === ied.key;
              const broken = errorsFor(issues, `ieds[${i}]`).length > 0;
              return (
                <tr key={d.key} onClick={() => selectIed(d.key)} aria-selected={active}
                  className={`cursor-pointer border-b border-line last:border-0 ${active ? 'bg-subtle shadow-[inset_2px_0_0_var(--color-ink)]' : 'hover:bg-subtle/60'}`}>
                  <td className="figures py-2 pl-3 text-[12px] text-faint">{String(i + 1).padStart(2, '0')}</td>
                  <td className="py-2">
                    <button type="button" onClick={e => { e.stopPropagation(); selectIed(d.key); }}
                      className={`flex items-center gap-2 text-left ${active ? 'font-medium' : ''}`}>
                      {iedLabel(d, i)} {broken && <ErrorDot label="has fields to fix" />}
                    </button>
                  </td>
                  <td className="figures py-2 text-[12.5px] text-ink-2">{d.gooseFlow.gooseAppid || '—'}</td>
                  <td className="figures py-2 text-[12.5px] text-ink-2">{d.gooseFlow.ethDst || '—'}</td>
                  <td className={`py-2 text-[12.5px] text-ink-2 ${shared ? '' : 'figures'}`}>
                    {shared ? roleLabel(d.reaction.role) : d.gooseFlow.goID || '—'}
                  </td>
                  <td className="py-1 pr-2 text-right">
                    {several && (
                      <button type="button" aria-label={`Remove ${iedLabel(d, i)}`} title="Remove"
                        onClick={e => { e.stopPropagation(); update(x => removeIed(x, d.key)); }}
                        className="btn btn-ghost btn-icon h-7 w-7 text-muted hover:text-attack">
                        <IconX className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-8">
        {several && (
          <p className="-mb-3 text-[13px] text-muted">
            Editing <span className="figures font-medium text-ink">{iedLabel(ied, index)}</span>. Select another row to edit it.
          </p>
        )}
        <ErrorList errors={[
          ...errorsFor(issues, `${prefix}setupIED`).filter(e => !IDENTITY.concat(TIMING, COUNTERS).some(f => e.field === `${prefix}setupIED.${f.key}`)),
          ...issues.filter(e => e.field === `ieds[${index}]`),
        ]} />
        <FieldBlock title="Identity" help={BLOCK_HELP['ied.identity']}>{IDENTITY.map(field)}</FieldBlock>
        <FieldBlock title="Retransmission timing" help={BLOCK_HELP['ied.timing']}>{TIMING.map(field)}</FieldBlock>
        <FieldBlock title="Initial counters" help={BLOCK_HELP['ied.counters']}>{COUNTERS.map(field)}</FieldBlock>
      </div>

      {several && (
        <Callout>
          Each IED is generated on its own, with a seed derived from the run seed, and the datasets are merged by GOOSE
          timestamp with an <code>iedId</code> column. Consistency features (stDiff, sqDiff, timestampDiff…) compare each
          message with the previous one of the same IED.
        </Callout>
      )}
    </Section>
  );
}
