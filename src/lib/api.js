const configuredBase = import.meta.env.VITE_API_URL;
const apiBase = (configuredBase || (import.meta.env.DEV ? `http://${window.location.hostname}:4000/api` : '/api')).replace(/\/+$/, '');

export class ApiRequestError extends Error {
  constructor(message, status = 0, code = 'API_UNAVAILABLE', details) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(path, { method = 'GET', body, signal, timeoutMs = 10000 } = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), Math.min(Math.max(timeoutMs, 1000), 30000));
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    const response = await fetch(`${apiBase}${path.startsWith('/') ? path : `/${path}`}`, {
      method, credentials: 'include', cache: 'no-store', signal: controller.signal,
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    let payload = null;
    if (isJson) {
      try { payload = await response.json(); } catch { payload = null; }
    }

    if (!response.ok) {
      const error = payload?.error || {};
      if (response.status === 404) {
        throw new ApiRequestError(
          error.message || 'API endpoint not found (404). Check that the UNIVERSE backend is running and VITE_API_URL points to it.',
          response.status, error.code || 'API_ROUTE_NOT_FOUND', error.details,
        );
      }
      throw new ApiRequestError(
        error.message || `Request failed (${response.status}).`,
        response.status, error.code || 'REQUEST_FAILED', error.details,
      );
    }

    if (response.status === 204) return null;
    if (!isJson || !payload || typeof payload !== 'object') {
      throw new ApiRequestError(
        'The API returned a web page instead of JSON. Check that VITE_API_URL points to the UNIVERSE backend, not the frontend host.',
        502, 'API_INVALID_RESPONSE',
      );
    }
    return payload;
  } catch (error) {
    if (error instanceof ApiRequestError) throw error;
    if (signal?.aborted) throw error;
    throw new ApiRequestError('UNIVERSE could not reach the server. Check that the API and MongoDB are running.');
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener('abort', cancel);
  }
}
