const Blog = require('../models/Blog');
const apiResponse = require('../utils/apiResponse');

const getAll = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 9, status = 'published' } = req.query;
    const filter = { status };
    if (category && category !== 'All') filter.category = category;
    if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { excerpt: new RegExp(search, 'i') }, { tags: new RegExp(search, 'i') }];
    const total = await Blog.countDocuments(filter);
    const blogs = await Blog.find(filter).populate('author', 'name avatar').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    return apiResponse.success(res, { blogs, total, pages: Math.ceil(total / limit), page: parseInt(page) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getOne = async (req, res) => {
  try {
    const blog = await Blog.findOneAndUpdate({ slug: req.params.slug, status: 'published' }, { $inc: { views: 1 } }, { new: true }).populate('author', 'name avatar');
    if (!blog) return apiResponse.error(res, 'Blog post not found', 404);
    return apiResponse.success(res, blog);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const create = async (req, res) => {
  try {
    const blog = await Blog.create({ ...req.body, author: req.user._id });
    return apiResponse.success(res, blog, 'Blog created', 201);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const update = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, author: req.user._id };
    const blog = await Blog.findOneAndUpdate(filter, req.body, { new: true });
    if (!blog) return apiResponse.error(res, 'Blog not found', 404);
    return apiResponse.success(res, blog, 'Blog updated');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const remove = async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, author: req.user._id };
    const blog = await Blog.findOneAndDelete(filter);
    if (!blog) return apiResponse.error(res, 'Blog not found', 404);
    return apiResponse.success(res, null, 'Blog deleted');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { getAll, getOne, create, update, remove };
