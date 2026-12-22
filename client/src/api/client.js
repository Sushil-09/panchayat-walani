import axios from 'axios';

// Single shared axios instance routed through same-origin /api
// (Vercel rewrite in production, Vite dev proxy in local development).
export const apiClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
  },
});

let csrfToken = null;
let csrfPromise = null;

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

function setRequestHeader(config, name, value) {
  if (!config.headers) config.headers = {};
  if (typeof config.headers.set === 'function') {
    config.headers.set(name, value);
  } else {
    config.headers[name] = value;
  }
}

export function setCsrfToken(token) {
  csrfToken = token || null;
}

export async function ensureCsrfToken(forceRefresh = false) {
  if (!forceRefresh && csrfToken) return csrfToken;

  // Deduplicate concurrent token fetches so responses cannot overwrite each other's cookie.
  if (!csrfPromise) {
    csrfPromise = apiClient
      .get('/csrf-token', {
        _skipCsrf: true,
      })
      .then((res) => {
        const token = res.data?.csrfToken || null;
        if (!token) throw new Error('Could not initialize security token.');
        csrfToken = token;
        return token;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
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

// Attach X-CSRF-Token on every mutating request (POST/PUT/PATCH/DELETE).
apiClient.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();

  if (MUTATING_METHODS.has(method) && !config._skipCsrf) {
    const token = await ensureCsrfToken();
    setRequestHeader(config, 'X-CSRF-Token', token);
  }

  // Let the browser set multipart/form-data boundary for FormData uploads.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    if (typeof config.headers?.delete === 'function') {
      config.headers.delete('Content-Type');
    } else if (config.headers) {
      delete config.headers['Content-Type'];
    }
  }

  return config;
});

// Keep token in sync & auto-refetch + retry once if the CSRF cookie/token is missing or invalid.
apiClient.interceptors.response.use(
  (response) => {
    if (response.data?.csrfToken) {
      csrfToken = response.data.csrfToken;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const data = error.response?.data || null;
    const code = data?.code;

    const isCsrfError =
      status === 403 && (code === 'CSRF_MISSING' || code === 'CSRF_INVALID');

    if (isCsrfError && originalRequest && !originalRequest._csrfRetry && !originalRequest._skipCsrf) {
      originalRequest._csrfRetry = true;
      csrfToken = null;
      const freshToken = await ensureCsrfToken(true);
      setRequestHeader(originalRequest, 'X-CSRF-Token', freshToken);
      return apiClient(originalRequest);
    }

    return Promise.reject(
      new ApiError(
        data?.message || error.message || `Request failed (${status || 'network error'})`,
        status || 0,
        data
      )
    );
  }
);

export async function apiRequest(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await apiClient.request({
    url: path,
    method: method.toUpperCase(),
    data: body,
    headers,
  });
  return res.data;
}
