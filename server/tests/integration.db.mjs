import test from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';

test('MongoDB-backed library, accounts, comments, contact, and admin editing work together', { timeout: 600000 }, async () => {
  const mongo = await MongoMemoryServer.create({ binary: { version: '8.0.12' } });
  process.env.MONGO_URI = mongo.getUri('universe_integration');
  process.env.JWT_SECRET = 'integration-test-only-secret-never-use-in-production';
  process.env.CLIENT_ORIGINS = 'http://localhost:5173';

  const [{ default: app }, { connectDatabase, disconnectDatabase }, { seedContent }, models] = await Promise.all([
    import('../app.js'), import('../db.js'), import('../seed.js'), import('../models.js'),
  ]);

  let server;
  try {
    await connectDatabase();
    await Promise.all([models.Content.init(), models.User.init(), models.Favorite.init(), models.Comment.init()]);
    assert.equal(await seedContent(), true);
    assert.equal(await seedContent(), false);

    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    let cookie = '';
    const request = async (path, { method = 'GET', body, authenticated = false } = {}) => {
      const response = await fetch(base + path, {
        method,
        headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(authenticated ? { Cookie: cookie } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const value = await response.json();
      return { response, value };
    };

    const bootstrap = await request('/bootstrap');
    assert.equal(bootstrap.response.status, 200);
    assert.equal(bootstrap.value.catalogs.planets.length, 8);
    assert.ok(bootstrap.value.catalogs.moons.length >= 10);
    assert.equal((await request('/content/planets/earth')).value.item.name, 'Earth');

    const originalFetch = globalThis.fetch;
    let providerRequests = 0;
    try {
      globalThis.fetch = (url, options) => {
        if (!String(url).startsWith('https://celestrak.org/')) return originalFetch(url, options);
        providerRequests += 1;
        const group = new URL(url).searchParams.get('GROUP');
        const id = group === 'STATIONS' ? 25544 : group === 'SCIENCE' ? 20580 : 43013;
        const record = {
          OBJECT_NAME: group === 'STATIONS' ? 'ISS (ZARYA)' : group === 'SCIENCE' ? 'HST' : 'NOAA 20',
          OBJECT_ID: '1998-067A', EPOCH: new Date().toISOString().replace('Z', ''),
          MEAN_MOTION: 15.49851344, ECCENTRICITY: 0.0007188, INCLINATION: 51.6309,
          RA_OF_ASC_NODE: 137.3474, ARG_OF_PERICENTER: 122.0842, MEAN_ANOMALY: 238.0845,
          EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: id,
          ELEMENT_SET_NO: 999, REV_AT_EPOCH: 59940, BSTAR: 0.00012971,
          MEAN_MOTION_DOT: 0.00006918, MEAN_MOTION_DDOT: 0,
        };
        return Promise.resolve(new Response(JSON.stringify([record]), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      };
      const first = await request('/live/satellites?track=25544');
      const second = await request('/live/satellites?track=25544');
      assert.equal(first.response.status, 200);
      assert.equal(first.value.satellites.length, 3);
      assert.ok(first.value.track.length > 0);
      assert.equal(second.response.status, 200);
      assert.equal(providerRequests, 3, 'the API should reuse cached element groups');
      assert.ok((await models.Meta.findOne({ key: 'orbit:STATIONS' }).lean())?.value?.records?.length);
    } finally {
      globalThis.fetch = originalFetch;
    }

    const registration = await request('/auth/register', { method: 'POST', body: {
      name: 'Ada Explorer', email: 'ada@example.com', password: 'safe-test-password-123',
    } });
    assert.equal(registration.response.status, 201);
    assert.equal(registration.value.user.role, 'user');
    cookie = registration.response.headers.get('set-cookie')?.split(';')[0] || '';
    assert.match(cookie, /^universe_session=/);
    assert.equal((await request('/auth/me', { authenticated: true })).value.user.name, 'Ada Explorer');
    assert.equal((await request('/admin/stats', { authenticated: true })).response.status, 403);

    assert.equal((await request('/me/favorites', { method: 'POST', authenticated: true, body: { type: 'planets', slug: 'earth' } })).response.status, 201);
    assert.equal((await request('/me/favorites', { authenticated: true })).value.items.length, 1);
    const progress = await request('/me/progress', { method: 'PUT', authenticated: true, body: { type: 'planets', slug: 'earth', completed: true } });
    assert.equal(progress.value.item.completed, true);
    assert.ok((await request('/search?q=earth')).value.results.some((item) => item.id === 'earth'));

    const note = await request('/comments/planets/earth', { method: 'POST', authenticated: true, body: { text: 'Why does Earth have a magnetic field?' } });
    assert.equal(note.response.status, 201);
    assert.equal(note.value.item.status, 'pending');
    assert.equal((await request('/comments/planets/earth')).value.items.length, 0);

    const contact = await request('/contact', { method: 'POST', body: {
      name: 'Ada Explorer', email: 'ada@example.com', subject: 'Planet data',
      message: 'I would like to learn more about magnetic fields.',
    } });
    assert.equal(contact.response.status, 201);

    await models.User.updateOne({ email: 'ada@example.com' }, { $set: { role: 'admin' } });
    assert.equal((await request('/admin/stats', { authenticated: true })).value.pendingComments, 1);
    const pending = (await request('/admin/comments', { authenticated: true })).value.items[0];
    assert.equal((await request(`/admin/comments/${pending._id}`, { method: 'PATCH', authenticated: true, body: { status: 'approved' } })).response.status, 200);
    assert.equal((await request('/comments/planets/earth')).value.items.length, 1);
    assert.equal((await request('/admin/messages', { authenticated: true })).value.items.length, 1);

    const original = (await request('/admin/content/planets', { authenticated: true })).value.items.find((item) => item.id === 'mars');
    const { _id, published, ...data } = original;
    data.description = 'Mars is a cold rocky planet with a history of flowing water.';
    const updated = await request('/admin/content/planets/mars', { method: 'PUT', authenticated: true, body: { data, published: true } });
    assert.equal(updated.response.status, 200);
    assert.equal((await request('/content/planets/mars')).value.item.description, data.description);

    const newMoon = { ...bootstrap.value.catalogs.moons[0] };
    delete newMoon._id;
    delete newMoon.published;
    newMoon.id = 'test-moon';
    newMoon.name = 'Test Moon';
    const draft = await request('/admin/content/moons', { method: 'POST', authenticated: true, body: { data: newMoon, published: false } });
    assert.equal(draft.response.status, 201);
    assert.equal((await request('/content/moons/test-moon')).response.status, 404);
    const publish = await request('/admin/content/moons/test-moon', { method: 'PUT', authenticated: true, body: { data: newMoon, published: true } });
    assert.equal(publish.response.status, 200);
    assert.equal((await request('/content/moons/test-moon')).value.item.name, 'Test Moon');
    assert.equal((await request('/admin/content/moons/test-moon', { method: 'DELETE', authenticated: true })).response.status, 200);
    assert.equal((await request('/content/moons/test-moon')).response.status, 404);

    assert.equal((await request('/auth/logout', { method: 'POST', authenticated: true })).response.status, 200);
    assert.equal((await request('/auth/me', { authenticated: true })).response.status, 401);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase();
    await mongo.stop();
  }
});