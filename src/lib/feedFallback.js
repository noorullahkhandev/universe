// Read-only public feeds can keep working when the API is missing or temporarily down.
// Never bypass authentication, validation, or rate-limit responses from the backend.
const FALLBACK_STATUSES = new Set([404, 408, 425, 500, 502, 503, 504]);

export function shouldUsePublicFeed(error, signal) {
  if (signal?.aborted) return false;
  const status = Number(error?.status || 0);
  return status === 0 || FALLBACK_STATUSES.has(status);
}

export function publicFeedReason(error) {
  const status = Number(error?.status || 0);
  if (status === 404) return 'The UNIVERSE tracking endpoint is not available at this API address.';
  if (status === 0) return 'The UNIVERSE API could not be reached.';
  return 'The UNIVERSE API is temporarily unavailable.';
}
