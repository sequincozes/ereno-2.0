import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ChevronDown as IconDown } from 'lucide-react';
import AuthContext from '../../context/authContext';
import { useRunDraft } from '../../context/runDraftContext';
import { normalizeDraft } from '../../run/runDraft';
import { deletePreset, listPresets, savePreset, type Preset } from '../../services/presetService';

/** Personal presets kept in Firebase. Hidden in local mode (no Firebase). */
export default function PresetMenu({ onStatus }: { onStatus: (message: string) => void }) {
  const auth = useContext(AuthContext);
  const { draft, replace } = useRunDraft();
  const [open, setOpen] = useState(false);
  const [presets, setPresets] = useState<Preset[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const uid = auth?.user?.uid;

  const refresh = useCallback(() => {
    if (!uid) return;
    listPresets(uid).then(setPresets).catch(e => onStatus(`Could not load presets: ${e.message}`));
  }, [uid, onStatus]);

  useEffect(() => { if (open) refresh(); }, [open, refresh]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  if (!auth?.authEnabled || !uid) return null;

  return (
    <div ref={box} className="relative">
      <button type="button" className="btn btn-ghost" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(o => !o)}>
        Presets <IconDown className="h-3.5 w-3.5" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-40 w-80 rounded-lg border border-line bg-surface p-1.5 shadow-[0_8px_30px_rgb(0_0_0/0.10)]">
          <button type="button" className="w-full rounded-md px-2.5 py-2 text-left text-[13px] font-medium hover:bg-subtle"
            onClick={async () => {
              const name = draft.name.trim() || `Preset ${new Date().toLocaleString()}`;
              await savePreset(uid, name, draft);
              onStatus(`Saved preset “${name}”.`);
              setOpen(false);
            }}>
            Save current run as a preset
          </button>
          <div className="my-1 h-px bg-line" />
          {presets.length === 0 ? (
            <p className="px-2.5 py-2 text-[12.5px] text-muted">No presets saved yet.</p>
          ) : (
            <ul className="max-h-72 overflow-auto">
              {presets.map(p => (
                <li key={p.id} className="flex items-center gap-2 rounded-md px-2.5 py-1.5 hover:bg-subtle">
                  <button type="button" className="min-w-0 flex-1 text-left" onClick={() => {
                    replace(normalizeDraft(p.draft));
                    onStatus(`Loaded preset “${p.name}”.`);
                    setOpen(false);
                  }}>
                    <span className="block truncate text-[13px]">{p.name}</span>
                    <span className="figures block text-[11px] text-faint">{new Date(p.savedAt).toLocaleString()}</span>
                  </button>
                  <button type="button" className="text-[12px] text-muted hover:text-attack" onClick={async () => {
                    await deletePreset(uid, p.id);
                    refresh();
                  }}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
