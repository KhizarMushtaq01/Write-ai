const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPTS = {
  blog: (tone, keywords, length) => `You are an expert SEO blog writer. Write a comprehensive, engaging, and well-structured blog post. Tone: ${tone}. Length: ${length === 'short' ? '400-600' : length === 'medium' ? '800-1200' : '1500-2500'} words. ${keywords?.length ? `Include these keywords naturally: ${keywords.join(', ')}.` : ''} Use proper headings (H2, H3), bullet points where appropriate, and end with a strong conclusion.`,
  email: (tone) => `You are an expert email copywriter. Write a professional, compelling email. Tone: ${tone}. Include subject line, greeting, body, CTA, and sign-off.`,
  ad: (tone) => `You are a top-tier advertising copywriter. Write persuasive ad copy. Tone: ${tone}. Include headline, subheadline, body copy, and CTA. Make it punchy, benefit-focused.`,
  social: (tone) => `You are a social media expert. Write engaging social media content. Tone: ${tone}. Include the post, relevant hashtags, and an emoji suggestion. Make it shareable and engaging.`,
  product: (tone) => `You are an expert ecommerce copywriter. Write a compelling product description. Tone: ${tone}. Highlight features, benefits, use cases. Persuasive but honest.`,
  seo: (tone, keywords) => `You are an SEO specialist. Write SEO-optimized content. Tone: ${tone}. ${keywords?.length ? `Target keywords: ${keywords.join(', ')}.` : ''} Focus on E-E-A-T, natural keyword integration, and readability.`,
  custom: (tone) => `You are a versatile professional writer. Tone: ${tone}. Follow the user's instructions precisely and deliver high-quality content.`
};

const generateContent = async ({ type, topic, tone = 'professional', keywords = [], length = 'medium', language = 'English' }) => {
  const systemPrompt = SYSTEM_PROMPTS[type]?.(tone, keywords, length) || SYSTEM_PROMPTS.custom(tone);
  const userPrompt = `${language !== 'English' ? `Write in ${language}. ` : ''}Topic: ${topic}${keywords?.length ? `\nKeywords to include: ${keywords.join(', ')}` : ''}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    max_tokens: length === 'short' ? 800 : length === 'medium' ? 1600 : 3000,
    temperature: 0.7
  });

  const result = response.choices[0]?.message?.content || '';
  const wordCount = result.trim().split(/\s+/).length;
  const tokensUsed = response.usage?.total_tokens || 0;

  return { result, wordCount, tokensUsed };
};

module.exports = { generateContent };
