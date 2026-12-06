import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { iedLabel } from '../../run/runDraft';
import { classBalance, planRun, type RunSheetPlan } from '../../run/runSheet';
import { formatCount } from '../../run/format';
import type { Catalog, RunDraft } from '../../types/run';

// What a run will contain, drawn from its draft: the station-bus topology,
// one lane of segments per IED, the benign/attack balance and the segment
// table. Shared by the editor's plan column and the run page (read-only).
// Clicking an IED anywhere selects it everywhere (`selected` / `onSelect`).

type Selection = { selected?: string; onSelect?: (iedKey: string) => void };

/** Briefly marks its children whenever `value` changes. */
export function Readout({ value, children }: { value: string | number; children: ReactNode }) {
  const [seen, setSeen] = useState({ value, tick: 0 });
  if (seen.value !== value) setSeen({ value, tick: seen.tick + 1 });
  return <span key={seen.tick} className={seen.tick > 0 ? 'readout' : undefined}>{children}</span>;
}

export function ErrorDot({ className = '', label = 'has issues' }: { className?: string; label?: string }) {
  return <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-attack ${className}`} role="img" aria-label={label} />;
}

const pressable = (onSelect: (() => void) | undefined) => onSelect ? {
  role: 'button' as const,
  tabIndex: 0,
  onClick: onSelect,
  onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } },
} : {};

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, Math.max(1, max - 1))}…` : text);

/** Section heading inside the plan. */
export function PlanHeading({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-2 text-[12px] text-muted">
      <h3 className="font-medium text-ink-2">{children}</h3>
      {note && <span className="text-faint">{note}</span>}
    </div>
  );
}

// --- topology ------------------------------------------------------------------

/**
 * The station bus as one multicast line, each IED hanging from it with its
 * role (shared schedule) or APPID, and the attacks that target it underneath.
 * Up to four IEDs sit side by side; more are stacked along a vertical bus.
 */
export function Topology({ draft, catalog, plan = planRun(draft), selected, onSelect }: Selection & {
  draft: RunDraft;
  catalog?: Catalog | null;
  plan?: RunSheetPlan;
}) {
  const several = draft.ieds.length > 1;
  const shared = draft.benign.eventSchedule === 'shared';
  const roleLabel = (id: string) => catalog?.reactionRoles?.find(r => r.id === id)?.label ?? id;
  const nodes = draft.ieds.map((ied, i) => ({
    key: ied.key,
    name: iedLabel(ied, i),
    sub: shared ? roleLabel(ied.reaction.role) : ied.gooseFlow.gooseAppid,
    attacks: plan.lanes[i]?.segments.filter(s => s.kind === 'attack').map(s => s.code) ?? [],
  }));
  const orphans = several
    ? draft.attacks.filter(a => a.targets.length === 0).map(a => String(a.config.attackType ?? a.templateId).replace(/_/g, ' '))
    : [];
  const W = 330;
  const horizontal = nodes.length <= 4;

  const nodeBox = (n: typeof nodes[number], x: number, y: number, w: number, h: number, inline: boolean) => {
    const isSel = several && selected === n.key;
    const attacked = n.attacks.length > 0;
    const chars = Math.floor((w - 16) / 6.4);
    return (
      <g key={n.key} {...pressable(onSelect && (() => onSelect(n.key)))} aria-label={`${n.name}${attacked ? `, attacked by ${n.attacks.join(', ')}` : ''}`}
        aria-pressed={onSelect ? isSel : undefined} className={onSelect ? 'cursor-pointer outline-none [&:focus-visible>rect]:stroke-ink' : undefined}>
        <rect x={x} y={y} width={w} height={h} rx={5}
          className={isSel ? 'fill-subtle stroke-ink' : attacked ? 'fill-surface stroke-attack' : 'fill-surface stroke-line-strong'}
          strokeWidth={isSel ? 2 : attacked ? 1.5 : 1} />
        {inline ? (
          <text x={x + 9} y={y + h / 2 + 4} className="fill-ink text-[11px] font-medium">
            {clip(n.name, 16)}<tspan className="fill-muted text-[10px] font-normal" dx={8}>{clip(n.sub, 18)}</tspan>
          </text>
        ) : (
          <>
            <text x={x + 9} y={y + 17} className="fill-ink text-[11px] font-medium">{clip(n.name, chars)}</text>
            <text x={x + 9} y={y + 31} className="fill-muted text-[10px]">{clip(n.sub, chars + 2)}</text>
          </>
        )}
      </g>
    );
  };

  if (horizontal) {
    const gap = 10;
    const w = nodes.length === 1 ? 150 : (W - gap * (nodes.length - 1)) / nodes.length;
    const x0 = nodes.length === 1 ? (W - w) / 2 : 0;
    const orphanY = 118;
    const H = orphans.length ? orphanY + 22 : 112;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full font-sans" role="group" aria-label="Station bus topology">
        <text x={0} y={11} className="fill-faint text-[10px]">Station bus · GOOSE multicast</text>
        <line x1={0} y1={22} x2={W} y2={22} className="stroke-ink" strokeWidth={2} />
        {nodes.map((n, i) => {
          const x = x0 + i * (w + gap);
          const cx = x + w / 2;
          const chars = Math.floor((w - 4) / 6.2);
          return (
            <g key={n.key}>
              <line x1={cx} y1={22} x2={cx} y2={52} className="stroke-line-strong" />
              {nodeBox(n, x, 52, w, 40, false)}
              {n.attacks.length > 0 && (
                <text x={x + 9} y={107} className="fill-attack font-mono text-[10px]">{clip(n.attacks.join(' · '), chars)}</text>
              )}
            </g>
          );
        })}
        {orphans.length > 0 && <OrphanTags names={orphans} y={orphanY} />}
      </svg>
    );
  }

  const rowH = 34;
  const top = 26;
  const H = top + nodes.length * rowH + (orphans.length ? 30 : 4);
  const lastY = top + (nodes.length - 1) * rowH + 13;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full font-sans" role="group" aria-label="Station bus topology">
      <text x={0} y={11} className="fill-faint text-[10px]">Station bus · GOOSE multicast</text>
      <line x1={5} y1={18} x2={5} y2={lastY} className="stroke-ink" strokeWidth={2} />
      {nodes.map((n, i) => {
        const y = top + i * rowH;
        return (
          <g key={n.key}>
            <line x1={5} y1={y + 13} x2={20} y2={y + 13} className="stroke-line-strong" />
            {nodeBox(n, 20, y, 210, 26, true)}
            {n.attacks.length > 0 && (
              <text x={238} y={y + 17} className="fill-attack font-mono text-[10px]">{clip(n.attacks.join(' · '), 14)}</text>
            )}
          </g>
        );
      })}
      {orphans.length > 0 && <OrphanTags names={orphans} y={H - 22} />}
    </svg>
  );
}

