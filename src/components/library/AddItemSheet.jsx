import { ClipboardPaste, FileText, Link2, StickyNote, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { api, errorText, upload } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { cn } from '@/lib/cn';
import { fileSize } from '@/lib/labels';
import { AreaSelect, GoalSelect } from '../pickers';
import { Button } from '../ui/Button';
import { Field, FormError, Input, Segmented, Textarea } from '../ui/Field';
import { Sheet } from '../ui/Sheet';
import { TagInput } from '../ui/TagInput';

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = 'image/*,.pdf,.doc,.docx,.txt,.md,.rtf,.odt,.ppt,.pptx,.xls,.xlsx,.csv';

/** Pull the first http(s) link out of shared or pasted text. */
export const firstUrl = (text = '') => text.match(/https?:\/\/[^\s<>"']+/i)?.[0] ?? '';

/**
 * Save something to the library: a link, a note, or a file.
 * `initial` may carry { tab, url, content, goalId, lifeAreaId } (e.g. from the share sheet or a goal page).
 */
export function AddItemSheet({ initial = {}, onClose, onSaved }) {
  const [tab, setTab] = useState(initial.tab ?? 'link');
  const [url, setUrl] = useState(initial.url ?? '');
  const [title, setTitle] = useState(initial.title ?? '');
  const [content, setContent] = useState(initial.content ?? '');
  const [file, setFile] = useState(null);
  const [tags, setTags] = useState([]);
  const [goalId, setGoalId] = useState(initial.goalId ?? null);
  const [lifeAreaId, setLifeAreaId] = useState(initial.lifeAreaId ?? null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState(null);
  const fileInput = useRef(null);
  const { data: tagList = [] } = useGet('/items/tags');

  const save = useAction('/items', async () => {
    const links = { goalId: goalId || null, lifeAreaId: lifeAreaId || null };
    if (tab === 'link') return api('/items', { method: 'POST', body: { url: url.trim(), title: title.trim() || undefined, tags, ...links } });
    if (tab === 'note') return api('/items', { method: 'POST', body: { content, title: title.trim() || undefined, tags, ...links } });
    const fd = new FormData();
    fd.append('file', file);
    if (title.trim()) fd.append('title', title.trim());
    if (tags.length) fd.append('tags', tags.join(','));
    fd.append('goalId', goalId ?? '');
    fd.append('lifeAreaId', lifeAreaId ?? '');
    return upload('/items/upload', fd);
  });

  const pickFile = (f) => {
    setFileError(null);
    if (!f) return;
    if (f.size > MAX_BYTES) {
      setFileError(`That file is ${fileSize(f.size)}. The limit is 10 MB.`);
      return;
    }
    setFile(f);
  };

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const found = firstUrl(text) || text.trim();
      if (found) setUrl(found);
      else toast('Clipboard is empty');
    } catch {
      toast('Allow clipboard access, or long-press the box and paste.');
    }
  };

  const submit = (e) => {
    e.preventDefault();
    save.mutate(undefined, {
      onSuccess: (item) => {
        if (item.duplicate) toast('Already saved — moved it back to your inbox.', { description: item.title });
        else toast.success(tab === 'note' ? 'Note saved' : tab === 'file' ? 'File uploaded' : 'Saved to library', { description: item.title });
        onSaved?.(item);
        onClose();
      },
    });
  };

  const ready = tab === 'link' ? /^\S+\.\S+/.test(url.trim()) : tab === 'note' ? content.trim().length > 0 : Boolean(file);

  return (
    <Sheet
      open
      onClose={onClose}
      title="Save to library"
      footer={
        <>
          <div className="flex-1" />
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-item" loading={save.isPending} disabled={!ready}>
            {save.isPending && tab === 'link' ? 'Fetching…' : save.isPending && tab === 'file' ? 'Uploading…' : 'Save'}
          </Button>
        </>
      }
    >
      <form id="add-item" onSubmit={submit} className="space-y-4 pt-1">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'link', label: 'Link', icon: Link2 },
            { value: 'note', label: 'Note', icon: StickyNote },
            { value: 'file', label: 'File', icon: Upload },
          ]}
        />

        {tab === 'link' && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                type="url"
                inputMode="url"
                autoComplete="off"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste any link"
                aria-label="Link"
                data-autofocus
              />
              <Button variant="secondary" size="icon" onClick={paste} aria-label="Paste from clipboard" title="Paste">
                <ClipboardPaste className="h-5 w-5" />
              </Button>
            </div>
            <p className="text-[12px] text-muted">Public previews are fetched when available. For Instagram, you can also upload a cover after saving.</p>
          </div>
        )}

        {tab === 'note' && (
          <div className="space-y-2">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" aria-label="Title" maxLength={300} />
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write a thought, quote, idea…" minRows={5} aria-label="Note" data-autofocus />
          </div>
        )}

        {tab === 'file' && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => (e.preventDefault(), setDragging(true))}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pickFile(e.dataTransfer.files?.[0]);
              }}
              className={cn(
                'flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition',
                dragging ? 'border-accent bg-accent-soft' : 'border-line hover:border-accent/60',
              )}
            >
              {file ? (
                <>
                  <FileText className="h-8 w-8 text-accent" />
                  <span className="max-w-full truncate font-semibold">{file.name}</span>
                  <span className="text-[13px] text-muted">{fileSize(file.size)} · tap to change</span>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted" />
                  <span className="font-semibold">Choose an image, PDF or document</span>
                  <span className="text-[13px] text-muted">Up to 10 MB</span>
                </>
              )}
            </button>
            <input ref={fileInput} type="file" accept={ACCEPT} className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
            <FormError>{fileError}</FormError>
            {file && <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" aria-label="Title" maxLength={300} />}
          </div>
        )}

        <Field label="Tags">
          <TagInput value={tags} onChange={setTags} suggestions={tagList.map((t) => t.name)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Goal" htmlFor="add-goal">
            <GoalSelect id="add-goal" value={goalId} onChange={setGoalId} />
          </Field>
          <Field label="Life area" htmlFor="add-area">
            <AreaSelect id="add-area" value={lifeAreaId} onChange={setLifeAreaId} />
          </Field>
        </div>
        <FormError>{errorText(save.error)}</FormError>
      </form>
    </Sheet>
  );
}
