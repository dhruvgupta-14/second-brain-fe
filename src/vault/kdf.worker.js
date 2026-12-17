import { argon2id } from '@noble/hashes/argon2.js';

// RFC 9106 second recommended profile. No parameters come from the server.
self.onmessage = async ({ data: { password, salt } }) => {
  let bytes;
  try {
    bytes = argon2id(password, salt, { m: 65536, t: 3, p: 4, dkLen: 32 });
    const key = await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
    self.postMessage(key);
  } catch {
    self.postMessage(null);
  } finally {
    password.fill(0);
    bytes?.fill(0);
  }
};
