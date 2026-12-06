import type { RunState } from '../../types/run';

const STYLE: Record<RunState, string> = {
  QUEUED: 'border-line-strong text-muted',
  RUNNING: 'border-line-strong text-ink',
  SUCCEEDED: 'border-[#bcdcc7] bg-ok-tint text-ok',
  FAILED: 'border-attack-mid bg-attack-tint text-attack',
  CANCELLED: 'border-[#ecd9a8] bg-warn-tint text-warn',
};

const LABEL: Record<RunState, string> = {
  QUEUED: 'Queued',
  RUNNING: 'Running',
  SUCCEEDED: 'Done',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
};

export default function RunStateBadge({ state }: { state: RunState }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[12px] font-medium ${STYLE[state]}`}>
      {state === 'RUNNING' && <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-fault" aria-hidden />}
      {LABEL[state]}
    </span>
  );
}
