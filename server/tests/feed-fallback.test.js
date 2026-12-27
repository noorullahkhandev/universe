import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldUsePublicFeed, publicFeedReason } from '../../src/lib/feedFallback.js';

test('missing or unavailable API routes use read-only public feeds', () => {
  for (const status of [0, 404, 408, 425, 500, 502, 503, 504]) {
    assert.equal(shouldUsePublicFeed({ status }), true, `status ${status} should allow public fallback`);
  }
  assert.equal(shouldUsePublicFeed({ status: 429 }), false, 'rate-limit responses must remain visible to the user');
  assert.match(publicFeedReason({ status: 404 }), /endpoint is not available/);
  assert.match(publicFeedReason({ status: 0 }), /could not be reached/);
});

test('authentication and validation failures never trigger a public fallback', () => {
  for (const status of [400, 401, 403, 409, 422]) {
    assert.equal(shouldUsePublicFeed({ status }), false, `status ${status} must remain visible to the user`);
  }
  const controller = new AbortController();
  controller.abort();
  assert.equal(shouldUsePublicFeed({ status: 404 }, controller.signal), false);
});
