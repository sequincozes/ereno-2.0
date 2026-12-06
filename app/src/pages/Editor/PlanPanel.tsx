import { useRunDraft } from '../../context/runDraftContext';
import { planRun } from '../../run/runSheet';
import { errorsFor } from '../../run/runDraft';
import { formatCount } from '../../run/format';
import { BalanceBar, LaneLegend, PlanHeading, Readout, SegmentLanes, SegmentTable, Topology } from '../../components/common/RunPlan';
import { goToSection, sectionForField } from '../../components/layout/sections';

// The editor's right column: what the run will contain, redrawn on every
// edit. Clicking an IED in the topology or the lanes selects it in the
// IED and GOOSE sections too.

export default function PlanPanel() {
  const { draft, catalog, issues, selectedIed, selectIed } = useRunDraft();
  const plan = planRun(draft);
  const several = draft.ieds.length > 1;
  const shared = draft.benign.eventSchedule === 'shared';
  const b = draft.benign;
  const issueKeys = new Set(draft.ieds.filter((_, i) => errorsFor(issues, `ieds[${i}]`).length > 0).map(i => i.key));
  const select = several ? selectIed : undefined;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-[14px] font-semibold">Run plan</h2>
          <span className="flex items-center gap-1.5 text-[11.5px] text-faint">
            <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden />updates as you edit
          </span>
        </div>
        <p className="mt-0.5 truncate text-[13px] text-muted">{draft.name.trim() || 'Untitled run'}</p>
        <p className="figures mt-0.5 text-[11.5px] text-faint">
          seed {Number.isFinite(draft.randomSeed) ? draft.randomSeed : '—'} · {draft.format} · {shared ? 'shared' : 'independent'} faults
        </p>
      </div>

      <dl className="grid grid-cols-3 rounded-lg border border-line">
        {([
          ['IEDs', draft.ieds.length],
          ['rows', plan.messages],
          ['attacks', draft.attacks.length],
        ] as [string, number][]).map(([k, v], i) => (
          <div key={k} className={`px-3 py-2.5 ${i ? 'border-l border-line' : ''}`}>
            <dd className="figures text-[17px] font-medium leading-tight"><Readout value={v}>{formatCount(v)}</Readout></dd>
            <dt className="text-[11.5px] text-muted">{k}</dt>
          </div>
        ))}
      </dl>

      <section aria-label="Class balance">
        <PlanHeading>Class balance</PlanHeading>
        <BalanceBar draft={draft} plan={plan} />
      </section>

      <section aria-label="Topology">
        <PlanHeading note={several ? 'click an IED' : undefined}>Topology</PlanHeading>
        <Topology draft={draft} catalog={catalog} plan={plan} selected={selectedIed} onSelect={select} />
      </section>

      <section aria-label="Rows per IED">
        <PlanHeading note="in segment order">Rows per IED</PlanHeading>
        <SegmentLanes draft={draft} plan={plan} selected={selectedIed} onSelect={select} issueKeys={issueKeys} />
        <LaneLegend shared={shared} />
      </section>

      <section aria-label="Segments">
        <SegmentTable draft={draft} plan={plan} selected={selectedIed} />
        <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
          Benign pool: <span className="figures text-ink-2">{formatCount(b.numberOfMessages)}</span> GOOSE from{' '}
          <span className="figures text-ink-2">{b.electricalSources}</span>,{' '}
          {b.svStrategy === 'DECIMATED' ? `${b.svSamplesPerGoose} SV samples per GOOSE` : 'every SV sample'}.
          {several && ' IED datasets are merged by GOOSE timestamp, with an iedId column before the class.'}
        </p>
      </section>

      {issues.length > 0 && (
        <section aria-label="Issues" className="rounded-lg border border-attack-mid bg-attack-tint p-3 text-[12.5px]">
          <h3 className="font-semibold text-attack">
            {issues.length} {issues.length === 1 ? 'issue blocks' : 'issues block'} generation
          </h3>
          <ul className="mt-1.5 space-y-1">
            {issues.slice(0, 8).map(e => {
              const section = sectionForField(e.field);
              const iedIndex = e.field.match(/^ieds\[(\d+)\]/)?.[1];
              const ied = iedIndex === undefined ? undefined : draft.ieds[Number(iedIndex)];
              const attackIndex = e.field.match(/^attacks\[(\d+)\]/)?.[1];
              const where = ied ? plan.lanes[Number(iedIndex)]?.name
                : attackIndex !== undefined ? String(draft.attacks[Number(attackIndex)]?.config.attackType ?? '').replace(/_/g, ' ') : undefined;
              return (
                <li key={e.field + e.message}>
                  <button type="button" className="text-left underline decoration-attack-mid underline-offset-2 hover:decoration-attack"
                    onClick={() => { if (ied) selectIed(ied.key); goToSection(section.id); }}>
                    <span className="font-medium">{section.title}{where ? ` · ${where}` : ''}</span>
                  </button>
                  <span className="text-ink-2">: {e.message}</span>
                </li>
              );
            })}
            {issues.length > 8 && <li className="text-muted">and {issues.length - 8} more</li>}
          </ul>
        </section>
      )}
    </div>
  );
}
