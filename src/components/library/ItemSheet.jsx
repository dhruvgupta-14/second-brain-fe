import { CheckCircle2, ExternalLink, Inbox, Pin, PinOff, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api, errorText, upload } from '@/api/client';
import { useAction, useGet } from '@/api/hooks';
import { timeAgo } from '@/lib/dates';
import { fileSize, hostOf, youtubeId } from '@/lib/labels';
import { AreaSelect, GoalSelect } from '../pickers';
import { Button, IconButton } from '../ui/Button';
import { ConfirmButton } from '../ui/ConfirmButton';
import { suggestTags } from '@/lib/tagSuggestions';
import { CheckLink } from './LinkTools';
import { CollectionPicker } from './Collections';
import { Field, FormError, Textarea } from '../ui/Field';
import { Sheet } from '../ui/Sheet';
import { Spinner } from '../ui/bits';
import { TagInput } from '../ui/TagInput';
import { CategoryBadge, ItemThumb } from './ItemCard';

function InstagramCover({ item, dirty, inTrash }) {
  const input = useRef(null);
  const [failed, setFailed] = useState(false);
  const refresh = useAction('/items', () => api(`/items/${item.id}/preview`, { method: 'POST' }));
  const cover = useAction('/items', (file) => {
    const body = new FormData();
    body.append('file', file);
    return upload(`/items/${item.id}/cover`, body);
  });
  const busy = cover.isPending || refresh.isPending;
  return (
    <div className="space-y-2">
      <ItemThumb item={item} onBroken={() => setFailed(true)} className="max-h-64 min-h-28 rounded-2xl object-contain" />
      {!inTrash && <>
        <div className="flex flex-wrap gap-2">
          {!item.file && (
            <Button size="sm" variant="secondary" loading={refresh.isPending} disabled={busy || dirty}
              onClick={() => refresh.mutate(undefined, { onSuccess: ({ found }) => toast(found ? 'Preview refreshed' : 'Instagram did not provide a new public preview.') })}>
              Refresh preview
            </Button>
          )}
          <Button size="sm" variant="secondary" loading={cover.isPending} disabled={busy || dirty} onClick={() => input.current.click()}>
            {item.file ? 'Replace cover' : 'Upload cover'}
          </Button>
          <input hidden type="file" ref={input} accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => {
            const file = event.target.files[0];
            event.target.value = '';
            if (!file) return;
            if (file.size > 10 * 1024 * 1024) return toast.error('Choose an image up to 10 MB.');
            cover.mutate(file, { onSuccess: () => toast.success('Cover saved') });
          }} />
        </div>
        <p className="text-xs text-muted">
          {dirty ? 'Save your edits before changing the cover.' : <>
            {(!item.thumbnail || failed) && 'Preview unavailable. Open the link in Instagram or choose a screenshot. '}
            Uploaded covers are stored in Cloudinary.
          </>}
        </p>
        <FormError>{errorText(cover.error ?? refresh.error)}</FormError>
      </>}
    </div>
  );
}

