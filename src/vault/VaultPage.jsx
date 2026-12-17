import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';
import { api } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { Field, FormError, Input } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { Card, Spinner } from '@/components/ui/bits';
import { Entries, EntryEditor, privateInput } from './Entries';
import { importEntries, newKey, readBox, saveVault, unlock, VaultError } from './crypto';

const idleMs = 5 * 60 * 1000;
const back = <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft size={16} /> Second Brain</a>;

export function VaultPage() {
  const [generation, setGeneration] = useState(0);
  // A mobile file picker can hide the page. Only the unopened file handle
  // lives outside the session, never its contents or a backup password.
  const picker = useRef(null);
  const [backup, setBackup] = useState(null);
  const lock = useCallback(() => setGeneration((n) => n + 1), []);
  if (!window.isSecureContext || !crypto.subtle || !crypto.randomUUID || window.top !== window.self)
    return <div className="p-8">{back}<p>Open the vault directly in a modern browser over HTTPS.</p></div>;
  // Only the canonical URL receives the vault's production response headers.
  if (window.location.pathname !== '/vault' || location.search || location.hash)
    return <a className="block p-8" href="/vault">Open the password vault</a>;
  return <>
    <input hidden ref={picker} type="file" accept=".json,application/json" onChange={(event) => {
      setBackup(event.target.files[0] ?? null);
      event.target.value = '';
    }} />
    <VaultSession key={generation} lock={lock} backup={backup}
      chooseBackup={() => picker.current.click()} clearBackup={() => setBackup(null)} />
  </>;
}

function message(error) {
  if (error instanceof VaultError) return error.message;
  if (error.code === 'VAULT_TRANSPORT') return 'Vault unavailable. Check HTTPS, secure cookies and MongoDB TLS on the server.';
  if (error.status === 429) return 'Too many requests. Wait a minute and try again.';
  return 'Operation failed. Check your connection and reopen the vault to confirm the latest saved version.';
}

