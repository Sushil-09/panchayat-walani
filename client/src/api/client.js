const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

let csrfToken = null;

export function setCsrfToken(token) {
  csrfToken = token || null;
}

export async function ensureCsrfToken() {
  if (csrfToken) return csrfToken;
  const res = await fetch(`${API_BASE}/api/auth/csrf-token`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Could not initialize security token.');
  }
  const data = await res.json();
  csrfToken = data.csrfToken;
  return csrfToken;
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = data?.code || null;
    this.errors = data?.errors || [];
    this.data = data;
  }
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, isRetry = false } = {}) {
  const upperMethod = method.toUpperCase();
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(upperMethod);
  const requestHeaders = { ...headers };

  if (isMutating) {
    const token = await ensureCsrfToken();
    requestHeaders['X-CSRF-Token'] = token;
  }

  let fetchBody = body;
  if (body && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: upperMethod,
    headers: requestHeaders,
    credentials: 'include',
    body: fetchBody,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (data?.csrfToken) {
    csrfToken = data.csrfToken;
  }

  if (!res.ok) {
    // Refresh CSRF token once if it expired or went missing
    if (
      !isRetry &&
      res.status === 403 &&
      (data?.code === 'CSRF_MISSING' || data?.code === 'CSRF_INVALID')
    ) {
      csrfToken = null;
      await ensureCsrfToken();
      return apiRequest(path, { method, body, headers, isRetry: true });
    }

    throw new ApiError(
      data?.message || `Request failed (${res.status})`,
      res.status,
      data
    );
  }

  return data;
}
