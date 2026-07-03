import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { HiPencil, HiFire, HiSparkles, HiArrowRight } from 'react-icons/hi2';
import { fetchTodayMood } from '../redux/slices/moodSlice';
import { fetchJournals } from '../redux/slices/journalSlice';
import { fetchSuggestions } from '../redux/slices/aiSlice';
import { fetchWeeklyAnalytics, fetchEmotionAnalytics } from '../redux/slices/analyticsSlice';
import { CardSkeleton, JournalSkeleton } from '../components/Skeleton';
import MoodSelector, { moodEmojis, moodColors } from '../components/MoodSelector';
import EmptyState from '../components/EmptyState';

const COLORS = ['#facc15', '#22d3ee', '#9ca3af', '#6366f1', '#ef4444', '#a855f7', '#64748b'];

const Dashboard = () => {
  const dispatch = useDispatch();
  const { todayMood } = useSelector((state) => state.mood);
  const { journals } = useSelector((state) => state.journal);
  const { suggestions } = useSelector((state) => state.ai);
  const { weekly, emotions, loading } = useSelector((state) => state.analytics);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchTodayMood());
    dispatch(fetchJournals({ limit: 5 }));
    dispatch(fetchSuggestions());
    dispatch(fetchWeeklyAnalytics());
    dispatch(fetchEmotionAnalytics({ days: 7 }));
  }, [dispatch]);

  const emotionPieData = emotions?.emotionPercentages
    ? Object.entries(emotions.emotionPercentages).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
          <span className="gradient-text">{user?.name}</span>
        </h1>
        <p className="text-gray-400 mt-1">Here's your wellness overview for today</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="stat-card">
          <span className="text-3xl mb-2">{todayMood ? moodEmojis[todayMood.mood] : '📝'}</span>
          <p className="text-xs text-gray-400">Today's Mood</p>
          <p className="font-semibold capitalize">{todayMood?.mood || 'Not set'}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="stat-card">
          <HiFire className="text-3xl text-orange-400 mb-2" />
          <p className="text-xs text-gray-400">Mood Score</p>
          <p className="font-semibold">{todayMood ? `${todayMood.score}/10` : '--'}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="stat-card">
          <HiPencil className="text-3xl text-primary-400 mb-2" />
          <p className="text-xs text-gray-400">Journal Entries</p>
          <p className="font-semibold">{journals.length}</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="stat-card">
          <HiSparkles className="text-3xl text-yellow-400 mb-2" />
          <p className="text-xs text-gray-400">Avg Mood (7d)</p>
          <p className="font-semibold">{weekly?.averageScore || '--'}</p>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Mood Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Weekly Mood Trend</h3>
          {loading ? (
            <div className="h-48 loading-skeleton rounded" />
          ) : weekly?.moodTrend?.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weekly.moodTrend}>
                <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={(v) => new Date(v).toLocaleDateString('en', { weekday: 'short' })} />
                <YAxis domain={[1, 10]} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8 }}
                  labelStyle={{ color: '#fff' }}
                />
                <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">No mood data this week</p>
          )}
        </motion.div>

        {/* Emotion Pie Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Emotion Distribution</h3>
          {emotionPieData.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={emotionPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {emotionPieData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-8">No emotion data yet</p>
          )}
        </motion.div>
      </div>

      {/* AI Suggestions + Recent Journals */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* AI Wellness Suggestions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">AI Wellness Suggestions</h3>
            <Link to="/chat" className="text-primary-400 text-sm hover:text-primary-300 flex items-center gap-1">
              Ask AI <HiArrowRight className="text-sm" />
            </Link>
          </div>
          {suggestions ? (
            <div className="space-y-3">
              {suggestions.dailyAffirmation && (
                <div className="p-3 rounded-lg bg-primary-500/10 border border-primary-500/20">
                  <p className="text-sm text-primary-300 italic">"{suggestions.dailyAffirmation}"</p>
                </div>
              )}
              {suggestions.meditation?.[0] && (
                <p className="text-sm text-gray-300">🧘 {suggestions.meditation[0]}</p>
              )}
              {suggestions.sleep?.[0] && (
                <p className="text-sm text-gray-300">😴 {suggestions.sleep[0]}</p>
              )}
              {suggestions.exercise?.[0] && (
                <p className="text-sm text-gray-300">🏃 {suggestions.exercise[0]}</p>
              )}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">Loading suggestions...</p>
          )}
        </motion.div>

        {/* Recent Journals */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Recent Journals</h3>
            <Link to="/journal" className="text-primary-400 text-sm hover:text-primary-300 flex items-center gap-1">
              View all <HiArrowRight className="text-sm" />
            </Link>
          </div>
          {loading ? (
            <JournalSkeleton />
          ) : journals.length ? (
            <div className="space-y-3">
              {journals.slice(0, 4).map((j) => (
                <div key={j._id} className="p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{moodEmojis[j.mood]}</span>
                    <span className="text-xs text-gray-400">{new Date(j.date).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-300 line-clamp-2">{j.content}</p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={HiPencil}
              title="No journals yet"
              description="Start writing your first journal entry"
              action={
                <Link to="/journal" className="btn-primary text-sm">
                  Write Journal
                </Link>
              }
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
