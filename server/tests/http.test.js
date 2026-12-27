import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';

test('API returns JSON for missing routes and requires a session for private data', async () => {
  const server = app.listen(0);
  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    const missing = await fetch(`http://127.0.0.1:${port}/api/not-a-route`, { headers: { Accept: 'application/json' } });
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error.code, 'ROUTE_NOT_FOUND');

    const health = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(health.status, 503);
    assert.equal((await health.json()).liveTracking, true);

    const privateResponse = await fetch(`http://127.0.0.1:${port}/api/me/favorites`, { headers: { Accept: 'application/json' } });
    assert.equal(privateResponse.status, 401);
    assert.equal((await privateResponse.json()).error.code, 'AUTH_REQUIRED');

    const adminResponse = await fetch(`http://127.0.0.1:${port}/api/admin/stats`);
    assert.equal(adminResponse.status, 401);

    const invalidContact = await fetch(`http://127.0.0.1:${port}/api/contact`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', subject: 'Hi', message: 'short' }),
    });
    assert.equal(invalidContact.status, 400);
    assert.equal((await invalidContact.json()).error.code, 'VALIDATION_ERROR');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});