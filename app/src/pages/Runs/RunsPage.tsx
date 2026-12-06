import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus as IconPlus } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import { Callout } from '../../components/common/Fields';
import { api } from '../../services/api';
import type { RunStatus } from '../../types/run';
import RunStateBadge from './RunStateBadge';
import StepMeter from './StepMeter';
import { isActive } from '../../run/runDraft';
import { formatTime } from '../../run/format';

export default function RunsPage() {
  const [runs, setRuns] = useState<RunStatus[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    let stopped = false;
    const load = async () => {
      try {
        const list = await api.listRuns();
        if (stopped) return;
        setRuns(list);
        setError(null);
        timer = window.setTimeout(load, list.some(r => isActive(r.state)) ? 2000 : 10000);
      } catch (e) {
        if (stopped) return;
        setError(e instanceof Error ? e.message : String(e));
        timer = window.setTimeout(load, 5000);
      }
    };
    load();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, []);

  return (
    <AppShell actions={<Link to="/new" className="btn btn-primary"><IconPlus className="h-4 w-4" aria-hidden /> New run</Link>}>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <header className="mb-6">
          <h1 className="text-[22px] font-semibold tracking-[-0.015em]">Runs</h1>
          <p className="mt-1 text-[14px] text-muted">Every dataset generation, newest first. Open one to follow it and download its files.</p>
        </header>

        {error && <div className="mb-4"><Callout tone="error">{error}</Callout></div>}
        {runs === null && !error && <p className="text-[13px] text-muted">Loading runs…</p>}
        {runs?.length === 0 && (
          <div className="rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
            <p className="font-medium">No runs yet</p>
            <p className="mt-1 text-[13px] text-muted">Configure a run and generate it; every run and its files are kept here.</p>
          </div>
        )}
        {runs && runs.length > 0 && (
          <>
          <ul className="flex flex-col gap-2 sm:hidden">
            {runs.map(r => (
              <li key={r.id}>
                <Link to={`/runs/${r.id}`} className="card block px-4 py-3 hover:bg-subtle">
                  <span className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{r.name || 'Untitled run'}</span>
                      <span className="figures block text-[11.5px] text-faint">{r.id}</span>
                    </span>
                    <RunStateBadge state={r.state} />
                  </span>
                  <StepMeter run={r} className="mt-2.5" />
                  <span className="figures mt-2 flex justify-between gap-3 text-[12px] text-muted">
                    <span>seed {r.randomSeed}</span>
                    <span>{formatTime(r.createdAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto rounded-lg border border-line sm:block">
            <table className="w-full min-w-[760px] text-[13.5px]">
              <thead>
                <tr className="border-b border-line bg-subtle text-left text-[12px] text-muted">
                  <th scope="col" className="px-4 py-2 font-medium">Run</th>
                  <th scope="col" className="px-4 py-2 font-medium">State</th>
                  <th scope="col" className="px-4 py-2 font-medium">Progress</th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">Seed</th>
                  <th scope="col" className="px-4 py-2 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {runs.map(r => (
                  <tr key={r.id} className="border-b border-line last:border-0 hover:bg-subtle/60">
                    <td className="px-4 py-2.5">
                      <Link to={`/runs/${r.id}`} className="font-medium hover:underline hover:underline-offset-2">{r.name || 'Untitled run'}</Link>
                      <span className="figures block text-[11.5px] text-faint">{r.id}</span>
                    </td>
                    <td className="px-4 py-2.5"><RunStateBadge state={r.state} /></td>
                    <td className="px-4 py-2.5">
                      <StepMeter run={r} className="w-40" />
                      <span className="mt-1 block max-w-xs truncate text-[12px] text-muted" title={r.error ?? r.step ?? undefined}>
                        {r.state === 'RUNNING' ? `${r.stepIndex} of ${r.stepCount} · ${r.step}` : r.state === 'SUCCEEDED' ? `${r.stepCount} steps` : r.error ?? ''}
                      </span>
                    </td>
                    <td className="figures px-4 py-2.5 text-right text-[12.5px]">{r.randomSeed}</td>
                    <td className="figures whitespace-nowrap px-4 py-2.5 text-[12px] text-muted">{formatTime(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </main>
    </AppShell>
  );
}
