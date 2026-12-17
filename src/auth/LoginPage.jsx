import { Eye, EyeOff, KeyRound, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { errorText } from '@/api/client';
import { Button } from '@/components/ui/Button';
import { FormError, Input } from '@/components/ui/Field';
import { greeting } from '@/lib/dates';
import { useAuth } from './AuthProvider';

export function LoginPage({ vault = false }) {
  const { login } = useAuth();
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError(null);
    try {
      await login(password);
    } catch (err) {
      setError(err.status === 429 ? err.message : errorText(err));
      setBusy(false);
    }
  };

  return (
    <main className="pt-safe pb-safe relative grid min-h-dvh place-items-center overflow-hidden px-5">
      {/* soft background glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-[360px] w-[360px] rounded-full bg-[#ffd36e]/25 blur-3xl" aria-hidden />

      <div className="relative w-full max-w-sm animate-rise">
        <div className="mb-8 flex flex-col items-center text-center">
          <img src="/icon.svg" alt="" className="mb-5 h-20 w-20 drop-shadow-xl" />
          <h1 className="text-[34px] font-semibold">{greeting()}</h1>
          <p className="mt-1.5 text-muted">{vault ? 'Sign in to Second Brain first. Keep your vault master password for the next screen.' : 'Your second brain is locked.'}</p>
        </div>

        <form onSubmit={submit} className="space-y-3 rounded-3xl border border-line/70 bg-card p-5 shadow-soft">
          <label htmlFor="password" className="flex items-center gap-2 text-[13px] font-semibold text-muted">
            <KeyRound className="h-4 w-4" /> Second Brain sign-in password
          </label>
          <div className="relative">
            <Input
              id="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-11 text-base"
              placeholder="••••••••••••"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-ink"
            >
              {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          <FormError>{error}</FormError>
          <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!password}>
            <Sparkles className="h-4 w-4" /> Unlock
          </Button>
        </form>
        <p className="mt-6 text-center text-[13px] text-muted">Just you. Everything you save stays private.</p>
      </div>
    </main>
  );
}
