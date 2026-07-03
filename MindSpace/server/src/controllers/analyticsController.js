import Mood from '../models/Mood.js';
import Journal from '../models/Journal.js';
import Habit from '../models/Habit.js';
import Chat from '../models/Chat.js';
import Report from '../models/Report.js';
import Goal from '../models/Goal.js';
import { getDateRange, getWeekRange, getMonthRange, calculateStreak } from '../utils/helpers.js';

// ── Streak helpers ──
const buildStreakFromDates = (dateStrings) => {
  if (!dateStrings.length) return { current: 0, longest: 0 };
  const sorted = [...dateStrings].sort((a, b) => new Date(b) - new Date(a));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Current streak
  let current = 1;
  const firstDate = new Date(sorted[0]);
  firstDate.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today - firstDate) / (1000 * 60 * 60 * 24));
  if (diffDays > 1) current = 0;
  else {
    for (let i = 1; i < sorted.length; i++) {
      const a = new Date(sorted[i - 1]);
      const b = new Date(sorted[i]);
      a.setHours(0, 0, 0, 0);
      b.setHours(0, 0, 0, 0);
      if (Math.floor((a - b) / (1000 * 60 * 60 * 24)) === 1) current++;
      else break;
    }
  }

  // Longest streak
  const ascSorted = [...dateStrings].sort((a, b) => new Date(a) - new Date(b));
  let longest = 1;
  let run = 1;
  for (let i = 1; i < ascSorted.length; i++) {
    const a = new Date(ascSorted[i - 1]);
    const b = new Date(ascSorted[i]);
    a.setHours(0, 0, 0, 0);
    b.setHours(0, 0, 0, 0);
    if (Math.floor((b - a) / (1000 * 60 * 60 * 24)) === 1) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  return { current, longest };
};

// Existing endpoints (preserved)
export const getWeeklyAnalytics = async (req, res, next) => {
  try {
    const { weekStart, weekEnd } = getWeekRange();
    const moods = await Mood.find({ userId: req.user._id, date: { $gte: weekStart, $lte: weekEnd } }).sort({ date: 1 });
    const journals = await Journal.find({ userId: req.user._id, isDeleted: false, date: { $gte: weekStart, $lte: weekEnd } });

    const dailyMoods = {};
    moods.forEach((m) => {
      const day = m.date.toISOString().split('T')[0];
      dailyMoods[day] = { score: m.score, mood: m.mood, count: (dailyMoods[day]?.count || 0) + 1 };
    });
    const moodTrend = Object.entries(dailyMoods).map(([date, data]) => ({ date, score: data.score, mood: data.mood }));
    const averageScore = moods.length ? moods.reduce((s, m) => s + m.score, 0) / moods.length : 0;

    res.json({
      success: true,
      data: { period: { start: weekStart, end: weekEnd }, moodTrend, averageScore: Math.round(averageScore * 10) / 10, totalMoodEntries: moods.length, totalJournalEntries: journals.length },
    });
  } catch (error) { next(error); }
};

export const getMonthlyAnalytics = async (req, res, next) => {
  try {
    const { monthStart, monthEnd } = getMonthRange();
    const moods = await Mood.find({ userId: req.user._id, date: { $gte: monthStart, $lte: monthEnd } }).sort({ date: 1 });

    const weeklyData = {};
    moods.forEach((m) => {
      const weekNum = Math.ceil(m.date.getDate() / 7);
      if (!weeklyData[weekNum]) weeklyData[weekNum] = [];
      weeklyData[weekNum].push(m.score);
    });
    const weeklyTrend = Object.entries(weeklyData).map(([week, scores]) => ({
      week: `Week ${week}`,
      averageScore: scores.reduce((a, b) => a + b, 0) / scores.length,
    }));
    const averageScore = moods.length ? moods.reduce((s, m) => s + m.score, 0) / moods.length : 0;

    res.json({
      success: true,
      data: { period: { monthStart, monthEnd }, weeklyTrend, averageScore: Math.round(averageScore * 10) / 10, totalEntries: moods.length },
    });
  } catch (error) { next(error); }
};

