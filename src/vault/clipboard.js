import { toast } from 'sonner';

let generation = 0;

// Compare a short-lived keyed digest so the timer needn't retain the password.
// Never request read access or blindly clear something copied afterwards.
function scheduleClear(key, digest, id) {
  setTimeout(async () => {
    try {
      if (id !== generation || !document.hasFocus()) return;
      const access = await navigator.permissions.query({ name: 'clipboard-read' });
      if (access.state !== 'granted') return;
      const current = await navigator.clipboard.readText();
      const matches = await crypto.subtle.verify('HMAC', key, digest, new TextEncoder().encode(current));
      if (matches && id === generation) await navigator.clipboard.writeText('');
    } catch {
      // Browser permissions, focus and clipboard history are outside app control.
    }
  }, 30000);
}

export async function copySecret(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    toast.error('Clipboard unavailable. Check browser permissions.');
    return;
  }
  const id = ++generation;
  toast('Copied. Clear your clipboard and its history after use.');
  try {
    const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
    const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
    scheduleClear(key, digest, id);
  } catch {
    // Clearing is best effort only.
  }
}
