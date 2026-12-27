import { Router } from 'express';
import { Content, Favorite, Progress, Comment } from '../models.js';
import { requireAuth } from '../auth.js';
import { ApiError } from '../errors.js';
import { favoriteSchema, progressSchema, validateType, validateSlug } from '../validation.js';

const router = Router();
router.use(requireAuth);

async function requireTopic(type, slug) {
  const exists = await Content.exists({ type, slug, published: true });
  if (!exists) throw new ApiError(404, 'NOT_FOUND', 'This topic is not available.');
}

router.get('/favorites', async (req, res) => {
  const items = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 }).select('type slug createdAt').lean();
  res.json({ items });
});

router.post('/favorites', async (req, res) => {
  const { type, slug } = favoriteSchema.parse(req.body);
  await requireTopic(type, slug);
  await Favorite.updateOne({ user: req.user._id, type, slug }, { $setOnInsert: { user: req.user._id, type, slug } }, { upsert: true });
  res.status(201).json({ message: 'Saved to your library.', type, slug });
});

router.delete('/favorites/:type/:slug', async (req, res) => {
  const type = validateType(req.params.type);
  const slug = validateSlug(req.params.slug);
  await Favorite.deleteOne({ user: req.user._id, type, slug });
  res.json({ message: 'Removed from your library.', type, slug });
});

router.get('/progress', async (req, res) => {
  const items = await Progress.find({ user: req.user._id }).sort({ updatedAt: -1 }).select('type slug completed updatedAt').lean();
  res.json({ items });
});

router.put('/progress', async (req, res) => {
  const { type, slug, completed } = progressSchema.parse(req.body);
  const existing = !completed && await Progress.exists({ user: req.user._id, type, slug });
  if (!existing) await requireTopic(type, slug);
  const item = await Progress.findOneAndUpdate(
    { user: req.user._id, type, slug },
    { $set: { completed }, $setOnInsert: { user: req.user._id, type, slug } },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
  res.json({ item: { type: item.type, slug: item.slug, completed: item.completed, updatedAt: item.updatedAt } });
});

router.get('/comments', async (req, res) => {
  const items = await Comment.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50).select('type slug text status createdAt').lean();
  res.json({ items });
});

router.delete('/comments/:id', async (req, res) => {
  const result = await Comment.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!result.deletedCount) throw new ApiError(404, 'NOT_FOUND', 'Comment not found.');
  res.json({ message: 'Comment removed.' });
});

export default router;