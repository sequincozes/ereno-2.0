import { RotateCcw as IconReset } from 'lucide-react';
import { ErrorList, FieldBlock, NumberField, Section, SelectField, SwitchField, TextField } from '../../components/common/Fields';
import { useRunDraft } from '../../context/runDraftContext';
import { errorAt, stepForField } from '../../run/runDraft';
import { BLOCK_HELP, fieldHelp, SECTION_HELP } from '../../content/help';
import type { DatasetStructure, OutputFormat } from '../../types/run';

// 05 · Output: the file (name, seed, format) and how it is cut into labelled segments.

const OWN = new Set(['name', 'randomSeed', 'output.format', 'datasetStructure.messagesPerSegment', 'datasetStructure.benignMessagesPerSegment']);

export default function OutputSection() {
  const { draft, update, issues, reset } = useRunDraft();
  const ds = draft.datasetStructure;
  const setDs = <K extends keyof DatasetStructure>(key: K, value: DatasetStructure[K]) =>
    update(d => ({ ...d, datasetStructure: { ...d.datasetStructure, [key]: value } }));

  return (
    <Section id="output" number="05" title="Output" help={SECTION_HELP.output}>
      <ErrorList errors={issues.filter(e => stepForField(e.field) === 'generate' && !OWN.has(e.field))} />
      <FieldBlock title="File" help={BLOCK_HELP['output.file']}>
        <TextField label="Dataset name" value={draft.name} wide placeholder="e.g. replay_vs_grayhole" help={fieldHelp('output.name')}
          error={errorAt(issues, 'name')} onChange={v => update(d => ({ ...d, name: v }))} />
        <NumberField label="Random seed" step={1} value={draft.randomSeed} help={fieldHelp('output.randomSeed')}
          error={errorAt(issues, 'randomSeed')} onChange={v => update(d => ({ ...d, randomSeed: v }))} />
        <SelectField<OutputFormat> label="Format" value={draft.format} help={fieldHelp('output.format')}
          error={errorAt(issues, 'output.format')}
          options={[{ value: 'csv', label: 'CSV' }, { value: 'arff', label: 'ARFF (Weka)' }]}
          onChange={v => update(d => ({ ...d, format: v }))} />
      </FieldBlock>

      <FieldBlock title="Segments" help={BLOCK_HELP['output.segments']}>
        <NumberField label="Rows per attack segment" step={1} min={1} value={ds.messagesPerSegment}
          help={fieldHelp('structure.messagesPerSegment')}
          error={errorAt(issues, 'datasetStructure.messagesPerSegment')} onChange={v => setDs('messagesPerSegment', v)} />
        <NumberField label="Benign segment size" step={1} min={0} value={ds.benignMessagesPerSegment}
          help={fieldHelp('structure.benignMessagesPerSegment')}
          error={errorAt(issues, 'datasetStructure.benignMessagesPerSegment')} onChange={v => setDs('benignMessagesPerSegment', v)} />
        <SwitchField label="Include benign segment" checked={ds.includeBenignSegment} help={fieldHelp('structure.includeBenignSegment')}
          onChange={v => setDs('includeBenignSegment', v)} />
        <SwitchField label="Shuffle segments" checked={ds.shuffleSegments} help={fieldHelp('structure.shuffleSegments')}
          onChange={v => setDs('shuffleSegments', v)} />
        <SwitchField label="Binary labels" checked={ds.binaryClassification} help={fieldHelp('structure.binaryClassification')}
          onChange={v => setDs('binaryClassification', v)} />
      </FieldBlock>

      <div>
        <button type="button" className="btn btn-ghost btn-sm -ml-2 text-muted" onClick={() => {
          if (window.confirm('Reset the whole run to the default values?')) reset();
        }}>
          <IconReset className="h-3.5 w-3.5" aria-hidden /> Reset the run to defaults
        </button>
      </div>
    </Section>
  );
}
