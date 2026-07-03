import { generateAIResponse } from '../config/ai.js';

const ANALYSIS_SYSTEM_INSTRUCTION = `You are a supportive wellness AI assistant for MindSpace AI. 
Analyze journal entries and provide thoughtful, caring insights. 
IMPORTANT: Never provide medical or psychological diagnoses. 
Frame all observations as general wellness guidance. 
Be encouraging, empathetic, and constructive.`;

const SUGGESTIONS_SYSTEM_INSTRUCTION = `You are a wellness coach for MindSpace AI.
Provide personalized, practical wellness suggestions.
Always frame suggestions as general wellness guidance, NOT medical advice.
Be encouraging and supportive. Consider the user's current mood and recent patterns.`;

const EMPTY_ANALYSIS = {
  summary: 'Analysis unavailable — please try again later.',
  positiveObservations: [],
  negativeObservations: [],
  stressIndicators: [],
  productivityObservations: [],
  gratitudeSuggestions: [],
  reflectionQuestions: [],
  selfCareIdeas: [],
};

const EMPTY_REPORT = {
  moodSummary: 'Report generation incomplete — please try again later.',
  emotionDistribution: {},
  positiveDays: 0,
  stressfulDays: 0,
  averageMoodScore: 0,
  habitConsistency: {},
  suggestions: [],
  rawReport: '',
};

const parseJsonFromResponse = (response, fallback) => {
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch {
    // JSON parse failed — fall through to fallback
  }
  return fallback;
};

export const analyzeJournalEntry = async (content, mood, moodScore) => {
  const prompt = `Analyze this journal entry and provide wellness insights.

Journal Entry: "${content}"
Mood: ${mood} (Score: ${moodScore}/10)

Provide a JSON response with these fields:
{
  "summary": "A brief 1-2 sentence summary of the entry",
  "positiveObservations": ["list of positive things noted"],
  "negativeObservations": ["list of challenging things noted"],
  "stressIndicators": ["any signs of stress mentioned"],
  "productivityObservations": ["observations about productivity"],
  "gratitudeSuggestions": ["things the person could be grateful for based on the entry"],
  "reflectionQuestions": ["2-3 thoughtful reflection questions"],
  "selfCareIdeas": ["2-3 self-care suggestions relevant to the entry"]
}

Return ONLY the JSON object, no markdown formatting.`;

  try {
    const response = await generateAIResponse(prompt, ANALYSIS_SYSTEM_INSTRUCTION);
    return parseJsonFromResponse(response, EMPTY_ANALYSIS);
  } catch (error) {
    console.error('Journal analysis failed:', error.message);
    return EMPTY_ANALYSIS;
  }
};

export const generateWellnessSuggestions = async (recentMoods, recentJournals, habits) => {
  const moodSummary = recentMoods.length
    ? JSON.stringify(recentMoods.map((m) => ({ mood: m.mood, score: m.score, date: m.date })))
    : 'No mood data recorded this week.';

  const journalThemes = recentJournals.length
    ? recentJournals.map((j) => (j.content ? j.content.substring(0, 100) : j.mood)).join('; ')
    : 'No journal entries this week.';

  const habitSummary = habits.length
    ? JSON.stringify(habits.map((h) => ({ type: h.type, value: h.value, unit: h.unit })))
    : 'No habit data recorded this week.';

  const prompt = `Based on the user's recent wellness data, generate personalized suggestions.

Recent Moods (last 7 days): ${moodSummary}
Recent Journal Themes: ${journalThemes}
Habit Data: ${habitSummary}

Provide a JSON response with:
{
  "sleep": ["sleep suggestion 1", "sleep suggestion 2"],
  "exercise": ["exercise suggestion 1", "exercise suggestion 2"],
  "meditation": ["meditation suggestion 1", "meditation suggestion 2"],
  "breathing": ["breathing exercise 1", "breathing exercise 2"],
  "studyLifeBalance": ["balance tip 1", "balance tip 2"],
  "dailyAffirmation": "a positive daily affirmation"
}

Return ONLY the JSON object.`;

  const response = await generateAIResponse(prompt, SUGGESTIONS_SYSTEM_INSTRUCTION);

  return parseJsonFromResponse(response, {
    sleep: [],
    exercise: [],
    meditation: [],
    breathing: [],
    studyLifeBalance: [],
    dailyAffirmation: '',
  });
};

export const generateWeeklyReport = async (moodData, journalData, habitData) => {
  const prompt = `Generate a comprehensive weekly wellness report.

Weekly Mood Data: ${JSON.stringify(moodData)}
Journal Entries This Week: ${journalData.length} entries
Journal Summaries: ${journalData.map((j) => j.aiAnalysis?.summary || j.content.substring(0, 100)).join('; ')}
Habit Completion: ${JSON.stringify(habitData)}

Provide a JSON response with:
{
  "moodSummary": "Overall mood assessment for the week",
  "emotionDistribution": {"happy": 2, "neutral": 3, "sad": 1, ...},
  "positiveDays": 4,
  "stressfulDays": 2,
  "averageMoodScore": 6.5,
  "habitConsistency": {"water": 85, "exercise": 60, ...},
  "suggestions": ["suggestion 1", "suggestion 2", "suggestion 3", "suggestion 4"],
  "rawReport": "A detailed narrative report of the week"
}

Return ONLY the JSON object.`;

  try {
    const response = await generateAIResponse(prompt, ANALYSIS_SYSTEM_INSTRUCTION);
    return parseJsonFromResponse(response, EMPTY_REPORT);
  } catch (error) {
    console.error('Weekly report generation failed:', error.message);
    return EMPTY_REPORT;
  }
};
