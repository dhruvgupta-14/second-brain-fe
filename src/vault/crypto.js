import { api } from '@/api/client';

const utf8 = new TextEncoder();
const random = (length) => crypto.getRandomValues(new Uint8Array(length));
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
const decode = (value) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
function encode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

export class VaultError extends Error {}
export const limits = { name: 150, username: 320, password: 2048, url: 2048, category: 60, notes: 8000 };
export const emptyEntry = { name: '', username: '', password: '', url: '', category: '', notes: '', favorite: false };

export function generatePassword() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  return Array.from(random(24), (b) => alphabet[b & 63]).join('');
}

function derive(password, salt, signal) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./kdf.worker.js', import.meta.url), { type: 'module' });
    const fail = () => finish(null);
    const timer = setTimeout(fail, 90000);
    function finish(key) {
      clearTimeout(timer);
      signal.removeEventListener('abort', fail);
      worker.terminate();
      if (key) resolve(key);
      else reject(new VaultError('Key derivation failed. Check browser support and available memory.'));
    }
    signal.addEventListener('abort', fail, { once: true });
    worker.onmessage = ({ data }) => finish(data);
    worker.onerror = worker.onmessageerror = fail;
    const bytes = utf8.encode(password);
    worker.postMessage({ password: bytes, salt: decode(salt) }, [bytes.buffer]);
  });
}

export async function newKey(password, confirmation, signal) {
  if (password !== confirmation) throw new VaultError('The two master passwords differ.');
  if (password.trim().length < 16 || new Set(password).size < 8 || password.length > 256)
    throw new VaultError('Use 16–256 characters with at least 8 distinct characters. Try six random words.');
  const salt = encode(random(16));
  return { salt, key: await derive(password, salt, signal) };
}

function check(condition) {
  if (!condition) throw new VaultError('Invalid or unsupported encrypted vault.');
}

function checkBox(box) {
  check(box?.version === 1 && Number.isSafeInteger(box.revision) && box.revision > 0);
  check(typeof box.salt === 'string' && /^[A-Za-z0-9+/]{22}==$/.test(box.salt));
  check(typeof box.iv === 'string' && /^[A-Za-z0-9+/]{16}$/.test(box.iv));
  check(typeof box.ciphertext === 'string' && box.ciphertext.length >= 128 && box.ciphertext.length <= 900000);
  check(Object.keys(box).length === 5);
}

function checkEntries(entries) {
  check(Array.isArray(entries));
  const ids = new Set();
  for (const e of entries) {
    check(typeof e?.id === 'string' && /^[a-f0-9-]{36}$/.test(e.id) && !ids.has(e.id));
    ids.add(e.id);
    check(typeof e.favorite === 'boolean' && typeof e.updated === 'string' && Number.isFinite(Date.parse(e.updated)));
    check(Object.keys(e).length === Object.keys(limits).length + 3);
    for (const [field, limit] of Object.entries(limits)) check(typeof e[field] === 'string' && e[field].length <= limit);
    check(e.name.trim() && e.password && !/[\r\n]/.test(e.password));
  }
}

function algorithm({ salt, iv, revision }) {
  const additionalData = utf8.encode(`second-brain:vault:v1:${revision}:${salt}`);
  return { name: 'AES-GCM', iv: decode(iv), tagLength: 128, additionalData };
}

export async function readBox(signal) {
  const box = await api('/vault/read', { method: 'POST', body: {}, signal });
  if (box !== null) checkBox(box);
  return box;
}

export async function unlock(box, password, signal) {
  checkBox(box);
  const key = await derive(password, box.salt, signal);
  signal.throwIfAborted();
  let bytes;
  try {
    bytes = new Uint8Array(await crypto.subtle.decrypt(algorithm(box), key, decode(box.ciphertext)));
    signal.throwIfAborted();
    const { token, entries } = JSON.parse(new TextDecoder().decode(bytes));
    check(typeof token === 'string' && /^[a-f0-9]{64}$/.test(token));
    checkEntries(entries);
    return { box, key, token, entries };
  } catch {
    throw new VaultError('Could not unlock. Check the master password and the integrity of the vault.');
  } finally {
    bytes?.fill(0);
  }
}

// Rotate the write secret on every commit. Only its previous value and the
// replacement's hash cross the network outside the encrypted payload.
export async function saveVault(previous, entries, signal, replacement) {
  signal.throwIfAborted();
  checkEntries(entries);
  const key = replacement?.key ?? previous.key;
  const salt = replacement?.salt ?? previous.box.salt;
  const box = { version: 1, revision: (previous?.box.revision ?? 0) + 1, salt, iv: encode(random(12)) };
  const token = hex(random(32));
  const nextHash = hex(new Uint8Array(await crypto.subtle.digest('SHA-256', utf8.encode(token))));
  const bytes = utf8.encode(JSON.stringify({ token, entries }));
  // Pad JSON with legal trailing whitespace to hide small size changes.
  const padded = new Uint8Array(Math.ceil(bytes.length / 4096) * 4096).fill(32);
  padded.set(bytes);
  bytes.fill(0);
  try {
    if (padded.length > 671744) throw new VaultError('Vault full. Shorten notes or remove some entries first.');
    box.ciphertext = encode(new Uint8Array(await crypto.subtle.encrypt(algorithm(box), key, padded)));
  } finally {
    padded.fill(0);
  }
  signal.throwIfAborted();
  const result = await api('/vault', { method: 'PUT', body: { box, nextHash, proof: previous?.token ?? null }, signal });
  check(result?.revision === box.revision);
  return { box, key, token, entries };
}

export function downloadBackup(box) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(box)], { type: 'application/json' }));
  link.download = `vault-${new Date().toISOString().slice(0, 10)}-${box.revision}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export async function importEntries(file, password, current, signal) {
  if (!file || file.size > 1000000) throw new VaultError('Choose a vault backup smaller than 1 MB.');
  let box;
  try {
    box = JSON.parse(await file.text());
  } catch {
    throw new VaultError('Could not read the backup file.');
  }
  const { entries } = await unlock(box, password, signal);
  const identity = (entry) => JSON.stringify(Object.keys(emptyEntry).map((k) => entry[k]));
  const seen = new Set(current.map(identity));
  const added = [];
  for (const entry of entries) {
    const content = identity(entry);
    if (seen.has(content)) continue;
    seen.add(content);
    added.push({ ...entry, id: crypto.randomUUID() });
  }
  if (!added.length) throw new VaultError('No new entries found in that backup.');
  return added;
}
