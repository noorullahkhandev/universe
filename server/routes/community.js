import { Router } from 'express';
import { Content, Comment, ContactMessage } from '../models.js';
import { requireAuth } from '../auth.js';
import { ApiError } from '../errors.js';
import { commentSchema, contactSchema, validateType, validateSlug } from '../validation.js';

const router = Router();

router.get('/comments/:type/:slug', async (req, res) => {
  const type = validateType(req.params.type);
  const slug = validateSlug(req.params.slug);
  const items = await Comment.find({ type, slug, status: 'approved' }).sort({ createdAt: -1 }).limit(50)
    .select('text createdAt user').populate('user', 'name').lean();
  res.json({ items: items.map((item) => ({ id: String(item._id), text: item.text, createdAt: item.createdAt, author: item.user?.name || 'Explorer' })) });
});

router.post('/comments/:type/:slug', requireAuth, async (req, res) => {
  const type = validateType(req.params.type);
  const slug = validateSlug(req.params.slug);
  const { text } = commentSchema.parse(req.body);
  if (!(await Content.exists({ type, slug, published: true }))) throw new ApiError(404, 'NOT_FOUND', 'This topic is not available.');
  const item = await Comment.create({ user: req.user._id, type, slug, text });
  res.status(201).json({ item: { id: String(item._id), text: item.text, status: item.status }, message: 'Comment submitted for review.' });
});

router.post('/contact', async (req, res) => {
  const message = contactSchema.parse(req.body);
  const item = await ContactMessage.create(message);
  res.status(201).json({ id: String(item._id), message: 'Thanks for reaching out. Your message has been received.' });
});

export default router;