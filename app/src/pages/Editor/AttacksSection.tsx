import { useState } from 'react';
import { Plus as IconPlus } from 'lucide-react';
import { Callout, ErrorList, Section } from '../../components/common/Fields';
import { useRunDraft } from '../../context/runDraftContext';
import { newAttack } from '../../run/runDraft';
import { formatCount } from '../../run/format';
import { ATTACK_HELP, SECTION_HELP } from '../../content/help';
import AttackCard from './AttackCard';

// 04 · Attacks: one card per attack segment, added from the core's catalog.

export default function AttacksSection() {
  const { draft, update, issues, catalog } = useRunDraft();
  const templates = catalog?.attacks ?? [];
  const [selected, setSelected] = useState('');
  const chosen = selected || templates[0]?.id || '';
  const chosenTemplate = templates.find(t => t.id === chosen);

  const add = () => {
    if (chosenTemplate) update(d => ({ ...d, attacks: [...d.attacks, newAttack(chosenTemplate, d.ieds)] }));
  };

  const picker = (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor="attack-template" className="sr-only">Attack from the catalog</label>
      <select id="attack-template" className="input w-64" value={chosen} disabled={templates.length === 0}
        onChange={e => setSelected(e.target.value)}>
        {templates.length === 0 && <option value="">Loading the catalog…</option>}
        {templates.map(t => (
          <option key={t.id} value={t.id}>{t.uc} · {t.id.replace(/^uc\d+_/, '').replace(/_/g, ' ')}</option>
        ))}
      </select>
      <button type="button" className="btn" onClick={add} disabled={!chosenTemplate}>
        <IconPlus className="h-4 w-4" aria-hidden /> Add attack
      </button>
    </div>
  );

  return (
    <Section id="attacks" number="04" title="Attacks" help={SECTION_HELP.attacks} aside={picker}>
      {chosenTemplate && draft.attacks.length === 0 && (
        <p className="-mt-3 max-w-[64ch] text-[13px] text-muted">
          <span className="figures text-ink-2">{chosenTemplate.uc}</span>: {ATTACK_HELP[chosenTemplate.attackType]?.summary ?? chosenTemplate.description}
        </p>
      )}

      <ErrorList errors={issues.filter(e => e.field === 'attacks')} />

      {draft.ieds.length > 1 && draft.attacks.length > 0 && (
        <Callout tone="warn">
          When only some IEDs are attacked, identity columns (<code>iedId</code>, <code>goID</code>, MACs, APPID…) can give
          the label away: vary the targets, or leave those columns out when training.
        </Callout>
      )}

      {draft.attacks.length === 0 && templates.length > 0 && (
        <div className="rounded-lg border border-dashed border-line-strong px-6 py-10 text-center">
          <p className="font-medium">No attack segments yet</p>
          <p className="mx-auto mt-1 max-w-md text-[13px] text-muted">
            Pick an attack above and add it. Each one adds a labelled segment of{' '}
            <span className="figures">{formatCount(draft.datasetStructure.messagesPerSegment)}</span> rows to the IEDs it targets.
          </p>
        </div>
      )}

      {draft.attacks.map((a, i) => (
        <AttackCard
          key={a.key}
          index={i}
          attack={a}
          template={templates.find(t => t.id === a.templateId)}
          issues={issues}
          ieds={draft.ieds}
          onChange={config => update(d => ({ ...d, attacks: d.attacks.map(x => (x.key === a.key ? { ...x, config } : x)) }))}
          onTargetsChange={targets => update(d => ({ ...d, attacks: d.attacks.map(x => (x.key === a.key ? { ...x, targets } : x)) }))}
          onDuplicate={() => update(d => {
            const copy = { ...a, key: `${a.key}-copy-${Date.now().toString(36)}`, config: structuredClone(a.config) };
            const attacks = [...d.attacks];
            attacks.splice(i + 1, 0, copy);
            return { ...d, attacks };
          })}
          onRemove={() => update(d => ({ ...d, attacks: d.attacks.filter(x => x.key !== a.key) }))}
        />
      ))}
    </Section>
  );
}