function OrphanTags({ names, y }: { names: string[]; y: number }) {
  const text = clip(`${names.join(', ')}: no target IED`, 52);
  const w = Math.min(330, text.length * 5.9 + 16);
  return (
    <g>
      <rect x={330 - w} y={y} width={w} height={18} rx={4} className="fill-none stroke-attack" strokeDasharray="3 3" />
      <text x={330 - w + 8} y={y + 12.5} className="fill-attack font-mono text-[10px]">{text}</text>
    </g>
  );
}

// --- lanes ----------------------------------------------------------------------

/** One bar per IED: its segments in order, each as wide as its rows. */
export function SegmentLanes({ draft, plan = planRun(draft), selected, onSelect, issueKeys }: Selection & {
  draft: RunDraft;
  plan?: RunSheetPlan;
  /** IEDs with open issues. */
  issueKeys?: Set<string>;
}) {
  const several = draft.ieds.length > 1;
  const widest = Math.max(1, ...plan.lanes.map(l => l.messages));
  return (
    <div className="flex flex-col gap-2">
      {plan.lanes.map(lane => {
        const isSel = several && selected === lane.iedKey;
        return (
          <div key={lane.iedKey} {...pressable(onSelect && (() => onSelect(lane.iedKey)))}
            aria-pressed={onSelect ? isSel : undefined}
            aria-label={`${lane.name}: ${lane.segments.map(s => `${s.code} ${formatCount(s.messages)}`).join(', ') || 'no segments'}`}
            className={`grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-2 rounded-md px-1 py-0.5 ${onSelect ? 'cursor-pointer hover:bg-subtle' : ''} ${isSel ? 'bg-subtle' : ''}`}>
            <span className={`figures flex min-w-0 items-center gap-1.5 text-[11px] ${isSel ? 'font-medium text-ink' : 'text-muted'}`}>
              <span className="truncate">{lane.name}</span>
              {issueKeys?.has(lane.iedKey) && <ErrorDot />}
            </span>
            {lane.segments.length === 0 ? (
              <span className="h-3.5 rounded-[3px] border border-dashed border-line-strong" />
            ) : (
              <span className="flex h-3.5 gap-px overflow-hidden rounded-[3px]" style={{ width: `${Math.max(8, (lane.messages / widest) * 100)}%` }}>
                {lane.segments.map((s, k) => (
                  <span key={`${s.code}-${k}`} title={`${s.label} · ${formatCount(s.messages)} rows`}
                    className={s.kind === 'attack' ? 'bg-attack' : 'bg-benign-mid'} style={{ flex: `${Math.max(s.messages, 1)} 1 0` }} />
                ))}
              </span>
            )}
            <span className="figures text-right text-[11px] text-muted"><Readout value={lane.messages}>{formatCount(lane.messages)}</Readout></span>
          </div>
        );
      })}
    </div>
  );
}

