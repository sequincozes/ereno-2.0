import { useId, useState } from 'react';
import { Copy as IconCopy, Trash2 as IconTrash } from 'lucide-react';
import { FieldRow, HelpText, NumberField, RangeField, SelectField, SwitchField, TextField } from '../../components/common/Fields';
import { ErrorDot } from '../../components/common/RunPlan';
import { humanize, iedLabel, isMetaKey, isRange, optionsFor } from '../../run/runDraft';
import { attackCode } from '../../run/runSheet';
import { ATTACK_HELP, attackParamHelp } from '../../content/help';
import type { CatalogAttack, DraftAttack, DraftIed, FieldError, JsonObject, JsonValue } from '../../types/run';

// One attack segment: what it does, the IEDs it runs on and its parameters.
// Parameters are rendered from the core's template (config/attacks/*.json),
// so a new key there shows up here unchanged; its helper comes from
// content/help.ts when one is written. uc11's `rules` is edited as JSON.

const HIDDEN = new Set(['attackType', 'description', 'comment', 'enabled']);

type Props = {
  index: number;
  attack: DraftAttack;
  template?: CatalogAttack;
  issues: FieldError[];
  ieds: DraftIed[];
  onChange: (config: JsonObject) => void;
  onTargetsChange: (targets: string[]) => void;
  onDuplicate: () => void;
  onRemove: () => void;
};

function setIn(obj: JsonObject, path: string[], value: JsonValue): JsonObject {
  const [head, ...rest] = path;
  if (rest.length === 0) return { ...obj, [head]: value };
  const child = obj[head];
  return { ...obj, [head]: setIn((child && typeof child === 'object' && !Array.isArray(child) ? child : {}) as JsonObject, rest, value) };
}

/** "delayMs" -> ["Delay", "ms"]: the unit goes next to the label, not inside it. */
function labelAndUnit(key: string): [string, string | undefined] {
  const m = humanize(key).match(/^(.*) \((ms|s)\)$/);
  return m ? [m[1], m[2]] : [humanize(key), undefined];
}

export default function AttackCard({ index, attack, template, issues, ieds, onChange, onTargetsChange, onDuplicate, onRemove }: Props) {
  const type = String(attack.config.attackType ?? '');
  const base = `attacks[${index}].config`;
  const err = (path: string[]) => issues.find(e => e.field === `${base}.${path.join('.')}`)?.message;
  const set = (path: string[], value: JsonValue) => onChange(setIn(attack.config, path, value));
  const help = ATTACK_HELP[type];
  const summary = help?.summary ?? template?.description ?? (typeof attack.config.description === 'string' ? attack.config.description : null);
  const targetError = issues.filter(e => e.field === `attacks[${index}].targets`).map(e => e.message).join(' · ') || undefined;
  const hasIssues = issues.some(e => e.field.startsWith(`attacks[${index}]`));

  const entries = (obj: JsonObject, path: string[]) =>
    Object.entries(obj)
      .filter(([k]) => !(path.length === 0 && HIDDEN.has(k)) && !isMetaKey(k))
      .map(([k, v]) => value(k, v, [...path, k]));

  const childError = (path: string[]) =>
    issues.filter(e => e.field.startsWith(`${base}.${path.join('.')}.`)).map(e => `${e.field.slice(base.length + 1)}: ${e.message}`).join(' · ') || undefined;

  const value = (key: string, v: JsonValue, path: string[]) => {
    const id = path.join('.');
    const h = attackParamHelp(type, id);
    const [label, unit] = labelAndUnit(key);
    if (path.length === 1 && key === 'rules' && type === 'programmable') {
      return <RulesEditor key={id} value={v} error={err(path) ?? childError(path)} onChange={x => set(path, x)} />;
    }
    if (typeof v === 'number') {
      return <NumberField key={id} label={label} unit={unit} value={v} help={h} error={err(path)} onChange={x => set(path, x)} />;
    }
    if (typeof v === 'boolean') {
      return <SwitchField key={id} label={label} checked={v} help={h} error={err(path)} onChange={x => set(path, x)} />;
    }
    const options = path.length === 1 ? optionsFor(template?.template ?? attack.config, key) : undefined;
    if (typeof v === 'string' && options) {
      const list = options.includes(v) ? options : [v, ...options];
      return <SelectField<string> key={id} label={label} value={v} help={h} error={err(path)}
        options={list.map(o => ({ value: o, label: o }))} onChange={x => set(path, x)} />;
    }
    if (typeof v === 'string') {
      return <TextField key={id} label={label} unit={unit} value={v} help={h} error={err(path)} onChange={x => set(path, x)} />;
    }
    if (Array.isArray(v)) {
      return <TextField key={id} label={label} unit={unit} mono value={v.join(', ')}
        help={h ?? { short: 'Comma-separated numbers.' }} error={err(path)}
        onChange={x => set(path, x.split(',').map(s => s.trim()).filter(s => s !== '').map(Number).filter(Number.isFinite))} />;
    }
    if (v && typeof v === 'object' && isRange(v)) {
      return <RangeField key={id} label={label} unit={unit} min={v.min} max={v.max} help={h}
        error={err([...path, 'min']) ?? err([...path, 'max']) ?? err(path)}
        onChange={(a, b) => set(path, { ...v, min: a, max: b })} />;
    }
    if (v && typeof v === 'object') {
      return (
        <div key={id} role="group" aria-label={label} className="flex flex-col gap-4 border-l-2 border-line pl-4">
          <div>
            <h4 className="text-[13px] font-semibold text-ink-2">{label}{unit && <span className="ml-1 font-normal text-faint">{unit}</span>}</h4>
            {h && <HelpText help={h} className="mt-0.5" />}
          </div>
          {entries(v as JsonObject, path)}
        </div>
      );
    }
    return null;
  };

  return (
    <article aria-labelledby={`attack-${attack.key}`} className={`card p-5 ${hasIssues ? 'border-attack-mid' : ''}`}>
      <header className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={`attack-${attack.key}`} className="text-[16px] font-semibold capitalize">{type.replace(/_/g, ' ') || attack.templateId}</h3>
            <span className="figures rounded border border-line-strong px-1.5 text-[11.5px] text-muted">{attackCode(attack.templateId, type)}</span>
            <span className="figures rounded border border-line-strong px-1.5 text-[11.5px] text-muted" title="Class label">{type}</span>
            {hasIssues && <ErrorDot />}
          </div>
          {summary && <p className="mt-1 max-w-[68ch] text-[13.5px] text-muted">{summary}</p>}
          {help?.long && (
            <details className="more mt-1 max-w-[68ch] text-[13px] text-muted">
              <summary>What a detector should pick up</summary>
              <p className="mt-1">{help.long}</p>
            </details>
          )}
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={onDuplicate} aria-label="Duplicate attack" title="Duplicate" className="btn btn-ghost btn-icon">
            <IconCopy className="h-4 w-4" aria-hidden />
          </button>
          <button type="button" onClick={onRemove} aria-label="Remove attack" title="Remove" className="btn btn-ghost btn-icon hover:text-attack">
            <IconTrash className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </header>

      <div className="mt-5 flex flex-col gap-4">
        {err(['attackType']) && <p className="text-[13px] font-medium text-attack">{err(['attackType'])}</p>}
        {ieds.length > 1 && <TargetPicker ieds={ieds} targets={attack.targets} error={targetError} onChange={onTargetsChange} />}
        {entries(attack.config, [])}
      </div>
    </article>
  );
}

