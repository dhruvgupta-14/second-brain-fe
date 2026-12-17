/**
 * Every request goes through here.
 *  • Cookies carry the session (HTTP-only: this code never sees the session token).
 *  • The CSRF token lives in memory only and is sent on state-changing requests.
 *  • Responses use the server's { success, data | error } envelope.
 */
let csrfToken = null;
export const setCsrfToken = (token) => {
  csrfToken = token;
};

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const toSearch = (query) => {
  if (!query) return '';
  const params = new URLSearchParams(
    Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => [k, String(v)]),
  ).toString();
  return params ? `?${params}` : '';
};

async function send(path, init) {
  let res;
  try {
    res = await fetch(`/api${path}`, { credentials: 'same-origin', ...init });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', "Can't reach the server. Check your connection and try again.");
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    /* non-JSON body */
  }

  if (!res.ok || !payload?.success) {
    const err = payload?.error;
    const fallback = res.status >= 500 || res.status === 0 ? 'The server is waking up or unavailable. Try again in a moment.' : 'Something went wrong. Try again.';
    throw new ApiError(res.status, err?.code ?? 'UNKNOWN_ERROR', err?.message ?? fallback, err?.details);
  }
  return payload.data;
}

/** JSON request: api('/items', { method: 'POST', body: {...}, query: {...} }) */
export function api(path, { method = 'GET', body, query, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (method !== 'GET' && csrfToken) headers['X-CSRF-Token'] = csrfToken;
  return send(`${path}${toSearch(query)}`, {
    signal,
    ...(path.startsWith('/vault') && { mode: 'same-origin', cache: 'no-store', redirect: 'error', referrerPolicy: 'same-origin' }),
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

/** Multipart upload (the browser sets the boundary header itself). */
export function upload(path, formData) {
  const headers = { Accept: 'application/json' };
  if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  return send(path, { method: 'POST', headers, body: formData });
}

/** First validation message for a field, or the general message. */
export function errorText(error, field) {
  if (!error) return null;
  if (field) return error.details?.[field]?.[0] ?? null;
  const first = error.details && Object.values(error.details)[0]?.[0];
  return first || error.message || 'Something went wrong.';
}