export function LaneLegend({ shared }: { shared: boolean }) {
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 pl-1 text-[11px] text-muted">
      <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px] bg-benign-mid" />benign</span>
      <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-[2px] bg-attack" />attack</span>
      {shared && <span className="text-faint">faults follow one substation schedule, drawn at generation</span>}
    </div>
  );
}

// --- balance & table ------------------------------------------------------------

export function BalanceBar({ draft, plan = planRun(draft) }: { draft: RunDraft; plan?: RunSheetPlan }) {
  const b = classBalance(draft, plan);
  const total = b.benign + b.attack;
  const pct = (n: number) => (total ? Math.round((n / total) * 1000) / 10 : 0);
  return (
    <div>
      <div className="flex h-2 gap-px overflow-hidden rounded-full bg-subtle" role="img"
        aria-label={`${pct(b.benign)}% benign, ${pct(b.attack)}% attack`}>
        {b.benign > 0 && <span className="bg-benign-mid" style={{ flex: `${b.benign} 1 0` }} />}
        {b.attack > 0 && <span className="bg-attack" style={{ flex: `${b.attack} 1 0` }} />}
      </div>
      <div className="figures mt-1.5 flex justify-between text-[11.5px]">
        <span className="text-benign">benign {pct(b.benign)}%</span>
        <span className="text-attack">attack {pct(b.attack)}%</span>
      </div>
      <p className="mt-1 text-[11.5px] text-muted">
        {b.classes.length} {b.classes.length === 1 ? 'class' : 'classes'}: <span className="figures text-ink-2">{b.classes.join(', ') || '—'}</span>
      </p>
    </div>
  );
}

export function SegmentTable({ draft, plan = planRun(draft), selected }: { draft: RunDraft; plan?: RunSheetPlan; selected?: string }) {
  const several = draft.ieds.length > 1;
  return (
    <table className="w-full text-[12px]">
      <caption className="sr-only">Planned segments</caption>
      <thead>
        <tr className="border-b border-line text-left text-muted">
          <th scope="col" className="py-1.5 font-medium">Segment</th>
          {several && <th scope="col" className="py-1.5 font-medium">IED</th>}
          <th scope="col" className="py-1.5 text-right font-medium">Rows</th>
        </tr>
      </thead>
      <tbody>
        {plan.lanes.flatMap(lane => lane.segments.map((s, i) => (
          <tr key={`${lane.iedKey}-${s.code}-${i}`}
            className={`border-b border-line ${several && selected === lane.iedKey ? 'bg-subtle' : ''}`}>
            <td className="py-1.5 pr-2">
              <span className={`mr-1.5 inline-block h-2 w-2 rounded-[2px] ${s.kind === 'attack' ? 'bg-attack' : 'bg-benign-mid'}`} />
              <span className="figures mr-1 text-ink-2">{s.code}</span>
              <span className="text-muted">{s.kind === 'benign' ? `${draft.benign.faultProbability}% fault` : s.label}</span>
            </td>
            {several && <td className="figures max-w-[7rem] truncate py-1.5 pr-2 text-muted">{lane.name}</td>}
            <td className="figures py-1.5 text-right">{formatCount(s.messages)}</td>
          </tr>
        )))}
        {plan.messages === 0 && (
          <tr><td colSpan={3} className="py-2 text-muted">No segments yet: include the benign segment or add an attack.</td></tr>
        )}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colSpan={several ? 2 : 1} className="pt-2 text-left font-semibold">Total</th>
          <td className="figures pt-2 text-right font-semibold"><Readout value={plan.messages}>{formatCount(plan.messages)}</Readout></td>
        </tr>
      </tfoot>
    </table>
  );
}
