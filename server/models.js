import mongoose, { Schema } from 'mongoose';
import { contentTypes } from './catalog.js';

const contentSchema = new Schema({
  type: { type: String, required: true, enum: contentTypes, index: true },
  slug: { type: String, required: true, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  title: { type: String, required: true, maxlength: 160 },
  summary: { type: String, default: '', maxlength: 8000 },
  image: { type: String, default: '' },
  category: { type: String, default: 'General' },
  position: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
  data: { type: Schema.Types.Mixed, required: true },
}, { timestamps: true });
contentSchema.index({ type: 1, slug: 1 }, { unique: true });
contentSchema.index({ published: 1, type: 1, position: 1 });
contentSchema.index({ title: 'text', summary: 'text' });

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true, maxlength: 255 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  tokenVersion: { type: Number, default: 0, select: false },
}, { timestamps: true });

const favoriteSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: contentTypes, required: true },
  slug: { type: String, required: true },
}, { timestamps: true });
favoriteSchema.index({ user: 1, type: 1, slug: 1 }, { unique: true });

const progressSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: contentTypes, required: true },
  slug: { type: String, required: true },
  completed: { type: Boolean, default: true },
}, { timestamps: true });
progressSchema.index({ user: 1, type: 1, slug: 1 }, { unique: true });

const commentSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: contentTypes, required: true },
  slug: { type: String, required: true },
  text: { type: String, required: true, trim: true, minlength: 3, maxlength: 2000 },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
}, { timestamps: true });
commentSchema.index({ type: 1, slug: 1, status: 1, createdAt: -1 });

const contactSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 255 },
  subject: { type: String, required: true, trim: true, maxlength: 140 },
  message: { type: String, required: true, trim: true, maxlength: 3000 },
  status: { type: String, enum: ['unread', 'read', 'resolved'], default: 'unread', index: true },
}, { timestamps: true });

const metaSchema = new Schema({ key: { type: String, required: true, unique: true }, value: Schema.Types.Mixed });

export const Content = mongoose.model('Content', contentSchema);
export const User = mongoose.model('User', userSchema);
export const Favorite = mongoose.model('Favorite', favoriteSchema);
export const Progress = mongoose.model('Progress', progressSchema);
export const Comment = mongoose.model('Comment', commentSchema);
export const ContactMessage = mongoose.model('ContactMessage', contactSchema);
export const Meta = mongoose.model('Meta', metaSchema);