/** View and edit one saved item. Changes to tags/notes are saved with the Save button; status and pin act instantly. */
export function ItemSheet({ id, onClose, createTask }) {
  const { data: item, isPending, error } = useGet(`/items/${id}`);
  const { data: tagList = [] } = useGet('/items/tags');
  const [f, setF] = useState(null);

  useEffect(() => {
    if (item)
      setF({
        title: item.title,
        content: item.content ?? '',
        description: item.description ?? '',
        collectionIds: item.collectionIds ?? [],
        takeaway: item.takeaway || '',
        tags: item.tags ?? [],
        goalId: item.goalId,
        lifeAreaId: item.lifeAreaId,
      });
  }, [item]);

  const queue = useAction('/items', (action) => api('/items/' + id + '/queue', { method:'POST', body:{ action } }));
  const move = (action) => queue.mutate(action, { onSuccess: () => toast.success('Updated watch list'), onError: (e) => toast.error(errorText(e)) });
  const patch = useAction('/items', (body) => api(`/items/${id}`, { method: 'PATCH', body }));
  const trash = useAction('/items', (permanent) => api(`/items/${id}`, { method: 'DELETE', query: permanent ? { permanent: 'true' } : undefined }));
  const restore = useAction('/items', () => api(`/items/${id}/restore`, { method: 'POST' }));

  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v?.target ? v.target.value : v }));
  const dirty =
    item &&
    f &&
    (f.title !== item.title ||
      (item.category === 'note' && f.content !== (item.content ?? '')) ||
      f.description !== (item.description ?? '') ||
      f.collectionIds.join() !== (item.collectionIds ?? []).join() ||
      f.takeaway !== (item.takeaway || '') ||
      f.tags.join() !== (item.tags ?? []).join() ||
      (f.goalId ?? null) !== (item.goalId ?? null) ||
      (f.lifeAreaId ?? null) !== (item.lifeAreaId ?? null));

  const saveEdits = () => {
    const body = {
      title: f.title.trim() || item.title,
      description: f.description.trim() || null,
      collectionIds: f.collectionIds,
      takeaway: f.takeaway,
      tags: f.tags,
      goalId: f.goalId || null,
      lifeAreaId: f.lifeAreaId || null,
    };
    if (item.category === 'note') body.content = f.content;
    patch.mutate(body, { onSuccess: () => toast.success('Saved') });
  };

  const inTrash = Boolean(item?.deletedAt);
  const yt = item?.category === 'youtube' ? youtubeId(item.url) : null;
  const sourceUrl = item?.url;

  return (
    <Sheet open onClose={onClose} size="lg" autoFocus={false} title={item ? undefined : "Loading…"}>
      {isPending && (
        <div className="grid h-40 place-items-center">
          <Spinner />
        </div>
      )}
      {error && <FormError>{errorText(error)}</FormError>}
      {item && f && (
        <div className="space-y-4 pt-3">
          {/* media */}
          {yt ? (
            <div className="-mx-5 overflow-hidden bg-black sm:mx-0 sm:rounded-2xl">
              <iframe
                className="aspect-video w-full"
                src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0`}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          ) : item.category === 'image' && item.url ? (
            <a href={item.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-2xl bg-sunken">
              <img src={item.url} alt={item.title} className="max-h-[50vh] w-full object-contain" />
            </a>
          ) : item.category === 'instagram' ? (
            <InstagramCover key={item.updatedAt} item={item} dirty={dirty} inTrash={inTrash} />
          ) : item.thumbnail ? (
            <img src={item.thumbnail} alt="" referrerPolicy="no-referrer" className="max-h-64 w-full rounded-2xl bg-sunken object-cover" />
          ) : null}

          <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <CategoryBadge category={item.category} />
            <span>Saved {timeAgo(item.createdAt)}</span>
            {(item.siteName || hostOf(item.url)) && item.category !== 'image' && item.category !== 'doc' && <span>· {item.siteName || hostOf(item.url)}</span>}
            {item.author && <span>· {item.author}</span>}
            {item.file?.bytes ? <span>· {fileSize(item.file.bytes)}</span> : null}
          </div>

          <Textarea
            value={f.title}
            onChange={set('title')}
            minRows={1}
            aria-label="Title"
            className="border-transparent bg-transparent px-0 py-1 font-display text-xl leading-snug font-semibold focus:border-line focus:bg-bg focus:px-3.5"
          />

          {item.category === 'note' ? (
            <Textarea value={f.content} onChange={set('content')} minRows={6} aria-label="Note" className="text-[15px]" />
          ) : (
            <Textarea value={f.description} onChange={set('description')} minRows={2} placeholder="Why did you save this? Add a thought…" aria-label="Description" />
          )}

          {!inTrash && (
            <div className="flex flex-wrap gap-2">
              {sourceUrl && (
                <a href={sourceUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-on-accent shadow-sm hover:brightness-110">
                  <ExternalLink className="h-4 w-4" /> Open
                </a>
              )}
              <Button
                disabled={dirty}
                variant={item.status === 'inbox' ? 'soft' : 'secondary'}
                onClick={() => patch.mutate({ status: item.status === 'inbox' ? 'done' : 'inbox' }, { onSuccess: (r) => toast(r.status === 'done' ? 'Marked as done' : 'Back in inbox') })}
              >
                {item.status === 'inbox' ? <CheckCircle2 className="h-4 w-4" /> : <Inbox className="h-4 w-4" />}
                {item.status === 'inbox' ? 'Mark done' : 'Back to inbox'}
              </Button>
              <IconButton
                variant="secondary"
                disabled={dirty}
                label={item.pinned ? 'Unpin' : 'Pin'}
                icon={item.pinned ? PinOff : Pin}
                onClick={() => patch.mutate({ pinned: !item.pinned })}
              />
            </div>
          )}

          {!inTrash && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="secondary" disabled={dirty} onClick={() => createTask({
                  title:item.title.slice(0, 200), goalId:item.goalId, lifeAreaId:item.lifeAreaId,
                  description:[item.url, item.takeaway, item.content || item.description].filter(Boolean).join('\n\n').slice(0, 20000),
                })}>Turn into task</Button>
                {item.watchedAt && <p className="w-full text-sm text-muted">Watched {new Date(item.watchedAt).toLocaleDateString()}</p>}
                {(item.queuePosition != null ? [['up','↑ Move up'],['down','↓ Move down'],['watched','Watched'],['remove','Remove from queue']] :
                  [['add','Watch later']]).map(([key, label]) => <Button key={key} variant="soft" disabled={dirty || queue.isPending} onClick={() => move(key)}>{label}</Button>)}
              </div>
              {item.url && (!item.file || item.category === 'instagram') && <CheckLink item={item} disabled={dirty} />}
              <Field label="My takeaway" htmlFor="takeaway">
                <Textarea id="takeaway" value={f.takeaway} maxLength={5000} onChange={set('takeaway')} placeholder="What do you want to remember?" />
              </Field>
              <CollectionPicker ids={f.collectionIds} change={set('collectionIds')} />
              <Field label="Tags">
                <TagInput value={f.tags} onChange={set('tags')} suggestions={tagList.map((t) => t.name)} />
                <div className="flex flex-wrap gap-2">
                  {suggestTags(f).map((tag) => <Button key={tag} size="sm" variant="soft" onClick={() => set('tags')([...f.tags, tag])}>+ {tag}</Button>)}
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Goal" htmlFor="item-goal">
                  <GoalSelect id="item-goal" value={f.goalId} onChange={set('goalId')} />
                </Field>
                <Field label="Life area" htmlFor="item-area">
                  <AreaSelect id="item-area" value={f.lifeAreaId} onChange={set('lifeAreaId')} />
                </Field>
              </div>
            </>
          )}

          <FormError>{errorText(patch.error ?? trash.error ?? restore.error)}</FormError>

          <div className="flex items-center gap-2 border-t border-line pt-4">
            {inTrash ? (
              <>
                <Button variant="soft" onClick={() => restore.mutate(undefined, { onSuccess: () => toast.success('Restored') })} loading={restore.isPending}>
                  <RotateCcw className="h-4 w-4" /> Restore
                </Button>
                <ConfirmButton onConfirm={() => trash.mutate(true, { onSuccess: () => (toast('Deleted forever'), onClose()) })}>
                  <Trash2 className="h-4 w-4" /> Delete forever
                </ConfirmButton>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => trash.mutate(false, { onSuccess: () => (toast('Moved to trash'), onClose()) })}>
                  <Trash2 className="h-4 w-4" /> Move to trash
                </Button>
                <div className="flex-1" />
                {dirty && (
                  <Button onClick={saveEdits} loading={patch.isPending} className="animate-fade">
                    Save changes
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </Sheet>
  );
}