export const getEmotionAnalytics = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const { start, end } = getDateRange(parseInt(days));
    const moods = await Mood.find({ userId: req.user._id, date: { $gte: start, $lte: end } });

    const emotionCounts = {};
    moods.forEach((m) => { emotionCounts[m.mood] = (emotionCounts[m.mood] || 0) + 1; });
    const total = moods.length;
    const emotionPercentages = {};
    Object.entries(emotionCounts).forEach(([emotion, count]) => { emotionPercentages[emotion] = Math.round((count / total) * 100); });

    res.json({ success: true, data: { emotionCounts, emotionPercentages, totalEntries: total } });
  } catch (error) { next(error); }
};

export const getFrequencyAnalytics = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const { start, end } = getDateRange(parseInt(days));
    const journals = await Journal.find({ userId: req.user._id, isDeleted: false, date: { $gte: start, $lte: end } });

    const frequency = {};
    journals.forEach((j) => {
      const date = j.date.toISOString().split('T')[0];
      frequency[date] = (frequency[date] || 0) + 1;
    });
    const daysWithEntries = Object.keys(frequency).length;
    const totalDays = parseInt(days);

    res.json({
      success: true,
      data: { frequency, daysWithEntries, totalDays, consistency: Math.round((daysWithEntries / totalDays) * 100) },
    });
  } catch (error) { next(error); }
};

