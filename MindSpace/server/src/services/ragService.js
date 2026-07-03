import { generateAIResponse } from '../config/ai.js';
import Journal from '../models/Journal.js';

const RAG_SYSTEM_INSTRUCTION = `You are MindSpace AI, a supportive wellness assistant. 
You have access to the user's journal entries and wellness history. 
Use this context to provide personalized, empathetic responses.
Always frame responses as general wellness guidance, NOT medical advice.
Be warm, understanding, and constructive. Remember previous conversations.`;

export const searchRelevantEntries = async (userId, query, limit = 5) => {
  try {
    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);

    if (terms.length === 0) {
      return await Journal.find({ userId, isDeleted: false })
        .sort({ date: -1 })
        .limit(limit)
        .then((journals) =>
          journals.map((j) => ({
            journalId: j._id,
            content: j.content,
            mood: j.mood,
            moodScore: j.moodScore,
            date: j.date,
            excerpt: j.content.substring(0, 200),
          }))
        );
    }

    const escapedTerms = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(escapedTerms.join('|'), 'i');

    const journals = await Journal.find({
      userId,
      isDeleted: false,
      $or: [{ content: regex }, { title: regex }, { mood: regex }, { emotions: regex }, { tags: regex }],
    })
      .sort({ date: -1 })
      .limit(limit);

    return journals.map((journal) => ({
      journalId: journal._id,
      content: journal.content,
      mood: journal.mood,
      moodScore: journal.moodScore,
      date: journal.date,
      excerpt: journal.content.substring(0, 200),
    }));
  } catch (error) {
    console.error('Error searching entries:', error.message);
    return [];
  }
};

export const chatWithRAG = async (userId, userMessage, chatHistory = []) => {
  const relevantEntries = await searchRelevantEntries(userId, userMessage, 5);

  const contextStr = relevantEntries.length
    ? `Relevant journal entries:\n${relevantEntries
        .map(
          (e, i) =>
            `[Entry ${i + 1}] Date: ${new Date(e.date).toLocaleDateString()}, Mood: ${e.mood} (${e.moodScore}/10)\n${e.excerpt}`
        )
        .join('\n\n')}`
    : 'No relevant journal entries found.';

  const historyStr = chatHistory.length
    ? `Previous conversation:\n${chatHistory.map((m) => `${m.role}: ${m.content}`).join('\n')}`
    : '';

  const prompt = `${contextStr}

${historyStr ? historyStr + '\n\n' : ''}User: ${userMessage}

Respond as a supportive wellness assistant. Use the journal context to provide personalized insights. If referencing journal entries, mention the approximate date. Be empathetic and constructive.`;

  const response = await generateAIResponse(prompt, RAG_SYSTEM_INSTRUCTION);

  return {
    response,
    contextEntries: relevantEntries.map((e) => ({
      journalId: e.journalId,
      excerpt: e.excerpt,
      date: e.date,
    })),
  };
};
