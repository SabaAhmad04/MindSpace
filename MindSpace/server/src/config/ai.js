import OpenAI from 'openai';

let client;

const getClient = () => {
  if (!client) {
    client = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
    });
  }
  return client;
};

const isRateLimitError = (error) => {
  const msg = error?.message || '';
  return (
    error?.status === 429 ||
    error?.status === 429 ||
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('Rate limit')
  );
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (isRateLimitError(error) && attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        console.warn(
          `429 rate limit — retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`
        );
        await sleep(delay);
        continue;
      }
      throw error;
    }
  }
};

export const generateAIResponse = async (prompt, systemInstruction = '') => {
  const openai = getClient();
  const model = process.env.AI_MODEL || 'deepseek/deepseek-chat-v3';

  const messages = [];

  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }

  messages.push({ role: 'user', content: prompt });

  const result = await retryWithBackoff(() =>
    openai.chat.completions.create({
      model,
      messages,
    })
  );

  return result.choices[0].message.content;
};
