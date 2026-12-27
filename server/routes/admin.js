import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '../auth.js';
import { Content, User, Favorite, Progress, Comment, ContactMessage } from '../models.js';
import { ApiError } from '../errors.js';
import { validateContentBody, validateType, validateSlug } from '../validation.js';
import { serializeContent } from '../seed.js';

const router = Router();
router.use(requireAuth, requireAdmin);

router.get('/stats', async (req, res) => {
  const [users, topics, favorites, lessons, pendingComments, unreadMessages] = await Promise.all([
    User.countDocuments(), Content.countDocuments(), Favorite.countDocuments(),
    Progress.countDocuments({ completed: true }), Comment.countDocuments({ status: 'pending' }),
    ContactMessage.countDocuments({ status: 'unread' }),
  ]);
  res.json({ users, topics, favorites, lessons, pendingComments, unreadMessages });
});

router.get('/content/:type', async (req, res) => {
  const type = validateType(req.params.type);
  const docs = await Content.find({ type }).sort({ position: 1, createdAt: 1 }).lean();
  res.json({ items: docs.map(serializeContent) });
});

router.post('/content/:type', async (req, res) => {
  const type = validateType(req.params.type);
  const input = validateContentBody(type, req.body);
  if (await Content.exists({ type, slug: input.slug })) throw new ApiError(409, 'ALREADY_EXISTS', 'A topic with this ID already exists.');
  const position = await Content.countDocuments({ type });
  const doc = await Content.create({ type, ...input, position });
  res.status(201).json({ item: serializeContent(doc) });
});

router.put('/content/:type/:slug', async (req, res) => {
  const type = validateType(req.params.type);
  const slug = validateSlug(req.params.slug);
  const doc = await Content.findOne({ type, slug });
  if (!doc) throw new ApiError(404, 'NOT_FOUND', 'Topic not found.');
  const input = validateContentBody(type, req.body, slug);
  Object.assign(doc, input);
  await doc.save();
  res.json({ item: serializeContent(doc) });
});

router.delete('/content/:type/:slug', async (req, res) => {
  const type = validateType(req.params.type);
  const slug = validateSlug(req.params.slug);
  const result = await Content.deleteOne({ type, slug });
  if (!result.deletedCount) throw new ApiError(404, 'NOT_FOUND', 'Topic not found.');
  await Promise.all([
    Favorite.deleteMany({ type, slug }), Progress.deleteMany({ type, slug }), Comment.deleteMany({ type, slug }),
  ]);
  res.json({ message: 'Topic and associated activity removed.' });
});

router.get('/comments', async (req, res) => {
  const allowed = ['pending', 'approved', 'rejected'];
  const status = allowed.includes(req.query.status) ? req.query.status : 'pending';
  const items = await Comment.find({ status }).sort({ createdAt: -1 }).limit(100).populate('user', 'name email').lean();
  res.json({ items });
});

router.patch('/comments/:id', async (req, res) => {
  const { status } = z.object({ status: z.enum(['pending', 'approved', 'rejected']) }).strict().parse(req.body);
  const item = await Comment.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after', runValidators: true });
  if (!item) throw new ApiError(404, 'NOT_FOUND', 'Comment not found.');
  res.json({ item });
});

router.delete('/comments/:id', async (req, res) => {
  const result = await Comment.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) throw new ApiError(404, 'NOT_FOUND', 'Comment not found.');
  res.json({ message: 'Comment removed.' });
});

router.get('/messages', async (req, res) => {
  const allowed = ['unread', 'read', 'resolved'];
  const filter = allowed.includes(req.query.status) ? { status: req.query.status } : {};
  const items = await ContactMessage.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ items });
});

router.patch('/messages/:id', async (req, res) => {
  const { status } = z.object({ status: z.enum(['unread', 'read', 'resolved']) }).strict().parse(req.body);
  const item = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after', runValidators: true });
  if (!item) throw new ApiError(404, 'NOT_FOUND', 'Message not found.');
  res.json({ item });
});

router.delete('/messages/:id', async (req, res) => {
  const result = await ContactMessage.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) throw new ApiError(404, 'NOT_FOUND', 'Message not found.');
  res.json({ message: 'Message permanently removed.' });
});

export default router;