import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download as IconExport, Play as IconPlay, Upload as IconImport } from 'lucide-react';
import AppShell from '../../components/layout/AppShell';
import { Callout } from '../../components/common/Fields';
import { ErrorDot } from '../../components/common/RunPlan';
import { goToSection, SECTIONS, sectionForField } from '../../components/layout/sections';
import { useRunDraft } from '../../context/runDraftContext';
import { api, ApiError } from '../../services/api';
import { buildRunSpec, draftFromSpec, normalizeDraft } from '../../run/runDraft';
import { formatCount } from '../../run/format';
import { planRun } from '../../run/runSheet';
import type { SectionId } from '../../content/help';
import type { RunDraft, RunSpec } from '../../types/run';
import IedsSection from './IedsSection';
import GooseSection from './GooseSection';
import BenignSection from './BenignSection';
import AttacksSection from './AttacksSection';
import OutputSection from './OutputSection';
import PlanPanel from './PlanPanel';
import PresetMenu from './PresetMenu';

// The run editor: one page with the five sections, an index that follows the
// scroll, and the run plan beside them. The draft itself lives in
// RunDraftContext; this page only lays it out, imports and exports the spec
// and submits it.

/** The section whose heading was passed last while scrolling. */
function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>(SECTIONS[0].id);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      let current = SECTIONS[0].id;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 120) current = s.id;
      }
      // At the very bottom the last section is the one being read.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = SECTIONS[SECTIONS.length - 1].id;
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, []);
  return active;
}

