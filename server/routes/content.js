import { Router } from 'express';
import { Content } from '../models.js';
import { contentTypes, hrefFor } from '../catalog.js';
import { ApiError } from '../errors.js';
import { validateSlug, validateType } from '../validation.js';
import { serializeContent } from '../seed.js';

const router = Router();
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/bootstrap', async (req, res) => {
  const collections = await Promise.all(contentTypes.map(async (type) => {
    const docs = await Content.find({ type, published: true }).sort({ position: 1, createdAt: 1 }).lean();
    return [type, docs.map(serializeContent)];
  }));
  res.set('Cache-Control', 'private, max-age=30');
  res.json({ catalogs: Object.fromEntries(collections) });
});

router.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 100);
  const category = req.query.category;
  const filter = { published: true };
  if (category && category !== 'All') filter.type = validateType(category);
  if (q) {
    const match = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: match }, { summary: match }, { category: match }];
  } else {
    filter.$or = [{ slug: { $in: ['earth', 'mars', 'europa', 'webb', 'milky-way', 'neil-armstrong'] } }];
  }
  const docs = await Content.find(filter).sort({ position: 1 }).limit(60).lean();
  const results = docs.map((item) => ({
    id: item.slug, name: item.title, category: item.type,
    description: item.summary, image: item.image, to: hrefFor(item.type, item.slug),
  }));
  res.json({ results, total: results.length });
});

router.get('/content/:type', async (req, res) => {
  const type = validateType(req.params.type);
  const page = Math.min(1000, Math.max(1, Number.parseInt(req.query.page, 10) || 1));
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 24));
  const filter = { type, published: true };
  if (typeof req.query.category === 'string' && req.query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(req.query.category.trim().slice(0, 80))}$`, 'i');
  }
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    const match = new RegExp(escapeRegex(req.query.q.trim().slice(0, 100)), 'i');
    filter.$or = [{ title: match }, { summary: match }];
  }
  const [docs, total] = await Promise.all([
    Content.find(filter).sort({ position: 1, createdAt: 1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Content.countDocuments(filter),
  ]);
  res.json({ items: docs.map(serializeContent), total, page, pageSize });
});

router.get('/content/:type/:slug', async (req, res) => {
  const type = validateType(req.params.type);
  const slug = validateSlug(req.params.slug);
  const doc = await Content.findOne({ type, slug, published: true }).lean();
  if (!doc) throw new ApiError(404, 'NOT_FOUND', 'This topic was not found.');
  res.json({ item: serializeContent(doc) });
});

export default router;