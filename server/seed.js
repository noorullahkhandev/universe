import { seedCatalog, contentTypes, slugify, contentSummary } from './catalog.js';
import { Content, Meta } from './models.js';

export function serializeContent(doc) {
  const item = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return { ...item.data, id: item.slug, _id: String(item._id), published: item.published };
}

// $setOnInsert preserves admin edits and a seed marker keeps deletions from reappearing on restart.
export async function seedContent() {
  if (await Meta.exists({ key: 'initialSeedV1' })) return false;
  for (const type of contentTypes) {
    const operations = seedCatalog[type].map((original, index) => {
      const slug = original.id || slugify(original.name || original.title);
      const data = { ...original, id: slug };
      return {
        updateOne: {
          filter: { type, slug },
          update: { $setOnInsert: {
            type, slug, data,
            title: original.name || original.title,
            summary: contentSummary(original), image: original.image || '',
            category: original.category || original.type || original.parent || original.field || 'General',
            position: index, published: true,
          } },
          upsert: true,
        },
      };
    });
    if (operations.length) await Content.bulkWrite(operations, { ordered: false });
  }
  await Meta.updateOne({ key: 'initialSeedV1' }, { $setOnInsert: { key: 'initialSeedV1', value: new Date().toISOString() } }, { upsert: true });
  return true;
}