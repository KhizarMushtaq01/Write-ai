const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, lowercase: true },
  content: { type: String, required: true },
  excerpt: { type: String, maxlength: 300 },
  coverImage: { type: String, default: '' },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, enum: ['AI', 'Marketing', 'Writing', 'SEO', 'Business', 'Technology', 'Tips'], default: 'AI' },
  tags: [String],
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  readTime: { type: Number, default: 5 },
  views: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  metaTitle: { type: String },
  metaDescription: { type: String }
}, { timestamps: true });

blogSchema.pre('save', function (next) {
  if (!this.slug && this.title) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  if (this.content) {
    const wordCount = this.content.replace(/<[^>]+>/g, '').split(/\s+/).length;
    this.readTime = Math.max(1, Math.ceil(wordCount / 200));
  }
  next();
});

module.exports = mongoose.model('Blog', blogSchema);
