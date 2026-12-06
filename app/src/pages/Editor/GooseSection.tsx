import { ErrorList, FieldBlock, Section, SwitchField, TextField } from '../../components/common/Fields';
import { ErrorDot } from '../../components/common/RunPlan';
import { useRunDraft } from '../../context/runDraftContext';
import { errorAt, errorsFor, iedLabel, updateIed } from '../../run/runDraft';
import { BLOCK_HELP, fieldHelp, SECTION_HELP } from '../../content/help';
import type { GooseFlow } from '../../types/run';

// 02 · GOOSE stream: the Ethernet and GOOSE header of the selected IED's stream.

type TextKey = 'goID' | 'ethSrc' | 'ethDst' | 'ethType' | 'gooseAppid' | 'TPID';
type FlagKey = 'ndsCom' | 'test' | 'cbstatus';

const GOCB: { key: TextKey; label: string }[] = [
  { key: 'goID', label: 'goID' },
  { key: 'gooseAppid', label: 'APPID' },
];
const ETHERNET: { key: TextKey; label: string }[] = [
  { key: 'ethSrc', label: 'Source MAC' },
  { key: 'ethDst', label: 'Destination MAC' },
  { key: 'ethType', label: 'EtherType' },
  { key: 'TPID', label: 'TPID' },
];
const FLAGS: { key: FlagKey; label: string }[] = [
  { key: 'ndsCom', label: 'ndsCom' },
  { key: 'test', label: 'Test' },
  { key: 'cbstatus', label: 'Initial cbStatus' },
];

export default function GooseSection() {
  const { draft, update, issues, selectedIed, selectIed } = useRunDraft();
  const index = Math.max(0, draft.ieds.findIndex(i => i.key === selectedIed));
  const ied = draft.ieds[index];
  const prefix = `ieds[${index}].`;
  const set = <K extends keyof GooseFlow>(key: K, value: GooseFlow[K]) =>
    update(d => updateIed(d, ied.key, i => ({ ...i, gooseFlow: { ...i.gooseFlow, [key]: value } })));
  const text = (f: { key: TextKey; label: string }) => (
    <TextField key={f.key} label={f.label} mono value={ied.gooseFlow[f.key]} help={fieldHelp(`goose.${f.key}`)}
      error={errorAt(issues, `${prefix}gooseFlow.${f.key}`)} onChange={v => set(f.key, v)} />
  );

  return (
    <Section id="goose" number="02" title="GOOSE stream" help={SECTION_HELP.goose}>
      {draft.ieds.length > 1 && (
        <div role="tablist" aria-label="Stream of IED" className="-mt-2 flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-[13px] font-medium text-ink-2">Stream of</span>
          {draft.ieds.map((d, i) => {
            const active = d.key === ied.key;
            const broken = errorsFor(issues, `ieds[${i}].gooseFlow`).length > 0;
            return (
              <button key={d.key} type="button" role="tab" aria-selected={active} onClick={() => selectIed(d.key)}
                className={`figures flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] transition-colors duration-150 ${
                  active ? 'border-ink bg-ink text-white' : 'border-line-strong text-ink-2 hover:border-ink'}`}>
                {iedLabel(d, i)} {broken && <ErrorDot />}
              </button>
            );
          })}
        </div>
      )}
      <ErrorList errors={errorsFor(issues, `${prefix}gooseFlow`).filter(e => !GOCB.concat(ETHERNET).some(f => e.field === `${prefix}gooseFlow.${f.key}`))} />
      <FieldBlock title="GOOSE control block" help={BLOCK_HELP['goose.gocb']}>{GOCB.map(text)}</FieldBlock>
      <FieldBlock title="Ethernet frame" help={BLOCK_HELP['goose.ethernet']}>{ETHERNET.map(text)}</FieldBlock>
      <FieldBlock title="Flags" help={BLOCK_HELP['goose.flags']}>
        {FLAGS.map(f => (
          <SwitchField key={f.key} label={f.label} checked={ied.gooseFlow[f.key]} help={fieldHelp(`goose.${f.key}`)}
            onChange={v => set(f.key, v)} />
        ))}
      </FieldBlock>
    </Section>
  );
}
