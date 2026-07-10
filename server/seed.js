require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Blog = require('./models/Blog');
const connectDB = require('./config/db');

const seed = async () => {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Admin user
  const admin = await User.findOneAndUpdate({ email: 'admin@writeai.com' }, {
    name: 'WriteAI Admin', email: 'admin@writeai.com', password: 'Admin@123456',
    role: 'admin', plan: 'business', credits: 9999, isVerified: true
  }, { upsert: true, new: true });

  // Sample blogs
  const blogs = [
    { title: '10 Ways AI is Revolutionizing Content Marketing in 2025', slug: 'ai-revolutionizing-content-marketing-2025', excerpt: 'Discover how artificial intelligence is transforming the way marketers create, distribute, and optimize content at scale.', content: '<h2>Introduction</h2><p>Artificial intelligence has fundamentally changed the content marketing landscape...</p><h2>1. Automated Content Generation</h2><p>AI tools now produce first drafts in seconds...</p><h2>2. Personalization at Scale</h2><p>Machine learning models analyze user behavior...</p>', category: 'AI', tags: ['AI', 'Content Marketing', '2025'], status: 'published', featured: true, author: admin._id },
    { title: 'The Ultimate Guide to SEO-Optimized Blog Writing', slug: 'ultimate-guide-seo-optimized-blog-writing', excerpt: 'Learn the proven strategies and techniques to write blog posts that rank on Google and drive organic traffic.', content: '<h2>Why SEO Matters for Bloggers</h2><p>Search engine optimization is the foundation of organic traffic...</p>', category: 'SEO', tags: ['SEO', 'Blogging', 'Writing'], status: 'published', author: admin._id },
    { title: 'How to Write Email Campaigns That Actually Convert', slug: 'email-campaigns-that-convert', excerpt: 'Master the art of email copywriting with these battle-tested frameworks and templates.', content: '<h2>The Anatomy of a High-Converting Email</h2><p>Every great email has five core components...</p>', category: 'Marketing', tags: ['Email', 'Copywriting', 'Marketing'], status: 'published', author: admin._id },
    { title: 'GPT-4o vs Other AI Models: Which is Best for Content?', slug: 'gpt4o-vs-other-ai-models-content', excerpt: 'A comprehensive comparison of the top AI language models for content creation use cases.', content: '<h2>Overview of Leading AI Models</h2><p>The AI landscape has evolved dramatically...</p>', category: 'Technology', tags: ['GPT-4', 'AI', 'Comparison'], status: 'published', author: admin._id },
    { title: 'Building Your Brand Voice: A Practical Framework', slug: 'building-brand-voice-practical-framework', excerpt: 'Create a consistent, memorable brand voice that resonates with your target audience and builds loyalty.', content: '<h2>What Is Brand Voice?</h2><p>Brand voice is the distinct personality your business conveys...</p>', category: 'Business', tags: ['Branding', 'Marketing', 'Strategy'], status: 'published', author: admin._id },
    { title: 'Top 15 Content Writing Templates for Every Use Case', slug: 'top-15-content-writing-templates', excerpt: 'Save hours every week with these battle-tested content templates covering blogs, emails, ads, and social media.', content: '<h2>Why Templates Matter</h2><p>A great template is a framework for excellence...</p>', category: 'Writing', tags: ['Templates', 'Writing', 'Productivity'], status: 'published', author: admin._id }
  ];

  for (const b of blogs) {
    await Blog.findOneAndUpdate({ slug: b.slug }, b, { upsert: true, new: true });
  }

  console.log('✅ Seed complete!');
  console.log('👤 Admin: admin@writeai.com / Admin@123456');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
