import { useEffect, useState } from 'react';
import { api } from '@/api/client';
import { Button } from './ui/Button';
import { Card } from './ui/bits';

const supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

function keyBytes(key) {
  const raw = atob(key.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(key.length / 4) * 4, '='));
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export function PushSettings() {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [worker, setWorker] = useState(null);
  useEffect(() => {
    if (!supported) return;
    let live = true;
    async function load() {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.active) return;
      const sub = await registration.pushManager.getSubscription();
      const status = sub && await api('/push/status', { method: 'POST', body: { endpoint: sub.endpoint } });
      if (live) {
        setWorker(registration);
        setEnabled(Boolean(status?.enabled));
      }
    }
    load().catch(() => setMessage('Could not check this device. Reload to retry.'));
    return () => { live = false; };
  }, []);

  async function change() {
    setBusy(true);
    setMessage('');
    try {
      if (!enabled && await Notification.requestPermission() !== 'granted') {
        setMessage('Allow notifications in your browser settings to enable reminders.');
        return;
      }
      let sub = await worker.pushManager.getSubscription();
      if (enabled) {
        if (sub) {
          await api('/push', { method: 'DELETE', body: { endpoint: sub.endpoint } });
          await sub.unsubscribe();
        }
        setEnabled(false);
      } else {
        const { publicKey } = await api('/push/key');
        const key = keyBytes(publicKey);
        if (sub && String(new Uint8Array(sub.options.applicationServerKey)) !== String(key)) {
          await sub.unsubscribe();
          sub = null;
        }
        sub ??= await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
        await api('/push', { method: 'POST', body: sub.toJSON() });
        setEnabled(true);
      }
    } catch {
      setMessage('Could not update push notifications. Check browser permissions and try again.');
    } finally { setBusy(false); }
  }

  return <Card className="space-y-2 p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="font-sans text-base font-bold">Device notifications</h2>
      {worker && <Button variant="soft" loading={busy} onClick={change}>{enabled ? 'Turn off' : 'Enable push'}</Button>}
    </div>
    <p className="text-sm text-muted">{message || (!supported ? 'Use a supported browser. On iPhone, add this site to the Home Screen and open it there.'
      : !worker ? 'Push needs the deployed app with an active service worker. Reload after installation.'
      : enabled ? 'Enabled for this sign-in. Alerts hide reminder text and may arrive late if the server sleeps.'
      : 'Receive private alerts on this device, even with the app closed.')}</p>
  </Card>;
}
