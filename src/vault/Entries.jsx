import { ArrowDownToLine, Copy, Dices, Eye, EyeOff, KeyRound, Plus, Star, Upload, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, IconButton } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { Field, FormError, Input, Select, Textarea, Toggle } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { Card, Chip } from '@/components/ui/bits';
import { copySecret } from './clipboard';
import { downloadBackup, emptyEntry, generatePassword, limits } from './crypto';

export const privateInput = {
  autoComplete: 'off', autoCapitalize: 'none', autoCorrect: 'off', spellCheck: false, translate: 'no',
};

function strength(password) {
  if (password.length < 12 || new Set(password).size < 6 || /password|qwerty|123456|abcdef/i.test(password)) return 'Weak';
  return password.length >= 16 && new Set(password).size >= 10 ? 'Strong' : 'Fair';
}

export function EntryEditor({ entry, entries, save, busy, close, error }) {
  const [draft, setDraft] = useState(entry);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(false), 15000);
    return () => clearTimeout(timer);
  }, [shown]);
  const bind = (field) => ({
    ...privateInput, id: field, maxLength: limits[field], value: draft[field],
    onChange: (e) => setDraft({ ...draft, [field]: e.target.value }),
  });
  const reused = entries.some((e) => e.id !== draft.id && e.password === draft.password);

  function submit(event) {
    event.preventDefault();
    const item = {
      ...draft, id: entry.id ?? crypto.randomUUID(), updated: new Date().toISOString(),
      name: draft.name.trim(), category: draft.category.trim(), url: draft.url.trim(),
    };
    save(entry.id ? entries.map((e) => e.id === entry.id ? item : e) : [...entries, item]);
  }

  return (
    <Sheet open title={entry.id ? 'Edit login' : 'New login'} onClose={close}>
      <form onSubmit={submit} autoComplete="off" translate="no">
        <fieldset className="space-y-4 pb-3" disabled={busy}>
          <Field label="Website or app" htmlFor="name"><Input {...bind('name')} required /></Field>
          <Field label="Username or email" htmlFor="username"><Input {...bind('username')} /></Field>
          <Field label="Password" htmlFor="password">
            <div className="flex items-center gap-1">
              <Input {...bind('password')} className="min-w-0 font-mono" autoComplete="new-password" type={shown ? 'text' : 'password'} required />
              <IconButton label={shown ? 'Hide password' : 'Reveal for 15 seconds'} icon={shown ? EyeOff : Eye} onClick={() => setShown(!shown)} />
              <IconButton label="Copy password" icon={Copy} disabled={!draft.password} onClick={() => copySecret(draft.password)} />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <Button variant="soft" size="sm" onClick={() => {
                setShown(false);
                setDraft({ ...draft, password: generatePassword() });
              }}><Dices size={16} /> Generate 24 characters</Button>
              {draft.password && <span>Estimate · {strength(draft.password)}</span>}
              {reused && <span className="font-semibold text-bad">Reused</span>}
            </div>
          </Field>
          <Field label="URL" htmlFor="url"><Input {...bind('url')} inputMode="url" /></Field>
          <Field label="Category" htmlFor="category"><Input {...bind('category')} placeholder="Personal, work, streaming…" /></Field>
          <Field label="Secure notes" htmlFor="notes"><Textarea {...bind('notes')} /></Field>
          <Toggle label="Favourite" checked={draft.favorite} onChange={(favorite) => setDraft({ ...draft, favorite })} />
          <FormError>{error}</FormError>
          <div className="flex items-center justify-between gap-2">
            {entry.id && <ConfirmButton onConfirm={() => save(entries.filter((e) => e.id !== entry.id))}>Delete</ConfirmButton>}
            <Button className="ml-auto" loading={busy} type="submit" disabled={!draft.name.trim() || !draft.password}>Save login</Button>
          </div>
        </fieldset>
      </form>
    </Sheet>
  );
}

export function Entries({ session, open, chooseBackup }) {
  const { entries, box } = session;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [filter, setFilter] = useState('All');
  const categories = [...new Set(entries.map((e) => e.category).filter(Boolean))].sort();
  const counts = new Map();
  for (const e of entries) counts.set(e.password, (counts.get(e.password) ?? 0) + 1);
  const reused = (e) => counts.get(e.password) > 1;
  const groups = { All: entries, Favourites: entries.filter((e) => e.favorite), Reused: entries.filter(reused) };
  const visible = groups[filter].filter((e) =>
    (!categories.includes(category) || category === e.category) &&
    [e.name, e.username, e.url].some((field) => field.toLowerCase().includes(query.trim().toLowerCase())),
  ).sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Passwords</h1>
        <Button onClick={() => open(emptyEntry)}><Plus size={18} /> New login</Button>
      </div>
      {entries.length > 0 && <>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input {...privateInput} aria-label="Search logins" placeholder="Search sites, apps or usernames" value={query} onChange={(e) => setQuery(e.target.value)} />
          <Select aria-label="Category" className="sm:max-w-48" value={categories.includes(category) ? category : ''} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          {Object.keys(groups).map((name) => <Chip key={name} count={groups[name].length} active={filter === name} onClick={() => setFilter(name)}>{name}</Chip>)}
        </div>
      </>}
      <Card className="divide-y divide-line/70">
        {!visible.length && <div className="space-y-2 px-5 py-12 text-center">
          <KeyRound className="mx-auto mb-3 text-accent" />
          <h2 className="font-semibold">{entries.length ? 'No matching logins' : 'Your vault is empty'}</h2>
          <p className="text-sm text-muted">{entries.length ? 'Try a different search or filter.' : 'Add your first login or restore an encrypted backup below.'}</p>
        </div>}
        {visible.map((e) => (
          <div key={e.id} className="flex items-center gap-1 px-3 sm:px-5">
            <button className="min-w-0 flex-1 py-4 text-left" onClick={() => open(e)}>
              <span className="flex items-center gap-2 font-semibold">
                {e.favorite && <Star size={15} className="shrink-0 fill-current text-accent" />}
                <span className="truncate">{e.name}</span>
              </span>
              <span className="block truncate text-sm text-muted">{e.username || e.url}</span>
              <span className="mt-1 block truncate text-xs text-muted">
                {reused(e) && <span className="font-semibold text-bad">Reused · </span>}
                {e.category && e.category + ' · '}Updated {new Date(e.updated).toLocaleDateString()}
              </span>
            </button>
            {e.username && <IconButton label="Copy username" icon={UserRound} onClick={() => copySecret(e.username)} />}
            <IconButton label="Copy password" icon={Copy} onClick={() => copySecret(e.password)} />
          </div>
        ))}
      </Card>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => downloadBackup(box)}><ArrowDownToLine size={15} /> Encrypted backup</Button>
        <Button size="sm" variant="secondary" onClick={chooseBackup}><Upload size={15} /> Restore</Button>
        <Button size="sm" variant="ghost" onClick={() => open('change')}>Change master password</Button>
      </div>
      <p className="text-xs leading-relaxed text-muted">Search stays on this device. The vault locks after five idle minutes or when this tab is hidden. Unsaved changes are discarded. Clipboard history may retain copies.</p>
    </div>
  );
}
