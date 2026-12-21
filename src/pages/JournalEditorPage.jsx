import { Check, Lightbulb, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { PageHeader } from '@/components/PageHeader';
import { AreaSelect } from '@/components/pickers';
import { Button } from '@/components/ui/Button';
import { ErrorState, Skeleton } from '@/components/ui/bits';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Field, FormError } from '@/components/ui/Field';
import { TagInput } from '@/components/ui/TagInput';
import { cn } from '@/lib/cn';
import { fmtDay, localDay } from '@/lib/dates';
import { JOURNAL_PROMPTS } from '@/lib/prompts';

const MOODS = ['😄 Great', '🙂 Good', '😐 Okay', '😕 Low', '😢 Sad', '😤 Stressed', '😴 Tired'];

export function JournalEditorPage() {
  const { id } = useParams();
  const isNew = !id;
  const { data, isPending, error, refetch } = useGet(`/journal/${id}`, undefined, { enabled: !isNew });
  if (!isNew && isPending) return <Skeleton className="h-96" />;
  if (!isNew && error) return <ErrorState error={error} onRetry={refetch} />;
  return <Editor key={id ?? 'new'} entry={isNew ? null : data} />;
}

function Editor({ entry }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initial = useRef({
    date: entry?.date ?? localDay(),
    title: entry?.title ?? '',
    body: entry?.body ?? '',
    prompt: entry?.prompt ?? params.get('prompt') ?? '',
    mood: entry?.mood ?? '',
    tags: entry?.tags ?? [],
    lifeAreaId: entry?.lifeAreaId ?? null,
  });
  const [f, setF] = useState(initial.current);
  const [showPrompts, setShowPrompts] = useState(false);
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));
  const body = useRef(null);

  const dirty = JSON.stringify(f) !== JSON.stringify(initial.current);
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const save = useAction('/journal', (payload) => (entry ? api(`/journal/${entry.id}`, { method: 'PATCH', body: payload }) : api('/journal', { method: 'POST', body: payload })));
  const remove = useAction('/journal', () => api(`/journal/${entry.id}`, { method: 'DELETE' }));

  const submit = useCallback(() => {
    if (!f.body.trim() || save.isPending) return;
    save.mutate(
      { date: f.date, title: f.title.trim() || null, body: f.body, prompt: f.prompt || null, mood: f.mood || null, tags: f.tags, lifeAreaId: f.lifeAreaId || null },
      {
        onSuccess: (saved) => {
          initial.current = f;
          dirtyRef.current = false;
          toast.success('Saved');
          if (!entry) navigate(`/journal/${saved.id}`, { replace: true });
        },
      },
    );
  }, [f, entry, save, navigate]);

  // Ctrl/⌘+S saves.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        submit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [submit]);

  // Don't lose writing by accident.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirtyRef.current && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state === 'blocked') {
      if (window.confirm('Leave without saving? Your changes will be lost.')) blocker.proceed();
      else blocker.reset();
    }
  }, [blocker]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Grow the writing area with the text.
  useEffect(() => {
    const el = body.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 280)}px`;
  }, [f.body]);

  const words = f.body.trim() ? f.body.trim().split(/\s+/).length : 0;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        back="/journal"
        eyebrow={fmtDay(f.date, 'long')}
        title={entry ? 'Journal entry' : 'New entry'}
        actions={
          <Button onClick={submit} loading={save.isPending} disabled={!f.body.trim() || (!dirty && Boolean(entry))}>
            <Check className="h-4 w-4" /> {dirty || !entry ? 'Save' : 'Saved'}
          </Button>
        }
      />

      <div className="space-y-5">
        <div className="flex flex-wrap gap-1.5">
          {MOODS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => set('mood')(f.mood === m ? '' : m)}
              aria-pressed={f.mood === m}
              className={cn('h-9 rounded-full px-3 text-[13px] font-semibold transition', f.mood === m ? 'bg-ink text-bg' : 'bg-sunken text-ink/80 hover:bg-line')}
            >
              {m}
            </button>
          ))}
        </div>

        {f.prompt ? (
          <div className="flex items-start gap-2 rounded-2xl bg-accent-soft/60 px-4 py-3">
            <Lightbulb className="mt-1 h-4 w-4 shrink-0 text-accent" />
            <p className="flex-1 font-display text-[18px]">{f.prompt}</p>
            <button type="button" onClick={() => set('prompt')('')} className="text-[12px] font-semibold text-muted hover:text-ink">
              Remove
            </button>
          </div>
        ) : (
          <div>
            <button type="button" onClick={() => setShowPrompts((s) => !s)} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-accent">
              <Lightbulb className="h-4 w-4" /> Need a prompt?
            </button>
            {showPrompts && (
              <div className="mt-2 flex animate-fade flex-wrap gap-1.5">
                {JOURNAL_PROMPTS.map((p) => (
                  <button key={p} type="button" onClick={() => (set('prompt')(p), setShowPrompts(false))} className="rounded-xl bg-sunken px-3 py-1.5 text-left text-[13px] hover:bg-line">
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <input
          value={f.title}
          onChange={set('title')}
          placeholder="Title (optional)"
          maxLength={200}
          className="w-full bg-transparent font-display text-[26px] font-semibold outline-none placeholder:text-muted/50"
          aria-label="Title"
        />
        <textarea
          ref={body}
          autoFocus={!entry}
          value={f.body}
          onChange={set('body')}
          placeholder="Start writing…"
          className="w-full resize-none bg-transparent font-display text-[18px] leading-[1.75] outline-none placeholder:text-muted/50"
          aria-label="Entry"
        />
        <p className="text-right text-[12px] text-muted">{words} words · Ctrl+S to save</p>

        <div className="grid grid-cols-1 gap-4 rounded-3xl border border-line/70 bg-card p-4 sm:grid-cols-2">
          <Field label="Tags" className="sm:col-span-2">
            <TagInput value={f.tags} onChange={set('tags')} />
          </Field>
          <Field label="Date" htmlFor="j-date">
            <input id="j-date" type="date" value={f.date} max={localDay()} onChange={set('date')} className="h-11 w-full rounded-xl border border-line bg-bg px-3.5 outline-none focus:border-accent" />
          </Field>
          <Field label="Life area" htmlFor="j-area">
            <AreaSelect id="j-area" value={f.lifeAreaId} onChange={set('lifeAreaId')} />
          </Field>
        </div>

        <FormError>{errorText(save.error ?? remove.error)}</FormError>

        {entry && (
          <div className="border-t border-line pt-4">
            <ConfirmButton
              size="sm"
              onConfirm={() =>
                remove.mutate(undefined, {
                  onSuccess: () => {
                    dirtyRef.current = false; // nothing left to lose
                    toast('Entry deleted');
                    navigate('/journal', { replace: true });
                  },
                })
              }
            >
              <Trash2 className="h-4 w-4" /> Delete entry
            </ConfirmButton>
          </div>
        )}
      </div>
    </div>
  );
}
