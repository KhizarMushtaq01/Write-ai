const Content = require('../models/Content');
const User = require('../models/User');
const { generateContent } = require('../services/openaiService');
const apiResponse = require('../utils/apiResponse');

const CREDIT_COSTS = { short: 1, medium: 2, long: 4 };

const generate = async (req, res) => {
  try {
    const { type, topic, tone, keywords, length, language } = req.body;
    const user = await User.findById(req.user._id);
    const creditCost = CREDIT_COSTS[length] || 2;
    if (user.credits < creditCost) return apiResponse.error(res, `Not enough credits. This generation costs ${creditCost} credits. Please upgrade your plan.`, 402);

    const { result, wordCount, tokensUsed } = await generateContent({ type, topic, tone, keywords, length, language });

    user.credits -= creditCost;
    user.wordsGenerated += wordCount;
    user.documentsCreated += 1;
    await user.save();

    const content = await Content.create({
      userId: req.user._id, type,
      title: topic.substring(0, 80),
      prompt: topic, result, wordCount,
      language: language || 'English',
      tone: tone || 'professional',
      keywords: keywords || [],
      creditsUsed: creditCost
    });

    return apiResponse.success(res, { content, creditsRemaining: user.credits, tokensUsed }, 'Content generated successfully');
  } catch (err) {
    if (err.status === 429) return apiResponse.error(res, 'OpenAI rate limit reached. Please try again shortly.', 429);
    res.status(500).json({ success: false, message: err.message });
  }
};

const getAll = async (req, res) => {
  try {
    const { type, status, search, page = 1, limit = 12 } = req.query;
    const filter = { userId: req.user._id };
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { prompt: new RegExp(search, 'i') }];
    const total = await Content.countDocuments(filter);
    const content = await Content.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit));
    return apiResponse.success(res, { content, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getOne = async (req, res) => {
  try {
    const content = await Content.findOne({ _id: req.params.id, userId: req.user._id });
    if (!content) return apiResponse.error(res, 'Content not found', 404);
    return apiResponse.success(res, content);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const update = async (req, res) => {
  try {
    const content = await Content.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, req.body, { new: true });
    if (!content) return apiResponse.error(res, 'Content not found', 404);
    return apiResponse.success(res, content, 'Content updated');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const remove = async (req, res) => {
  try {
    const content = await Content.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!content) return apiResponse.error(res, 'Content not found', 404);
    return apiResponse.success(res, null, 'Content deleted');
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const bulkDelete = async (req, res) => {
  try {
    const { ids } = req.body;
    await Content.deleteMany({ _id: { $in: ids }, userId: req.user._id });
    return apiResponse.success(res, null, `${ids.length} items deleted`);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

module.exports = { generate, getAll, getOne, update, remove, bulkDelete };
