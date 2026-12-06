import { Callout, ErrorList, FieldBlock, NumberField, RangeField, Section, SelectField } from '../../components/common/Fields';
import { useRunDraft } from '../../context/runDraftContext';
import { errorAt, errorsFor, iedLabel, updateIed } from '../../run/runDraft';
import { BLOCK_HELP, fieldHelp, SECTION_HELP, type Help } from '../../content/help';
import type { Benign, EventSchedule, ReactionParam, SvStrategy } from '../../types/run';

// 03 · Benign traffic: the legitimate GOOSE pool, the fault schedule (and, when
// it is shared, the substation timings and each IED's reaction) and the SV
// stream the GOOSE events follow.

const KNOWN = new Set(['numberOfMessages', 'faultProbability', 'eventSchedule', 'electricalSources', 'svStrategy', 'svSamplesPerGoose']);

/** A catalog parameter's helper: the written one if any, always ending with the catalog's source. */
function paramHelp(id: string, param: ReactionParam): Help {
  const written = fieldHelp(id);
  const source = param.source ? `Source: ${param.source}` : '';
  if (!written) return { short: param.source || param.label };
  return { short: written.short, long: [written.long, source].filter(Boolean).join(' ') || undefined };
}

function ParamField({ id, param, value, onChange, error }: {
  id: string;
  param: ReactionParam;
  value: number[] | undefined;
  onChange: (v: number[]) => void;
  error?: string;
}) {
  const [lo, hi] = value && value.length ? [value[0], value[value.length - 1]] : [param.defaults[0], param.defaults[1] ?? param.defaults[0]];
  const unit = param.unit === 'probability' ? undefined : param.unit;
  const step = param.unit === 'probability' ? 0.01 : 'any';
  const help = paramHelp(id, param);
  if (!param.range) {
    return <NumberField label={param.label} unit={unit} value={lo} step={step} min={param.lower} max={param.upper}
      help={help} error={error} onChange={v => onChange([v])} />;
  }
  return <RangeField label={param.label} unit={unit} min={lo} max={hi} step={step} lower={param.lower} upper={param.upper}
    help={help} error={error} onChange={(a, b) => onChange([a, b])} />;
}

export default function BenignSection() {
  const { draft, update, issues, catalog } = useRunDraft();
  const b = draft.benign;
  const set = <K extends keyof Benign>(key: K, value: Benign[K]) =>
    update(d => ({ ...d, benign: { ...d.benign, [key]: value } }));
  const resolutions = catalog?.electricalSources.length ? catalog.electricalSources : [b.electricalSources];
  const roles = catalog?.reactionRoles ?? [];
  const substation = catalog?.substationParams ?? [];
  const loose = errorsFor(issues, 'benign').filter(e => {
    const key = e.field.split('.')[1];
    return !key || (!KNOWN.has(key) && key !== 'substation');
  });

  return (
    <Section id="benign" number="03" title="Benign traffic" help={SECTION_HELP.benign}>
      <ErrorList errors={loose} />
      <FieldBlock title="GOOSE traffic" help={BLOCK_HELP['benign.traffic']}>
        <NumberField label="GOOSE messages" step={1} min={1} value={b.numberOfMessages} help={fieldHelp('benign.numberOfMessages')}
          error={errorAt(issues, 'benign.numberOfMessages')} onChange={v => set('numberOfMessages', v)} />
        <NumberField label="Fault probability" unit="%" step={1} min={0} max={100} value={b.faultProbability}
          help={fieldHelp('benign.faultProbability')}
          error={errorAt(issues, 'benign.faultProbability')} onChange={v => set('faultProbability', v)} />
        <SelectField<EventSchedule> label="Fault schedule" value={b.eventSchedule} wide help={fieldHelp('benign.eventSchedule')}
          error={errorAt(issues, 'benign.eventSchedule')}
          options={[
            { value: 'independent', label: 'Independent per IED (legacy)' },
            { value: 'shared', label: 'Shared by the substation' },
          ]}
          onChange={v => set('eventSchedule', v)} />
      </FieldBlock>

      {b.eventSchedule === 'shared' && (roles.length === 0 ? (
        <Callout tone="warn">
          This backend does not list IED reaction roles yet; every IED will react like the original ERENO IED.
        </Callout>
      ) : (
        <>
          <FieldBlock title="Substation" help={BLOCK_HELP['benign.substation']}>
            {substation.map(p => (
              <ParamField key={p.key} id={`substation.${p.key}`} param={p} value={b.substation[p.key]}
                error={errorAt(issues, `benign.substation.${p.key}`)}
                onChange={v => update(d => ({ ...d, benign: { ...d.benign, substation: { ...d.benign.substation, [p.key]: v } } }))} />
            ))}
          </FieldBlock>
          <FieldBlock title="IED reactions" help={BLOCK_HELP['benign.reactions']}>
            {draft.ieds.map((ied, i) => {
              const role = roles.find(r => r.id === ied.reaction.role);
              const path = `ieds[${i}].reaction`; // the UI always sends the ieds[] shape
              return (
                <div key={ied.key} className="flex flex-col gap-4 border-l-2 border-line pl-4">
                  <SelectField<string> label={iedLabel(ied, i)} value={ied.reaction.role} wide
                    error={errorAt(issues, `${path}.role`)}
                    help={role ? { short: `${role.signal}: ${role.description}`, long: fieldHelp('ied.role')?.long } : fieldHelp('ied.role')}
                    options={roles.map(r => ({ value: r.id, label: r.label }))}
                    onChange={v => update(d => updateIed(d, ied.key, x => ({ ...x, reaction: { role: v, params: {} } })))} />
                  {role?.params.map(p => (
                    <ParamField key={p.key} id={`reaction.${p.key}`} param={p} value={ied.reaction.params[p.key]}
                      error={errorAt(issues, `${path}.params.${p.key}`)}
                      onChange={v => update(d => updateIed(d, ied.key, x => ({
                        ...x, reaction: { ...x.reaction, params: { ...x.reaction.params, [p.key]: v } },
                      })))} />
                  ))}
                </div>
              );
            })}
          </FieldBlock>
        </>
      ))}

      <FieldBlock title="Sampled Values" help={BLOCK_HELP['benign.sv']}>
        <SelectField<string> label="Electrical sources" value={b.electricalSources} help={fieldHelp('benign.electricalSources')}
          error={errorAt(issues, 'benign.electricalSources')}
          options={resolutions.map(r => ({ value: r, label: r }))}
          onChange={v => set('electricalSources', v)} />
        <SelectField<SvStrategy> label="SV strategy" value={b.svStrategy} help={fieldHelp('benign.svStrategy')}
          error={errorAt(issues, 'benign.svStrategy')}
          options={[
            { value: 'DECIMATED', label: 'Decimated' },
            { value: 'UPSTREAM_FAITHFUL', label: 'Upstream faithful' },
          ]}
          onChange={v => set('svStrategy', v)} />
        {b.svStrategy === 'DECIMATED' && (
          <NumberField label="SV samples per GOOSE" step={1} min={80} value={b.svSamplesPerGoose}
            help={fieldHelp('benign.svSamplesPerGoose')}
            error={errorAt(issues, 'benign.svSamplesPerGoose')} onChange={v => set('svSamplesPerGoose', v)} />
        )}
      </FieldBlock>
    </Section>
  );
}
