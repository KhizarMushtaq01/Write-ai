const mongoose = require('mongoose');

const contentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'Untitled' },
  type: { type: String, enum: ['blog', 'email', 'ad', 'social', 'product', 'seo', 'custom'], required: true },
  prompt: { type: String, required: true },
  result: { type: String, required: true },
  wordCount: { type: Number, default: 0 },
  language: { type: String, default: 'English' },
  tone: { type: String, default: 'professional' },
  keywords: [String],
  isSaved: { type: Boolean, default: false },
  creditsUsed: { type: Number, default: 1 },
  status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' }
}, { timestamps: true });

module.exports = mongoose.model('Content', contentSchema);