// ── Main Dashboard Endpoint ──
export const getDashboard = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const daysNum = parseInt(days);
    const { start, end } = getDateRange(daysNum);
    const userId = req.user._id;

    // Previous period for comparison
    const prevStart = new Date(start);
    prevStart.setDate(prevStart.getDate() - daysNum);
    const prevEnd = new Date(start);
    prevEnd.setSeconds(prevEnd.getSeconds() - 1);

    // Current month boundaries
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // Previous month boundaries
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    // Parallel queries for current + previous period
    const [moods, journals, habits, chats, reports, goals, prevMoods, prevJournals, prevHabits, goalsAllTime] = await Promise.all([
      Mood.find({ userId, date: { $gte: start, $lte: end } }).sort({ date: 1 }).lean(),
      Journal.find({ userId, isDeleted: false, date: { $gte: start, $lte: end } }).sort({ date: -1 }).lean(),
      Habit.find({ userId, date: { $gte: start, $lte: end } }).sort({ date: -1 }).lean(),
      Chat.find({ userId }).sort({ updatedAt: -1 }).lean(),
      Report.find({ userId }).sort({ weekStart: -1 }).limit(52).lean(),
      Goal.find({ userId }).lean(),
      Mood.find({ userId, date: { $gte: prevStart, $lte: prevEnd } }).lean(),
      Journal.find({ userId, isDeleted: false, date: { $gte: prevStart, $lte: prevEnd } }).lean(),
      Habit.find({ userId, date: { $gte: prevStart, $lte: prevEnd } }).lean(),
      Goal.find({ userId }).lean(),
    ]);

    // All-time counts
    const allTimeCounts = await Promise.all([
      Journal.countDocuments({ userId, isDeleted: false }),
      Mood.countDocuments({ userId }),
      Habit.countDocuments({ userId }),
      Chat.countDocuments({ userId }),
      Report.countDocuments({ userId }),
    ]);
    const [totalJournalsAllTime, totalMoodsAllTime, totalHabitsAllTime, totalChatsAllTime, totalReportsAllTime] = allTimeCounts;

    // Goals
    const goalsCompleted = goalsAllTime.filter((g) => g.status === 'completed').length;
    const goalsActive = goalsAllTime.filter((g) => g.status === 'active').length;
    const goalsTotal = goalsAllTime.length;
    const goalCompletionRate = goalsTotal > 0 ? Math.round((goalsCompleted / goalsTotal) * 100) : 0;

    // Previous period goals
    const prevGoalsCompleted = goalsAllTime.filter(
      (g) => g.status === 'completed' && g.completedAt && g.completedAt >= prevStart && g.completedAt <= prevEnd
    ).length;

    // ── KPIs ──
    const avgMoodScore = moods.length
      ? Math.round((moods.reduce((sum, m) => sum + m.score, 0) / moods.length) * 10) / 10
      : 0;

    // Streaks from all-time moods
    const allMoods = await Mood.find({ userId }).sort({ date: -1 }).lean();
    const uniqueMoodDates = [...new Set(allMoods.map((m) => new Date(m.date).toISOString().split('T')[0]))];
    const moodStreaks = buildStreakFromDates(uniqueMoodDates);

    // Journal streaks
    const allJournals = await Journal.find({ userId, isDeleted: false }).sort({ date: -1 }).lean();
    const uniqueJournalDates = [...new Set(allJournals.map((j) => new Date(j.date).toISOString().split('T')[0]))];
    const journalStreaks = buildStreakFromDates(uniqueJournalDates);

    // ── Mood Trend ──
    const dailyMoodMap = {};
    moods.forEach((m) => {
      const day = new Date(m.date).toISOString().split('T')[0];
      if (!dailyMoodMap[day]) dailyMoodMap[day] = { total: 0, count: 0, mood: m.mood };
      dailyMoodMap[day].total += m.score;
      dailyMoodMap[day].count += 1;
      dailyMoodMap[day].mood = m.mood;
    });
    const moodTrend = Object.entries(dailyMoodMap)
      .map(([date, data]) => ({
        date,
        score: Math.round((data.total / data.count) * 10) / 10,
        mood: data.mood,
        count: data.count,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // ── Mood Distribution ──
    const moodCounts = {};
    moods.forEach((m) => { moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1; });
    const totalMoodEntries = moods.length || 1;
    const moodDistribution = Object.entries(moodCounts).map(([mood, count]) => ({
      mood, count, percentage: Math.round((count / totalMoodEntries) * 100),
    }));

    // ── Habit Completion ──
    const habitTypes = ['water', 'sleep', 'exercise', 'meditation', 'reading', 'study'];
    const habitCompletion = {};
    habitTypes.forEach((type) => {
      const typeHabits = habits.filter((h) => h.type === type);
      const uniqueDays = new Set(typeHabits.map((h) => new Date(h.date).toISOString().split('T')[0])).size;
      const completionRate = daysNum > 0 ? Math.round((uniqueDays / daysNum) * 100) : 0;
      const avgValue = typeHabits.length ? Math.round(typeHabits.reduce((sum, h) => sum + h.value, 0) / typeHabits.length) : 0;
      habitCompletion[type] = { completionRate, totalEntries: typeHabits.length, averageValue: avgValue, daysLogged: uniqueDays };
    });

    const prevHabitTypes = {};
    habitTypes.forEach((type) => {
      const typeHabits = prevHabits.filter((h) => h.type === type);
      const uniqueDays = new Set(typeHabits.map((h) => new Date(h.date).toISOString().split('T')[0])).size;
      prevHabitTypes[type] = daysNum > 0 ? Math.round((uniqueDays / daysNum) * 100) : 0;
    });

    // Most active habit
    const mostActiveHabit = Object.entries(habitCompletion)
      .sort((a, b) => b[1].totalEntries - a[1].totalEntries)[0];

    // ── AI Insights ──
    const mostCommonMood = moodDistribution.length
      ? moodDistribution.reduce((a, b) => (a.count > b.count ? a : b)).mood
      : null;

    // Best / worst day of week
    const dayOfWeekScores = {};
    moods.forEach((m) => {
      const dow = new Date(m.date).getDay();
      if (!dayOfWeekScores[dow]) dayOfWeekScores[dow] = [];
      dayOfWeekScores[dow].push(m.score);
    });
    const dayOfWeekEntries = Object.entries(dayOfWeekScores)
      .map(([dow, scores]) => ({ dow: parseInt(dow), avg: scores.reduce((a, b) => a + b, 0) / scores.length }));
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bestDayOfWeek = dayOfWeekEntries.length ? dayOfWeekEntries.sort((a, b) => b.avg - a.avg)[0] : null;

    // Most productive week (most journal entries)
    const weekCounts = {};
    journals.forEach((j) => {
      const d = new Date(j.date);
      const weekKey = `${d.getFullYear()}-W${String(Math.ceil(d.getDate() / 7)).padStart(2, '0')}`;
      weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1;
    });
    const mostProductiveWeek = Object.entries(weekCounts).sort((a, b) => b[1] - a[1])[0];

    // Mood improvement % (first half vs second half of period)
    const halfIndex = Math.floor(moods.length / 2);
    const firstHalf = moods.slice(0, halfIndex);
    const secondHalf = moods.slice(halfIndex);
    const firstHalfAvg = firstHalf.length ? firstHalf.reduce((s, m) => s + m.score, 0) / firstHalf.length : 0;
    const secondHalfAvg = secondHalf.length ? secondHalf.reduce((s, m) => s + m.score, 0) / secondHalf.length : 0;
    const moodImprovement = firstHalfAvg > 0 ? Math.round(((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100) : 0;

    // Average mood this month vs last month
    const thisMonthMoods = await Mood.find({ userId, date: { $gte: monthStart, $lte: monthEnd } }).lean();
    const lastMonthMoods = await Mood.find({ userId, date: { $gte: prevMonthStart, $lte: prevMonthEnd } }).lean();
    const avgMoodThisMonth = thisMonthMoods.length
      ? Math.round((thisMonthMoods.reduce((s, m) => s + m.score, 0) / thisMonthMoods.length) * 10) / 10
      : 0;
    const avgMoodLastMonth = lastMonthMoods.length
      ? Math.round((lastMonthMoods.reduce((s, m) => s + m.score, 0) / lastMonthMoods.length) * 10) / 10
      : 0;

    // Most discussed topic (journal tags)
    const tagCounts = {};
    journals.forEach((j) => { (j.tags || []).forEach((tag) => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; }); });
    const mostDiscussedTopic = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

    // AI recommendation
    const avgHabitCompletion = Object.values(habitCompletion).reduce((sum, h) => sum + h.completionRate, 0) / habitTypes.length;
    let aiRecommendation = 'Keep up your current routine!';
    if (avgMoodScore < 5) aiRecommendation = 'Try adding a 5-minute meditation or walk to boost your mood.';
    else if (avgHabitCompletion < 30) aiRecommendation = 'Focus on completing at least one habit per day to build consistency.';
    else if (moodImprovement < 0) aiRecommendation = 'Your mood trend is declining. Consider journaling about what changed.';
    else if (goalCompletionRate < 20 && goalsTotal > 0) aiRecommendation = 'Break your goals into smaller milestones to increase completion rate.';
    else if (journalStreaks.current < 3 && totalJournalsAllTime > 5) aiRecommendation = 'Try to journal at least every other day to maintain your streak.';
    else aiRecommendation = 'Great progress! Consider setting a new wellness goal.';

    const aiInsights = {
      mostCommonMood,
      bestDayOfWeek: bestDayOfWeek ? dayNames[bestDayOfWeek.dow] : null,
      mostProductiveWeek: mostProductiveWeek ? { week: mostProductiveWeek[0], entries: mostProductiveWeek[1] } : null,
      moodImprovement,
      avgMoodThisMonth,
      avgMoodLastMonth,
      mostActiveHabit: mostActiveHabit ? mostActiveHabit[0] : null,
      mostDiscussedTopic,
      aiRecommendation,
    };

    // ── Wellness Score ──
    const journalConsistency = daysNum > 0 ? Math.min(journals.length / daysNum, 1) : 0;
    const moodConsistency = moods.length > 1 ? Math.min(moods.length / daysNum, 1) : 0;
    const habitConsistencyAvg = Object.values(habitCompletion).reduce((sum, h) => sum + h.completionRate, 0) / (habitTypes.length * 100);
    const goalCompNormalized = goalsTotal > 0 ? goalsCompleted / goalsTotal : 0;

    const wellnessScore = Math.round(
      journalConsistency * 25 +
      moodConsistency * 25 +
      habitConsistencyAvg * 25 +
      goalCompNormalized * 25
    );

    // ── Monthly Summary ──
    const monthlyJournals = await Journal.countDocuments({ userId, isDeleted: false, date: { $gte: monthStart, $lte: monthEnd } });
    const monthlyHabits = await Habit.countDocuments({ userId, date: { $gte: monthStart, $lte: monthEnd } });
    const monthlyGoalsCompleted = goalsAllTime.filter(
      (g) => g.status === 'completed' && g.completedAt && g.completedAt >= monthStart && g.completedAt <= monthEnd
    ).length;

    // Wellness trend (weekly averages for current month)
    const monthMoods = await Mood.find({ userId, date: { $gte: monthStart, $lte: monthEnd } }).sort({ date: 1 }).lean();
    const weeklyMoodAvg = {};
    monthMoods.forEach((m) => {
      const weekNum = Math.ceil(new Date(m.date).getDate() / 7);
      if (!weeklyMoodAvg[weekNum]) weeklyMoodAvg[weekNum] = [];
      weeklyMoodAvg[weekNum].push(m.score);
    });
    const wellnessTrend = Object.entries(weeklyMoodAvg).map(([week, scores]) => ({
      week: parseInt(week),
      avg: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
    }));

    const monthlySummary = {
      totalJournals: monthlyJournals,
      avgMood: avgMoodThisMonth,
      goalsAchieved: monthlyGoalsCompleted,
      habitsCompleted: monthlyHabits,
      wellnessTrend,
    };

    // ── Weekly Comparison ──
    const prevAvgMood = prevMoods.length
      ? Math.round((prevMoods.reduce((s, m) => s + m.score, 0) / prevMoods.length) * 10) / 10
      : 0;

    const prevHabitCompletionRate = Object.values(prevHabitTypes).reduce((s, v) => s + v, 0) / habitTypes.length;

    const weeklyComparison = {
      mood: { current: avgMoodScore, previous: prevAvgMood, change: avgMoodScore - prevAvgMood, changePercent: prevAvgMood > 0 ? Math.round(((avgMoodScore - prevAvgMood) / prevAvgMood) * 100) : 0 },
      habits: { current: Math.round(Object.values(habitCompletion).reduce((s, h) => s + h.completionRate, 0) / habitTypes.length), previous: Math.round(prevHabitCompletionRate), change: Math.round(Object.values(habitCompletion).reduce((s, h) => s + h.completionRate, 0) / habitTypes.length - prevHabitCompletionRate) },
      goals: { current: goalsCompleted, previous: prevGoalsCompleted, change: goalsCompleted - prevGoalsCompleted },
      journals: { current: journals.length, previous: prevJournals.length, change: journals.length - prevJournals.length, changePercent: prevJournals.length > 0 ? Math.round(((journals.length - prevJournals.length) / prevJournals.length) * 100) : 0 },
    };

    // ── Recent Activity (last 15) ──
    const recentMoods = moods.slice(0, 5).map((m) => ({ type: 'mood', mood: m.mood, score: m.score, date: m.date }));
    const recentJournals = journals.slice(0, 5).map((j) => ({ type: 'journal', title: j.title || 'Untitled Entry', mood: j.mood, date: j.date }));
    const recentHabits = habits.slice(0, 5).map((h) => ({ type: 'habit', habitType: h.type, value: h.value, date: h.date }));
    const recentGoals = goalsAllTime
      .filter((g) => g.status === 'completed')
      .slice(0, 3)
      .map((g) => ({ type: 'goal', title: g.title, date: g.completedAt || g.updatedAt }));
    const recentChats = chats.slice(0, 3).map((c) => ({ type: 'chat', title: c.title, date: c.updatedAt }));
    const recentReports = reports.slice(0, 2).map((r) => ({ type: 'report', date: r.generatedAt || r.createdAt }));

    const recentActivity = [...recentMoods, ...recentJournals, ...recentHabits, ...recentGoals, ...recentChats, ...recentReports]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 15);

    res.json({
      success: true,
      data: {
        kpis: {
          totalJournals: totalJournalsAllTime,
          totalMoodEntries: totalMoodsAllTime,
          avgMoodScore,
          currentMoodStreak: moodStreaks.current,
          longestMoodStreak: moodStreaks.longest,
          goalsCompleted,
          goalsActive,
          goalsTotal,
          goalCompletionRate,
          totalHabitsCompleted: totalHabitsAllTime,
          totalChats: totalChatsAllTime,
          totalReports: totalReportsAllTime,
        },
        moodTrend,
        moodDistribution,
        habitCompletion,
        goalCompletionRate,
        aiInsights,
        wellnessScore,
        monthlySummary,
        weeklyComparison,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
};
