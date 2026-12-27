import test from 'node:test';
import assert from 'node:assert/strict';
import { contentTypes, seedCatalog, slugify, hrefFor } from '../catalog.js';
import { validateContentBody, registerSchema } from '../validation.js';

test('every seeded collection has unique, addressable entries', () => {
  for (const type of contentTypes) {
    const slugs = seedCatalog[type].map((item) => item.id || slugify(item.name || item.title));
    assert.ok(slugs.length > 0, `${type} must have seed data`);
    assert.equal(new Set(slugs).size, slugs.length, `${type} must have unique slugs`);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});

test('content editor accepts the complete astronomy record', () => {
  const item = seedCatalog.planets[2];
  const result = validateContentBody('planets', { data: item, published: true });
  assert.equal(result.slug, 'earth');
  assert.equal(result.title, 'Earth');
  assert.equal(result.data.facts.length, item.facts.length);
});

test('content editor rejects unsafe and incomplete records', () => {
  const item = seedCatalog.planets[2];
  assert.throws(() => validateContentBody('planets', { data: { ...item, role: 'admin' } }));
  assert.throws(() => validateContentBody('planets', { data: { id: 'broken', name: 'Broken' } }));
  assert.throws(() => validateContentBody('planets', { data: item }, 'mars'));
  assert.throws(() => validateContentBody('planets', { data: { ...item, image: 'javascript:alert(1)' } }));
});

test('registration rejects weak passwords and elevated role', () => {
  assert.equal(registerSchema.safeParse({ name: 'Ada', email: 'ADA@example.com', password: 'longpassword123' }).data.email, 'ada@example.com');
  assert.equal(registerSchema.safeParse({ name: 'Ada', email: 'ada@example.com', password: 'short' }).success, false);
  assert.equal(registerSchema.safeParse({ name: 'Ada', email: 'ada@example.com', password: 'longpassword123', role: 'admin' }).success, false);
});

test('topic links never point at unknown client routes', () => {
  assert.equal(hrefFor('planets', 'earth'), '/planets/earth');
  assert.equal(hrefFor('news', 'story'), '/news?article=story');
  assert.equal(hrefFor('blackhole-topics', 'event-horizon'), '/black-holes');
});