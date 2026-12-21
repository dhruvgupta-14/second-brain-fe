import { Download, KeyRound, LogOut, Monitor, Moon, Share, Smartphone, Sun, Trash2, User } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { api, errorText } from '@/api/client';
import { useAction } from '@/api/hooks';
import { useAuth } from '@/auth/AuthProvider';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, SectionTitle } from '@/components/ui/bits';
import { Field, FormError, Input, Segmented } from '@/components/ui/Field';
import { useInstall, usePref, useTheme } from '@/lib/prefs';

export function SettingsPage() {
  const [theme, setTheme] = useTheme();
  const [name, setName] = usePref('sb:name', '');
  const { logout } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader title="Settings" />

      <Card className="space-y-5 p-5">
        <SectionTitle icon={User}>You</SectionTitle>
        <Field label="What should I call you?" hint="Used in the greeting on Today. Stored on this device only.">
          <Input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder="Your first name" />
        </Field>
        <Field label="Theme">
          <Segmented
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
              { value: 'system', label: 'Auto', icon: Monitor },
            ]}
          />
        </Field>
      </Card>

      <InstallCard />
      <ChangePassword />

      <Card className="space-y-3 p-5">
        <SectionTitle icon={Download}>Your data</SectionTitle>
        <p className="text-sm text-muted">Download app data as JSON with links to uploaded files. Passwords are excluded. Download a separate encrypted backup from the Passwords section.</p>
        <a href="/api/settings/export" download className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold hover:bg-sunken">
          <Download className="h-4 w-4" /> Download backup
        </a>
      </Card>

      <DangerZone />

      <Button variant="secondary" size="lg" className="w-full" onClick={logout}>
        <LogOut className="h-4 w-4" /> Lock app
      </Button>
      <p className="pb-4 text-center text-[12px] text-muted">Second Brain · made for one</p>
    </div>
  );
}

function InstallCard() {
  const install = useInstall();
  return (
    <Card className="space-y-3 p-5">
      <SectionTitle icon={Smartphone}>Install as an app</SectionTitle>
      {install.installed ? (
        <p className="text-sm text-good">You’re using the installed app. ✓</p>
      ) : install.canPrompt ? (
        <>
          <p className="text-sm text-muted">Add Second Brain to your home screen. It opens full-screen like a normal app, and you can share links into it from YouTube, Instagram, X or Reddit.</p>
          <Button onClick={async () => (await install.prompt()) && toast.success('Installed!')}>
            <Smartphone className="h-4 w-4" /> Install app
          </Button>
        </>
      ) : install.ios ? (
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          <li>Open this site in <b>Safari</b>.</li>
          <li>
            Tap the <b>Share</b> button <Share className="inline h-4 w-4 align-[-2px]" />.
          </li>
          <li>
            Choose <b>Add to Home Screen</b>, then <b>Add</b>.
          </li>
        </ol>
      ) : (
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          <li>
            On Android, open this site in <b>Chrome</b>.
          </li>
          <li>
            Tap the <b>⋮</b> menu → <b>Add to Home screen</b> (or <b>Install app</b>).
          </li>
          <li>After installing, “Second Brain” appears in your phone’s Share menu — share any link straight into your library.</li>
        </ol>
      )}
    </Card>
  );
}

function ChangePassword() {
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const change = useAction('/auth', (body) => api('/auth/change-password', { method: 'POST', body }));
  const submit = (e) => {
    e.preventDefault();
    change.mutate(f, {
      onSuccess: () => {
        setF({ currentPassword: '', newPassword: '', confirmPassword: '' });
        toast.success('Password changed. Other devices were signed out.');
      },
    });
  };
  return (
    <Card className="p-5">
      <SectionTitle icon={KeyRound}>Change sign-in password</SectionTitle>
      <p className="text-sm text-muted">Manage the separate vault master password in Passwords.</p>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Current password" error={errorText(change.error, 'currentPassword')}>
          <Input type="password" autoComplete="current-password" value={f.currentPassword} onChange={set('currentPassword')} />
        </Field>
        <Field label="New password" hint="At least 12 characters. A short sentence works well." error={errorText(change.error, 'newPassword')}>
          <Input type="password" autoComplete="new-password" value={f.newPassword} onChange={set('newPassword')} />
        </Field>
        <Field label="Confirm new password" error={errorText(change.error, 'confirmPassword')}>
          <Input type="password" autoComplete="new-password" value={f.confirmPassword} onChange={set('confirmPassword')} />
        </Field>
        {change.error && !change.error.details && <FormError>{errorText(change.error)}</FormError>}
        <Button type="submit" loading={change.isPending} disabled={!f.currentPassword || !f.newPassword || !f.confirmPassword}>
          Change password
        </Button>
      </form>
    </Card>
  );
}

function DangerZone() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const wipe = useAction('/settings', (body) => api('/settings/delete-all', { method: 'POST', body }));
  return (
    <Card className="space-y-3 border-bad/30 p-5">
      <SectionTitle icon={Trash2}>Start over</SectionTitle>
      {!open ? (
        <>
        <p className="text-sm text-muted">Delete regular app data and reset life areas. Your sign-in password and encrypted vault stay intact. Download a backup first.</p>
          <Button variant="danger" onClick={() => setOpen(true)}>
            Reset app data…
          </Button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            wipe.mutate(
              { password, confirm },
              {
                onSuccess: (r) => {
                  toast(r.filesNotDeleted ? `App data reset. ${r.filesNotDeleted} files could not be removed from Cloudinary.` : 'App data reset. Vault preserved.');
                  setOpen(false);
                  setPassword('');
                  setConfirm('');
                },
              },
            );
          }}
          className="space-y-3"
        >
          <Field label="Your password">
            <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Field label='Type "DELETE" to confirm'>
            <Input value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="DELETE" autoCapitalize="characters" />
          </Field>
          <FormError>{errorText(wipe.error)}</FormError>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={wipe.isPending} disabled={!password || confirm !== 'DELETE'}>
              Delete regular app data forever
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