function summaryOf(id: SectionId, draft: RunDraft): string {
  switch (id) {
    case 'ieds': return `${draft.ieds.length} ${draft.ieds.length === 1 ? 'IED' : 'IEDs'}`;
    case 'goose': return draft.ieds.length === 1 ? `APPID ${draft.ieds[0].gooseFlow.gooseAppid}` : `${draft.ieds.length} streams`;
    case 'benign': return `${formatCount(draft.benign.numberOfMessages)} GOOSE · ${draft.benign.eventSchedule} faults`;
    case 'attacks': return draft.attacks.length === 0 ? 'none yet' : `${draft.attacks.length} ${draft.attacks.length === 1 ? 'attack' : 'attacks'}`;
    case 'output': return `${draft.format.toUpperCase()} · seed ${Number.isFinite(draft.randomSeed) ? draft.randomSeed : '—'}`;
  }
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export default function EditorPage() {
  const { draft, catalog, catalogError, reloadCatalog, issues, setErrors, replace } = useRunDraft();
  const navigate = useNavigate();
  const active = useActiveSection();
  const fileInput = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ tone: 'note' | 'error'; text: string } | null>(null);
  const sectionsWithIssues = new Set(issues.map(e => sectionForField(e.field).id));
  const onStatus = useCallback((text: string) => setMessage({ tone: 'note', text }), []);

  // A link such as /new#attacks opens on that section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (SECTIONS.some(s => s.id === id)) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const generate = async () => {
    if (issues.length > 0) {
      goToSection(sectionForField(issues[0].field).id);
      return;
    }
    setSubmitting(true);
    setMessage(null);
    try {
      const run = await api.createRun(buildRunSpec(draft));
      setErrors([]);
      navigate(`/runs/${run.id}`);
    } catch (e) {
      if (e instanceof ApiError && e.fieldErrors.length > 0) {
        setErrors(e.fieldErrors);
        setMessage({ tone: 'error', text: 'The backend asked for some fields to be fixed; they are marked in the index and listed in the run plan.' });
        goToSection(sectionForField(e.fieldErrors[0].field).id);
      } else {
        setMessage({ tone: 'error', text: e instanceof Error ? e.message : String(e) });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const exportSpec = () => {
    const name = (draft.name.trim() || 'ereno-run').replace(/[^\w.-]+/g, '_');
    download(`${name}.spec.json`, `${JSON.stringify(buildRunSpec(draft), null, 2)}\n`);
  };

  const importSpec = async (file: File) => {
    try {
      const raw = JSON.parse(await file.text()) as Record<string, unknown>;
      // A run spec (exported here or a run's spec.json) has output/benign; anything else is read as a saved draft.
      const next = raw && typeof raw === 'object' && 'output' in raw && 'benign' in raw
        ? draftFromSpec(raw as unknown as RunSpec, catalog)
        : normalizeDraft(raw);
      replace(next);
      setMessage({ tone: 'note', text: `Loaded ${file.name}. Check the run plan before generating.` });
    } catch (e) {
      setMessage({ tone: 'error', text: `Could not read ${file.name}: ${e instanceof Error ? e.message : String(e)}` });
    }
  };

  const actions = (
    <>
      <PresetMenu onStatus={onStatus} />
      <button type="button" className="btn btn-ghost hidden md:inline-flex" onClick={() => fileInput.current?.click()}
        title="Load a run spec (.spec.json or a run's spec.json)">
        <IconImport className="h-4 w-4" aria-hidden /> Import
      </button>
      <input ref={fileInput} type="file" accept="application/json,.json" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) importSpec(f); e.target.value = ''; }} />
      <button type="button" className="btn btn-ghost hidden md:inline-flex" onClick={exportSpec}
        title="Download the exact spec this run would send">
        <IconExport className="h-4 w-4" aria-hidden /> Export spec
      </button>
      <span className="mx-1 hidden h-5 w-px bg-line md:block" />
      {issues.length > 0 && (
        <button type="button" onClick={() => goToSection(sectionForField(issues[0].field).id)}
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1.5 text-[13px] font-medium text-attack hover:bg-attack-tint">
          <ErrorDot /> {issues.length} {issues.length === 1 ? 'issue' : 'issues'}
        </button>
      )}
      <button type="button" className="btn btn-primary" onClick={generate} disabled={submitting}>
        <IconPlay className="h-3.5 w-3.5" aria-hidden /> {submitting ? 'Submitting…' : 'Generate dataset'}
      </button>
    </>
  );

  const plan = planRun(draft);

  return (
    <AppShell actions={actions}>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[13rem_minmax(0,1fr)_23rem]">
        <nav aria-label="Sections" className="sticky top-14 hidden h-[calc(100vh-3.5rem)] self-start overflow-y-auto px-3 py-7 xl:block">
          <ol className="flex flex-col gap-0.5">
            {SECTIONS.map(s => {
              const on = active === s.id;
              return (
                <li key={s.id}>
                  <a href={`#${s.id}`} aria-current={on ? 'location' : undefined}
                    onClick={e => { e.preventDefault(); goToSection(s.id); }}
                    className={`grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-baseline rounded-md px-2.5 py-2 transition-colors duration-150 ${
                      on ? 'bg-subtle text-ink' : 'text-ink-2 hover:bg-subtle/60'}`}>
                    <span className="figures text-[11.5px] text-faint">{s.number}</span>
                    <span className="text-[13.5px] font-medium">{s.title}</span>
                    {sectionsWithIssues.has(s.id) ? <ErrorDot className="self-center" /> : <span />}
                    <span className="col-start-2 col-end-4 truncate text-[11.5px] text-faint">{summaryOf(s.id, draft)}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <main className="min-w-0 px-4 pb-24 pt-6 sm:px-8 lg:px-10 lg:pt-8">
          <div className="mx-auto max-w-3xl xl:mx-0">
            <div className="mb-6 xl:hidden">
              <label htmlFor="jump" className="sr-only">Go to section</label>
              <select id="jump" className="input w-full sm:w-72" value={active}
                onChange={e => goToSection(e.target.value as SectionId)}>
                {SECTIONS.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.number} · {s.title}{sectionsWithIssues.has(s.id) ? ' · has issues' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6 flex flex-col gap-3 empty:hidden">
              {catalogError && (
                <Callout tone="warn" action={<button type="button" className="btn btn-sm" onClick={reloadCatalog}>Retry</button>}>
                  {catalogError} Start it with <code>./dev.ps1</code> (or <code>./dev.sh</code>) from the repository root.
                </Callout>
              )}
              {message && (
                <Callout tone={message.tone}
                  action={<button type="button" className="btn btn-ghost btn-sm" onClick={() => setMessage(null)}>Dismiss</button>}>
                  {message.text}
                </Callout>
              )}
            </div>

            <IedsSection />
            <GooseSection />
            <BenignSection />
            <AttacksSection />
            <OutputSection />

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
              <p className="text-[13px] text-muted">
                <span className="figures text-ink-2">{formatCount(plan.messages)}</span> rows planned
                {issues.length > 0 ? <> · <span className="text-attack">{issues.length} {issues.length === 1 ? 'issue' : 'issues'} to fix first</span></> : ''}
              </p>
              <button type="button" className="btn btn-primary" onClick={generate} disabled={submitting}>
                <IconPlay className="h-3.5 w-3.5" aria-hidden /> {submitting ? 'Submitting…' : 'Generate dataset'}
              </button>
            </div>
          </div>
        </main>

        <aside aria-label="Run plan"
          className="border-t border-line px-4 py-6 sm:px-8 lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:self-start lg:overflow-y-auto lg:border-l lg:border-t-0 lg:px-5 lg:py-7">
          <PlanPanel />
        </aside>
      </div>
    </AppShell>
  );
}
