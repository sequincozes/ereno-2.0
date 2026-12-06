import { useId, type ReactNode } from 'react';
import { AlertTriangle as IconWarn, Info as IconInfo, OctagonAlert as IconError } from 'lucide-react';
import type { Help } from '../../content/help';

// Controlled inputs for the run editor. Every field is a row: label on the
// left, control on the right, and under the control either the validation
// error (from POST /api/runs) or the field's helper: one short line that is
// always visible and a "Learn more" for the long explanation.

type BaseProps = {
  label: string;
  /** Shown after the label in a lighter tone, e.g. "ms". */
  unit?: string;
  help?: Help;
  error?: string;
};

/** The short helper line plus its optional "Learn more". */
export function HelpText({ help, id, className = '' }: { help?: Help; id?: string; className?: string }) {
  if (!help) return null;
  return (
    <div id={id} className={`max-w-[62ch] text-[12.5px] leading-relaxed text-muted ${className}`}>
      <p>{help.short}</p>
      {help.long && (
        <details className="more mt-0.5">
          <summary>Learn more</summary>
          <p className="mt-1">{help.long}</p>
        </details>
      )}
    </div>
  );
}

/** One field row. `id` links the label, the control and its description. */
export function FieldRow({ id, label, unit, help, error, children, align = 'center' }: BaseProps & {
  id: string;
  children: ReactNode;
  align?: 'center' | 'start';
}) {
  return (
    <div className="grid gap-x-4 gap-y-1 md:grid-cols-[minmax(0,11.5rem)_minmax(0,1fr)]">
      <label htmlFor={id} className={`text-[13px] font-medium text-ink-2 md:pt-0 ${align === 'center' ? 'md:self-center' : 'md:pt-1.5'}`}>
        {label}{unit && <span className="ml-1 font-normal text-faint">{unit}</span>}
      </label>
      <div className="min-w-0">{children}</div>
      {(error || help) && (
        <div className="md:col-start-2">
          {error
            ? <p id={`${id}-note`} className="text-[12.5px] font-medium text-attack">{error}</p>
            : <HelpText id={`${id}-note`} help={help} />}
        </div>
      )}
    </div>
  );
}

const describe = (id: string, error?: string, help?: Help) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || help ? `${id}-note` : undefined,
});

export function TextField({ label, unit, help, error, value, onChange, placeholder, mono, wide }: BaseProps & {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  /** Identifiers are set in the mono face. */
  mono?: boolean;
  /** Long values (references, names) get the full width. */
  wide?: boolean;
}) {
  const id = useId();
  return (
    <FieldRow id={id} label={label} unit={unit} help={help} error={error}>
      <input type="text" className={`input ${mono ? 'figures' : ''} ${wide ? 'max-w-md' : 'max-w-60'}`} value={value}
        placeholder={placeholder} spellCheck={mono ? false : undefined} {...describe(id, error, help)}
        onChange={e => onChange(e.target.value)} />
    </FieldRow>
  );
}

export function NumberField({ label, unit, help, error, value, onChange, step, min, max }: BaseProps & {
  value: number;
  onChange: (v: number) => void;
  step?: number | 'any';
  min?: number;
  max?: number;
}) {
  const id = useId();
  return (
    <FieldRow id={id} label={label} unit={unit} help={help} error={error}>
      <NumberInput value={value} onChange={onChange} step={step} min={min} max={max} {...describe(id, error, help)} />
    </FieldRow>
  );
}

function NumberInput({ value, onChange, step, min, max, ...rest }: {
  id?: string;
  value: number;
  onChange: (v: number) => void;
  step?: number | 'any';
  min?: number;
  max?: number;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}) {
  return (
    <input type="number" className="input figures w-32" value={Number.isFinite(value) ? value : ''}
      step={step ?? 'any'} min={min} max={max} {...rest}
      onChange={e => onChange(e.target.value === '' ? Number.NaN : Number(e.target.value))} />
  );
}