function VaultSession({ lock, backup, chooseBackup, clearBackup }) {
  const [exists, setExists] = useState();
  const [session, setSession] = useState(null);
  const [panel, setPanel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const controller = useRef(null);
  const channel = useRef(null);

  useEffect(() => {
    const lifetime = new AbortController();
    controller.current = lifetime;
    const { signal } = lifetime;
    function load() {
      readBox(signal).then((box) => {
        if (!signal.aborted) setExists(box !== null);
      }).catch((err) => {
        if (!signal.aborted) setError(err.status === 401 ? 'Sign-in expired. Reload to sign in.' : message(err));
      });
    }
    if (document.hidden) document.addEventListener('visibilitychange', load, { once: true, signal });
    else load();

    // Unmount the whole session including any portalled sheet, form and worker.
    // Check wall time as well as the timer in case the device slept.
    let deadline;
    let timer;
    function expire() {
      if (signal.aborted) return;
      lifetime.abort();
      flushSync(lock);
    }
    function activity() {
      if (document.hidden || Date.now() >= deadline) return expire();
      deadline = Date.now() + idleMs;
      clearTimeout(timer);
      timer = setTimeout(expire, idleMs);
    }
    if (!document.hidden) activity();
    for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'focus'])
      window.addEventListener(type, activity, { signal, capture: true, passive: true });
    window.addEventListener('pagehide', expire, { signal });
    document.addEventListener('visibilitychange', () => document.hidden ? expire() : activity(), { signal });
    if ('BroadcastChannel' in window) {
      channel.current = new BroadcastChannel('second-brain-vault');
      channel.current.onmessage = expire;
    }
    return () => {
      lifetime.abort();
      channel.current?.close();
      clearTimeout(timer);
    };
  }, [lock]);

  useEffect(() => {
    if (!session) return;
    const { signal } = controller.current;
    const timer = setInterval(async () => {
      try {
        await api('/auth/me', { signal });
      } catch (err) {
        if (!signal.aborted && [401, 403].includes(err.status)) lock();
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [session, lock]);

  function open(next) {
    if (busy) return;
    setError('');
    setPanel(next);
  }

  async function run(operation) {
    if (busy) return;
    const { signal } = controller.current;
    setBusy(true);
    setError('');
    try {
      const next = await operation(signal);
      if (signal.aborted || !next) return;
      if (session || !exists) channel.current?.postMessage('changed');
      setSession(next);
      setExists(true);
      setPanel(null);
      if (session && backup) {
        clearBackup();
        toast.success('Backup merged and saved');
      } else if (panel === 'change') toast.success('Master password changed. Download a fresh encrypted backup.');
      else if (session) toast.success('Vault saved');
    } catch (err) {
      if (signal.aborted) return;
      if ([401, 403, 409].includes(err.status)) {
        toast.error(err.status === 409 ? 'Another version was saved. Unlock again to load it.' : 'Session expired. Reload to sign in.');
        lock();
      } else setError(message(err));
    } finally {
      if (!signal.aborted) setBusy(false);
    }
  }

  function enter(password, confirmation) {
    run(async (signal) => {
      if (exists) {
        const box = await readBox(signal);
        return unlock(box, password, signal);
      }
      const keys = await newKey(password, confirmation, signal);
      return saveVault(null, [], signal, keys);
    });
  }

  function change(current, password, confirmation) {
    run(async (signal) => {
      if (password === current) throw new VaultError('Choose a different master password.');
      await unlock(session.box, current, signal);
      const keys = await newKey(password, confirmation, signal);
      return saveVault(session, session.entries, signal, keys);
    });
  }

  const save = (entries) => run((signal) => saveVault(session, entries, signal));
  const shared = { error, busy, close: () => open(null) };

  return (
    <main className="pt-safe pb-safe mx-auto min-h-dvh max-w-3xl px-4 sm:px-6" translate="no">
      <header className="mb-6 flex h-20 items-center justify-between border-b border-line">
        {back}
        {session && <Button variant="secondary" onClick={lock}><LockKeyhole size={16} /> Lock vault</Button>}
      </header>
      {!session ? (
        <Card className="mx-auto mt-[8vh] max-w-md space-y-5 p-6 sm:p-8">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-soft text-accent-ink"><ShieldCheck /></div>
          <h1 className="font-display text-3xl font-semibold">{exists === false ? 'Create your vault' : 'Password vault'}</h1>
          {exists === undefined ? error ? <>
            <FormError>{error}</FormError>
            <Button onClick={() => location.reload()}>Reload</Button>
          </> : <Spinner /> : <>
            <p className="text-sm leading-relaxed text-muted">{exists
              ? 'Unlock with your separate vault master password. Decryption happens in this browser.'
              : 'Use a unique passphrase different from your Second Brain login. Keep it somewhere safe offline. There is no password reset or recovery.'}</p>
            {backup && <p className="text-sm text-accent-ink">Backup selected. Unlock to continue restoring it.</p>}
            <MasterFields mode={exists ? 'unlock' : 'create'} submit={enter} {...shared} />
          </>}
        </Card>
      ) : (
        <section className="pb-10">
          <Entries session={session} open={open} chooseBackup={chooseBackup} />
          {panel === 'change' && <Sheet open title="Change master password" onClose={shared.close}>
            <p className="mb-4 text-sm text-muted">This re-encrypts your vault. Older backups still need their original password. There is no recovery if you lose your new password.</p>
            <MasterFields mode="change" submit={change} {...shared} />
          </Sheet>}
          {backup && <Restore file={backup} entries={session.entries} run={run} save={save} {...shared} close={() => {
            if (busy) return;
            clearBackup();
            open(null);
          }} />}
          {panel && typeof panel === 'object' && <EntryEditor entry={panel} entries={session.entries} save={save} {...shared} />}
        </section>
      )}
    </main>
  );
}

function MasterInput({ id, label, hint }) {
  return <Field htmlFor={id} label={label} hint={hint}>
    <Input {...privateInput} id={id} autoComplete="new-password" type="password" required maxLength={256} />
  </Field>;
}

function MasterFields({ mode, submit, busy, error }) {
  const changing = mode === 'change';
  const creating = mode !== 'unlock';
  return (
    <form autoComplete="off" translate="no" onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = Array.from(form.querySelectorAll('input'), (input) => input.value);
      form.reset();
      submit(...values);
    }}>
      <fieldset disabled={busy} className="space-y-4">
        {changing && <MasterInput id="current-master" label="Current master password" />}
        <MasterInput id="vault-master" label={creating ? 'New vault master password' : 'Vault master password'}
          hint={creating ? 'Use at least 16 characters. Six randomly chosen words work well.' : undefined} />
        {creating && <MasterInput id="confirmation" label="Confirm master password" />}
        <FormError>{error}</FormError>
        <Button type="submit" className="w-full" loading={busy}>
          {busy ? 'Please wait…' : changing ? 'Re-encrypt vault' : creating ? 'Create vault' : 'Unlock vault'}
        </Button>
      </fieldset>
    </form>
  );
}

function Restore({ file, entries, run, save, error, busy, close }) {
  const [pending, setPending] = useState(null);
  return (
    <Sheet open title="Restore encrypted backup" onClose={close} autoFocus={false}>
      <form autoComplete="off" translate="no" onSubmit={(event) => {
        event.preventDefault();
        if (pending) return save([...entries, ...pending]);
        const form = event.currentTarget;
        const password = form.querySelector('[type=password]');
        const value = password.value;
        password.value = '';
        run(async (signal) => {
          const additions = await importEntries(file, value, entries, signal);
          if (!signal.aborted) setPending(additions);
        });
      }}>
        <fieldset disabled={busy} className="space-y-4">
          {pending ? <p>Add {pending.length} logins? Existing logins stay unchanged. Different versions are kept as separate entries.</p> : <>
            <p className="text-sm text-muted">The backup is decrypted locally. Exact duplicates are skipped.</p>
            <MasterInput id="backup-password" label="Master password used for this backup" />
          </>}
          <FormError>{error}</FormError>
          <Button type="submit" loading={busy}>{pending ? 'Add logins' : 'Review backup'}</Button>
        </fieldset>
      </form>
    </Sheet>
  );
}
