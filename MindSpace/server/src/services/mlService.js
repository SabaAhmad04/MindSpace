const KEYWORD_EMOTION_MAP = {
  happy: ['happy', 'glad', 'joy', 'wonderful', 'great', 'amazing', 'fantastic', 'smile', 'love', 'grateful', 'blessed', 'excited'],
  sad: ['sad', 'depressed', 'lonely', 'cry', 'miss', 'lost', 'hopeless', 'down', 'heartbreak', 'pain'],
  angry: ['angry', 'furious', 'rage', 'frustrated', 'annoyed', 'mad', 'outraged', 'betrayed', 'injustice'],
  anxiety: ['anxious', 'worried', 'nervous', 'panic', 'scared', 'fear', 'overthinking', 'racing', 'dread'],
  calm: ['calm', 'peaceful', 'relaxed', 'serene', 'balanced', 'centered', 'meditat', 'breathe'],
  tired: ['tired', 'exhausted', 'fatigued', 'drained', 'sleepy', 'burnout', 'rest'],
  excited: ['excited', 'thrilled', 'pumped', 'cant wait', 'anticipation', 'amazing', 'eager'],
  neutral: ['okay', 'fine', 'regular', 'normal', 'nothing', 'typical', 'average', 'usual'],
  fear: ['afraid', 'scared', 'terrified', 'frightened', 'fear', 'horror', 'dread'],
};

function keywordPredict(text) {
  const textLower = text.toLowerCase();
  const scores = {};

  for (const [emotion, keywords] of Object.entries(KEYWORD_EMOTION_MAP)) {
    scores[emotion] = keywords.reduce((count, kw) => count + (textLower.includes(kw) ? 1 : 0), 0);
  }

  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  if (total === 0) {
    return { emotion: 'neutral', confidence: 0.3 };
  }

  let bestEmotion = 'neutral';
  let bestScore = 0;
  for (const [emotion, score] of Object.entries(scores)) {
    if (score > bestScore) {
      bestScore = score;
      bestEmotion = emotion;
    }
  }

  const confidence = Math.min(bestScore / total, 0.95);
  return { emotion: bestEmotion, confidence: Math.round(confidence * 10000) / 10000 };
}

export const predictEmotion = (text) => {
  return new Promise((resolve) => {
    const { emotion, confidence } = keywordPredict(text);
    resolve({
      predictedEmotion: emotion,
      confidence,
      method: 'keyword_analysis',
    });
  });
};

export const batchPredict = async (texts) => {
  const results = await Promise.allSettled(texts.map((text) => predictEmotion(text)));
  return results.map((r, i) => ({
    text: texts[i],
    ...(r.status === 'fulfilled' ? r.value : { predictedEmotion: 'neutral', confidence: 0 }),
  }));
};