/** A [min, max] pair drawn per event by the core. */
export function RangeField({ label, unit, help, error, min, max, onChange, step, lower, upper }: BaseProps & {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
  step?: number | 'any';
  lower?: number;
  upper?: number;
}) {
  const id = useId();
  const d = describe(id, error, help);
  return (
    <FieldRow id={id} label={label} unit={unit} help={help} error={error}>
      <div className="flex items-center gap-2 text-[12px] text-faint">
        <NumberInput {...d} aria-label={`${label}, minimum`} value={min} step={step} min={lower} max={upper}
          onChange={v => onChange(v, max)} />
        to
        <NumberInput aria-label={`${label}, maximum`} aria-invalid={d['aria-invalid']} value={max} step={step}
          min={lower} max={upper} onChange={v => onChange(min, v)} />
      </div>
    </FieldRow>
  );
}

export function SelectField<T extends string>({ label, unit, help, error, value, onChange, options, wide }: BaseProps & {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  wide?: boolean;
}) {
  const id = useId();
  return (
    <FieldRow id={id} label={label} unit={unit} help={help} error={error}>
      <select className={`input ${wide ? 'max-w-md' : 'max-w-60'}`} value={value} {...describe(id, error, help)}
        onChange={e => onChange(e.target.value as T)}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </FieldRow>
  );
}

/** An on/off setting, drawn as a switch. */
export function SwitchField({ label, help, error, checked, onChange }: BaseProps & {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <FieldRow id={id} label={label} help={help} error={error}>
      <button id={id} type="button" role="switch" aria-checked={checked}
        aria-describedby={error || help ? `${id}-note` : undefined} onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors duration-150 ${checked ? 'bg-ink' : 'bg-line-strong'}`}>
        <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-transform duration-150 ${checked ? 'translate-x-4' : ''}`} />
      </button>
    </FieldRow>
  );
}

/** An editor section: anchor for the index, number, title and the section's helper. */
export function Section({ id, number, title, help, children, aside }: {
  id: string;
  number: string;
  title: string;
  help?: Help;
  children: ReactNode;
  /** Controls on the right of the title (e.g. "Add IED"). */
  aside?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line pt-8 pb-10 first-of-type:border-t-0 first-of-type:pt-0">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <span className="figures text-[12px] text-faint">{number}</span>
          <h2 id={`${id}-title`} className="text-[20px] font-semibold tracking-[-0.015em]">{title}</h2>
          {help && <SectionIntro help={help} />}
        </div>
        {aside}
      </div>
      <div className="flex flex-col gap-8">{children}</div>
    </section>
  );
}

function SectionIntro({ help }: { help: Help }) {
  return (
    <div className="mt-1 max-w-[64ch] text-[14px] text-ink-2">
      <p>{help.short}</p>
      {help.long && (
        <details className="more mt-1">
          <summary>How this works</summary>
          <p className="mt-1 text-[13px] text-muted">{help.long}</p>
        </details>
      )}
    </div>
  );
}

/** A titled group of field rows inside a section. */
export function FieldBlock({ title, help, children }: { title: string; help?: Help; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-[14px] font-semibold">{title}</h3>
      {help && <HelpText help={help} className="mt-0.5" />}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </div>
  );
}

const TONE = {
  note: { box: 'border-line bg-subtle text-ink-2', icon: IconInfo, iconClass: 'text-muted' },
  warn: { box: 'border-[#ecd9a8] bg-warn-tint text-ink-2', icon: IconWarn, iconClass: 'text-warn' },
  error: { box: 'border-attack-mid bg-attack-tint text-ink', icon: IconError, iconClass: 'text-attack' },
} as const;

/** An inline notice. Errors name the problem; warnings explain a consequence. */
export function Callout({ tone = 'note', children, action }: {
  tone?: keyof typeof TONE;
  children: ReactNode;
  action?: ReactNode;
}) {
  const t = TONE[tone];
  const Icon = t.icon;
  return (
    <div role={tone === 'error' ? 'alert' : undefined}
      className={`flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-[13px] ${t.box}`}>
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${t.iconClass}`} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  );
}

/** Errors that belong to a section but to no single field. */
export function ErrorList({ errors }: { errors: { field: string; message: string }[] }) {
  if (errors.length === 0) return null;
  return (
    <Callout tone="error">
      <ul className="space-y-0.5">
        {errors.map(e => (
          <li key={e.field + e.message}>
            {e.message} <code className="ml-1 text-[11.5px] text-muted">{e.field}</code>
          </li>
        ))}
      </ul>
    </Callout>
  );
}