/** The IEDs the attack runs on: one labelled segment in each chosen IED's stream. */
function TargetPicker({ ieds, targets, error, onChange }: {
  ieds: DraftIed[];
  targets: string[];
  error?: string;
  onChange: (targets: string[]) => void;
}) {
  const id = useId();
  const toggle = (key: string, on: boolean) =>
    onChange(on ? ieds.filter(i => i.key === key || targets.includes(i.key)).map(i => i.key) : targets.filter(t => t !== key));
  return (
    <FieldRow id={id} label="Target IEDs" error={error}
      help={{ short: 'The attack adds its segment to each IED you pick; the others keep benign traffic only.' }}>
      <div id={id} role="group" aria-label="Target IEDs" className="flex flex-wrap gap-1.5">
        {ieds.map((ied, i) => {
          const on = targets.includes(ied.key);
          return (
            <label key={ied.key} className={`figures flex h-7 cursor-pointer items-center rounded-full border px-3 text-[12px] transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
              on ? 'border-attack bg-attack-tint text-attack' : error ? 'border-attack-mid text-ink-2 hover:border-attack' : 'border-line-strong text-ink-2 hover:border-ink'}`}>
              <input type="checkbox" className="sr-only" checked={on} onChange={e => toggle(ied.key, e.target.checked)} />
              {iedLabel(ied, i)}
            </label>
          );
        })}
      </div>
    </FieldRow>
  );
}

function RulesEditor({ value, error, onChange }: { value: JsonValue; error?: string; onChange: (v: JsonValue) => void }) {
  const id = useId();
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [parseError, setParseError] = useState<string | null>(null);
  const shown = parseError ? `Invalid JSON: ${parseError}` : error;
  return (
    <FieldRow id={id} label="Rules" unit="JSON" align="start" error={shown}
      help={{
        short: 'Rule slots applied in key order to the copied GOOSE frames.',
        long: 'Each slot is {"r0": {op, field, value, fraction, when}}. ops: set, add, scale, drop, duplicate. fields: cbStatus, stNum, sqNum, gooseTimeAllowedtoLive, confRev, t, timestamp (t and timestamp in seconds, add only). when.cmp: always, eq, ne, gt, lt, gte, lte.',
      }}>
      <textarea id={id} aria-invalid={shown ? true : undefined} aria-describedby={`${id}-note`}
        className="input h-auto min-h-56 py-2 font-mono text-[12px] leading-relaxed" spellCheck={false} value={text}
        onChange={e => {
          setText(e.target.value);
          try {
            const parsed = JSON.parse(e.target.value) as JsonValue;
            setParseError(null);
            onChange(parsed);
          } catch (ex) {
            setParseError((ex as Error).message);
          }
        }} />
    </FieldRow>
  );
}
