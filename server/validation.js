import { z } from 'zod';
import { allowedContentFields, seedCatalog, isContentType, contentSummary, slugify } from './catalog.js';
import { ApiError } from './errors.js';

const email = z.string().trim().email().max(255).transform((value) => value.toLowerCase());
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const type = z.string().refine(isContentType, { message: 'Unknown content type.' });
const newPassword = z.string().min(10).max(128).refine((value) => Buffer.byteLength(value, 'utf8') <= 72, {
  message: 'Password must be 72 bytes or fewer.',
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80), email, password: newPassword,
}).strict();
export const loginSchema = z.object({ email, password: z.string().min(1).max(128) }).strict();
export const profileSchema = z.object({ name: z.string().trim().min(2).max(80) }).strict();
export const passwordSchema = z.object({ currentPassword: z.string().min(1).max(128), newPassword }).strict();
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80), email,
  subject: z.string().trim().min(3).max(140), message: z.string().trim().min(10).max(3000),
}).strict();
export const favoriteSchema = z.object({ type, slug }).strict();
export const progressSchema = z.object({ type, slug, completed: z.boolean() }).strict();
export const commentSchema = z.object({ text: z.string().trim().min(3).max(2000) }).strict();

export function validateType(value) {
  return type.parse(value);
}

export function validateSlug(value) {
  return slug.parse(value);
}

function cleanValue(value, depth = 0) {
  if (depth > 4) throw new ApiError(400, 'INVALID_CONTENT', 'Content is nested too deeply.');
  if (value === null) return null;
  if (typeof value === 'string') {
    if (value.length > 8000) throw new ApiError(400, 'INVALID_CONTENT', 'Content field is too long.');
    return value.trim();
  }
  if (typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) return value;
  if (Array.isArray(value)) {
    if (value.length > 40) throw new ApiError(400, 'INVALID_CONTENT', 'Content list is too long.');
    return value.map((item) => cleanValue(item, depth + 1));
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    if (entries.length > 40) throw new ApiError(400, 'INVALID_CONTENT', 'Content object has too many fields.');
    return Object.fromEntries(entries.map(([key, item]) => {
      if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(key) || ['__proto__', 'prototype', 'constructor'].includes(key)) {
        throw new ApiError(400, 'INVALID_CONTENT', 'Invalid content field name.');
      }
      return [key, cleanValue(item, depth + 1)];
    }));
  }
  throw new ApiError(400, 'INVALID_CONTENT', 'Content contains an unsupported value.');
}

function matchesShape(value, example) {
  if (example === null) return value === null || typeof value === 'string';
  if (Array.isArray(example)) return Array.isArray(value) && value.every((entry) => !example.length || matchesShape(entry, example[0]));
  if (example && typeof example === 'object') {
    return value && typeof value === 'object' && !Array.isArray(value) &&
      Object.entries(example).every(([key, sample]) => Object.hasOwn(value, key) && matchesShape(value[key], sample));
  }
  return typeof value === typeof example;
}

export function validateContentBody(contentType, body, expectedSlug) {
  validateType(contentType);
  const wrapper = z.object({ data: z.record(z.string(), z.unknown()), published: z.boolean().optional() }).strict().parse(body);
  const allowed = allowedContentFields[contentType];
  const fields = Object.entries(wrapper.data);
  if (fields.length > 40) throw new ApiError(400, 'INVALID_CONTENT', 'Too many content fields.');
  for (const [key] of fields) {
    if (!allowed.has(key)) throw new ApiError(400, 'INVALID_CONTENT', `Field "${key}" is not allowed for ${contentType}.`);
  }
  const data = Object.fromEntries(fields.map(([key, value]) => [key, cleanValue(value)]));
  const example = seedCatalog[contentType][0];
  for (const [key, sample] of Object.entries(example)) {
    if (key === 'id') continue;
    if (!Object.hasOwn(data, key) || !matchesShape(data[key], sample)) {
      throw new ApiError(400, 'INVALID_CONTENT', `Field "${key}" is required and must match its collection format.`);
    }
  }
  const title = data.name || data.title;
  if (typeof title !== 'string' || title.length < 2 || title.length > 160) {
    throw new ApiError(400, 'INVALID_CONTENT', 'Name or title must be between 2 and 160 characters.');
  }
  const id = data.id || slugify(title);
  validateSlug(id);
  if (expectedSlug && id !== expectedSlug) throw new ApiError(400, 'IMMUTABLE_SLUG', 'The content ID cannot be changed.');
  if (data.image && (typeof data.image !== 'string' || !(/^(https:\/\/|\/images\/)/.test(data.image)))) {
    throw new ApiError(400, 'INVALID_IMAGE', 'Image must be an HTTPS URL or a local /images/ path.');
  }
  data.id = id;
  return {
    slug: id, data,
    title, summary: contentSummary(data), image: data.image || '',
    category: data.category || data.type || data.parent || data.field || 'General',
    ...(wrapper.published === undefined ? {} : { published: wrapper.published }),
  };
}