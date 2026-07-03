import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { fetchDashboard } from '../redux/slices/analyticsSlice';
import { moodEmojis, moodColors } from '../components/MoodSelector';

const COLORS = ['#facc15', '#22d3ee', '#9ca3af', '#6366f1', '#ef4444', '#a855f7', '#64748b'];

const ICONS = {
  journal: '\u{1F4DD}',
  smile: '\u{1F60A}',
  fire: '\u{1F525}',
  target: '\u{1F3AF}',
  check: '\u2705',
  robot: '\u{1F916}',
  chart: '\u{1F4CA}',
  star: '\u2B50',
  calendar: '\u{1F4C5}',
  chartUp: '\u{1F4C8}',
  calendarCheck: '\u{1F4C6}',
  muscle: '\u{1F4AA}',
  tag: '\u{1F3F7}\uFE0F',
  bulb: '\u{1F4A1}',
};

const timeFilters = [
  { label: '7D', days: 7 },
  { label: '30D', days: 30 },
  { label: '90D', days: 90 },
  { label: '1Y', days: 365 },
  { label: 'All', days: 3650 },
];

const SkeletonKPI = () => (
  <div className="glass-card p-5 animate-pulse">
    <div className="h-3 bg-white/5 rounded w-1/2 mb-3" />
    <div className="h-8 bg-white/5 rounded w-2/3 mb-2" />
    <div className="h-3 bg-white/5 rounded w-1/3" />
  </div>
);

const SkeletonChart = ({ className = '' }) => (
  <div className={`glass-card p-6 animate-pulse ${className}`}>
    <div className="h-5 bg-white/5 rounded w-1/4 mb-5" />
    <div className="h-64 bg-white/5 rounded" />
  </div>
);

const SkeletonRing = () => (
  <div className="glass-card p-6 flex flex-col items-center animate-pulse">
    <div className="h-5 bg-white/5 rounded w-1/3 mb-6" />
    <div className="w-44 h-44 rounded-full bg-white/5" />
    <div className="h-4 bg-white/5 rounded w-2/3 mt-4" />
  </div>
);

const SkeletonTimeline = () => (
  <div className="glass-card p-6 animate-pulse">
    <div className="h-5 bg-white/5 rounded w-1/4 mb-4" />
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 rounded-full bg-white/5" />
        <div className="flex-1">
          <div className="h-3 bg-white/5 rounded w-3/4 mb-1" />
          <div className="h-2 bg-white/5 rounded w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

const ComparisonBadge = ({ change, suffix = '' }) => {
  if (change === 0 || change === undefined || change === null) return null;
  const isPositive = change > 0;
  return (
    <span className={`text-xs font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
      {isPositive ? '\u2191' : '\u2193'} {Math.abs(typeof change === 'number' ? change.toFixed(1) : change)}{suffix}
    </span>
  );
};

const KPICard = ({ title, value, subtitle, icon, change, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-card p-5 group hover:border-primary-500/30 transition-all"
  >
    <div className="flex items-start justify-between mb-2">
      <span className="text-gray-400 text-sm">{title}</span>
      <span className="text-2xl">{icon}</span>
    </div>
    <div className="text-3xl font-bold text-white mb-1">{value}</div>
    <div className="flex items-center gap-2">
      {subtitle && <span className="text-gray-500 text-xs">{subtitle}</span>}
      <ComparisonBadge change={change} />
    </div>
  </motion.div>
);

const WellnessRing = ({ score }) => {
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative w-44 h-44">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <motion.circle
          cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold text-white">{score}</span>
        <span className="text-xs text-gray-400 mt-1">out of 100</span>
      </div>
    </div>
  );
};

const GoalProgressRing = ({ rate }) => {
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (rate / 100) * circumference;
  const color = rate >= 70 ? '#10b981' : rate >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="relative w-20 h-20">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
        <motion.circle
          cx="40" cy="40" r="36" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-bold text-white">{rate}%</span>
      </div>
    </div>
  );
};

const HabitRadar = ({ data }) => {
  if (!data) return null;
  const radarData = Object.entries(data).map(([type, info]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    completion: info.completionRate,
    fullMark: 100,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={radarData}>
        <PolarGrid stroke="rgba(255,255,255,0.1)" />
        <PolarAngleAxis dataKey="type" tick={{ fill: '#9ca3af', fontSize: 11 }} />
        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
        <Radar name="Completion %" dataKey="completion" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.25} />
        <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8, color: '#fff' }} />
      </RadarChart>
    </ResponsiveContainer>
  );
};

const InsightCard = ({ icon, label, value }) => (
  <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
    <span className="text-2xl flex-shrink-0">{icon}</span>
    <div className="min-w-0">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-sm font-medium text-white truncate">{value || 'N/A'}</p>
    </div>
  </div>
);

const ComparisonCard = ({ label, current, previous, change, changePercent, isPercent }) => (
  <div className="p-4 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
    <p className="text-xs text-gray-400 capitalize mb-1">{label}</p>
    <div className="flex items-baseline gap-2">
      <span className="text-xl font-bold text-white">{current}{isPercent ? '%' : ''}</span>
      <ComparisonBadge change={changePercent || change} suffix={isPercent ? 'pp' : ''} />
    </div>
    <p className="text-xs text-gray-500 mt-1">prev: {previous}{isPercent ? '%' : ''}</p>
  </div>
);

const ActivityItem = ({ item }) => {
  const iconMap = { mood: moodEmojis[item.mood] || '\u{1F60A}', journal: '\u{1F4DD}', habit: '\u2705', goal: '\u{1F3AF}', chat: '\u{1F916}', report: '\u{1F4CA}' };
  const label = item.type === 'mood' ? `Logged ${item.mood} mood (${item.score}/10)`
    : item.type === 'journal' ? `Wrote: ${item.title}`
    : item.type === 'habit' ? `Logged ${item.habitType}: ${item.value}`
    : item.type === 'goal' ? `Completed: ${item.title}`
    : item.type === 'chat' ? `Started chat: ${item.title}`
    : 'Generated weekly report';
  const time = new Date(item.date).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors">
      <span className="text-xl flex-shrink-0">{iconMap[item.type]}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white truncate">{label}</p>
        <p className="text-xs text-gray-500">{time}</p>
      </div>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a2e] border border-primary-500/30 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
        </p>
      ))}
    </div>
  );
};

const Analytics = () => {
  const [timeFilter, setTimeFilter] = useState(30);
  const dispatch = useDispatch();
  const { dashboard, loading, error } = useSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchDashboard({ days: timeFilter }));
  }, [dispatch, timeFilter]);

  const kpis = dashboard?.kpis;
  const weeklyComp = dashboard?.weeklyComparison;
  const insights = dashboard?.aiInsights;
  const monthlySum = dashboard?.monthlySummary;
  const recentActivity = dashboard?.recentActivity;

  const moodTrendData = useMemo(() => {
    if (!dashboard?.moodTrend) return [];
    return dashboard.moodTrend.map((d) => ({
      date: new Date(d.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }),
      score: d.score,
    }));
  }, [dashboard?.moodTrend]);

  const moodPieData = useMemo(() => {
    if (!dashboard?.moodDistribution) return [];
    return dashboard.moodDistribution.map((d) => ({
      name: d.mood,
      value: d.count,
      percentage: d.percentage,
    }));
  }, [dashboard?.moodDistribution]);

  const habitBarData = useMemo(() => {
    if (!dashboard?.habitCompletion) return [];
    return Object.entries(dashboard.habitCompletion).map(([type, info]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      completion: info.completionRate,
      entries: info.totalEntries,
    }));
  }, [dashboard?.habitCompletion]);

  if (loading && !dashboard) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-8 bg-white/5 rounded w-56 animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <SkeletonKPI key={i} />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <SkeletonChart />
          <SkeletonChart />
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <SkeletonRing />
          <SkeletonChart className="lg:col-span-2" />
        </div>
        <SkeletonChart />
        <div className="grid lg:grid-cols-2 gap-6">
          <SkeletonTimeline />
          <SkeletonChart />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header + Time Filter */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">
            <span className="gradient-text">Analytics Dashboard</span>
          </h1>
          <p className="text-gray-400 mt-1">Your wellness journey at a glance</p>
        </div>
        <div className="flex gap-2 bg-white/5 p-1 rounded-xl">
          {timeFilters.map((f) => (
            <button
              key={f.days}
              onClick={() => setTimeFilter(f.days)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                timeFilter === f.days
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </motion.div>

      {error && (
        <div className="glass-card p-4 border-rose-500/30 text-rose-400 text-sm">
          Failed to load analytics. Please try again.
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard title="Journal Entries" value={kpis?.totalJournals ?? 0} subtitle={`${kpis?.currentMoodStreak ?? 0} day streak`} icon={ICONS.journal} change={weeklyComp?.journals?.change} delay={0.05} />
        <KPICard title="Avg Mood Score" value={kpis?.avgMoodScore ?? 0} subtitle="out of 10" icon={ICONS.smile} change={weeklyComp?.mood?.change} delay={0.1} />
        <KPICard title="Mood Streak" value={`${kpis?.currentMoodStreak ?? 0}d`} subtitle={`Best: ${kpis?.longestMoodStreak ?? 0}d`} icon={ICONS.fire} delay={0.15} />
        <KPICard title="Goals Completed" value={kpis?.goalsCompleted ?? 0} subtitle={`${kpis?.goalsActive ?? 0} active`} icon={ICONS.target} change={weeklyComp?.goals?.change} delay={0.2} />
        <KPICard title="Habits Logged" value={kpis?.totalHabitsCompleted ?? 0} subtitle="total entries" icon={ICONS.check} change={weeklyComp?.habits?.change} delay={0.25} />
        <KPICard title="AI Chats" value={kpis?.totalChats ?? 0} subtitle="conversations" icon={ICONS.robot} delay={0.3} />
        <KPICard title="Reports" value={kpis?.totalReports ?? 0} subtitle="generated" icon={ICONS.chart} delay={0.35} />
        <KPICard title="Longest Streak" value={`${kpis?.longestMoodStreak ?? 0}d`} subtitle="mood logging" icon={ICONS.star} delay={0.4} />
      </div>

      {/* Wellness Score + Goal Completion */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6 flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold mb-5">AI Wellness Score</h3>
          <WellnessRing score={dashboard?.wellnessScore ?? 0} />
          <p className="text-gray-400 text-xs mt-4 text-center">Based on journaling, mood, habits & goals</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Goal Completion</h3>
            <GoalProgressRing rate={kpis?.goalCompletionRate ?? 0} />
          </div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="p-3 rounded-lg bg-white/5 text-center">
              <p className="text-2xl font-bold text-white">{kpis?.goalsCompleted ?? 0}</p>
              <p className="text-xs text-gray-400">Completed</p>
            </div>
            <div className="p-3 rounded-lg bg-white/5 text-center">
              <p className="text-2xl font-bold text-white">{kpis?.goalsActive ?? 0}</p>
              <p className="text-xs text-gray-400">Active</p>
            </div>
            <div className="p-3 rounded-lg bg-white/5 text-center">
              <p className="text-2xl font-bold text-white">{kpis?.goalsTotal ?? 0}</p>
              <p className="text-xs text-gray-400">Total</p>
            </div>
          </div>
          {habitBarData.length > 0 && (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={habitBarData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} width={80} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 8, color: '#fff' }} />
                <Bar dataKey="completion" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Completion %" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>
      </div>

      {/* AI Insights */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">AI Insights</h3>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          <InsightCard icon={ICONS.smile} label="Most Common Mood" value={insights?.mostCommonMood ? `${moodEmojis[insights.mostCommonMood] || ''} ${insights.mostCommonMood}` : null} />
          <InsightCard icon={ICONS.calendar} label="Best Day of Week" value={insights?.bestDayOfWeek} />
          <InsightCard icon={ICONS.chartUp} label="Mood Improvement" value={insights?.moodImprovement != null ? `${insights.moodImprovement > 0 ? '+' : ''}${insights.moodImprovement}%` : null} />
          <InsightCard icon={ICONS.calendarCheck} label="Avg Mood This Month" value={insights?.avgMoodThisMonth ? `${insights.avgMoodThisMonth}/10` : null} />
          <InsightCard icon={ICONS.calendarCheck} label="Avg Mood Last Month" value={insights?.avgMoodLastMonth ? `${insights.avgMoodLastMonth}/10` : null} />
          <InsightCard icon={ICONS.muscle} label="Most Active Habit" value={insights?.mostActiveHabit ? insights.mostActiveHabit.charAt(0).toUpperCase() + insights.mostActiveHabit.slice(1) : null} />
          <InsightCard icon={ICONS.journal} label="Most Productive Week" value={insights?.mostProductiveWeek ? `${insights.mostProductiveWeek.entries} entries` : null} />
          <InsightCard icon={ICONS.tag} label="Most Discussed Topic" value={insights?.mostDiscussedTopic} />
        </div>
        {insights?.aiRecommendation && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-primary-500/10 to-purple-500/10 border border-primary-500/20">
            <div className="flex items-start gap-3">
              <span className="text-2xl flex-shrink-0">{ICONS.bulb}</span>
              <div>
                <p className="text-sm font-medium text-white mb-1">AI Recommendation</p>
                <p className="text-sm text-gray-300">{insights.aiRecommendation}</p>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Charts: Mood Trend + Mood Distribution */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Mood Trend</h3>
          {moodTrendData.length ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={moodTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: '#9ca3af', fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
                <YAxis domain={[1, 10]} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2.5} dot={{ fill: '#8b5cf6', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#a78bfa' }} name="Score" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-center py-12">No mood data for this period</p>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Mood Distribution</h3>
          {moodPieData.length ? (
            <div className="flex items-center">
              <ResponsiveContainer width="55%" height={300}>
                <PieChart>
                  <Pie data={moodPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" stroke="none">
                    {moodPieData.map((entry, i) => (
                      <Cell key={i} fill={moodColors[entry.name] || COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2.5 pl-2">
                {moodPieData.map((entry, i) => (
                  <div key={entry.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: moodColors[entry.name] || COLORS[i % COLORS.length] }} />
                    <span className="text-sm text-gray-300 capitalize flex-1">{moodEmojis[entry.name]} {entry.name}</span>
                    <span className="text-sm text-white font-medium">{entry.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-12">No mood data yet</p>
          )}
        </motion.div>
      </div>

      {/* Habit Radar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">Habit Completion Rate</h3>
        <HabitRadar data={dashboard?.habitCompletion} />
      </motion.div>

      {/* Weekly Comparison */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">Weekly vs Previous Week</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {weeklyComp && (
            <>
              <ComparisonCard label="Mood Score" current={weeklyComp.mood.current} previous={weeklyComp.mood.previous} change={weeklyComp.mood.change} changePercent={weeklyComp.mood.changePercent} />
              <ComparisonCard label="Journal Entries" current={weeklyComp.journals.current} previous={weeklyComp.journals.previous} change={weeklyComp.journals.change} changePercent={weeklyComp.journals.changePercent} />
              <ComparisonCard label="Habits %" current={weeklyComp.habits.current} previous={weeklyComp.habits.previous} change={weeklyComp.habits.change} />
              <ComparisonCard label="Goals Done" current={weeklyComp.goals.current} previous={weeklyComp.goals.previous} change={weeklyComp.goals.change} />
            </>
          )}
        </div>
      </motion.div>

      {/* Monthly Summary */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">Monthly Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          <div className="p-4 rounded-xl bg-white/5 text-center">
            <p className="text-3xl font-bold text-white">{monthlySum?.totalJournals ?? 0}</p>
            <p className="text-xs text-gray-400 mt-1">Journals Written</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 text-center">
            <p className="text-3xl font-bold text-white">{monthlySum?.avgMood ?? 0}<span className="text-lg text-gray-400">/10</span></p>
            <p className="text-xs text-gray-400 mt-1">Average Mood</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 text-center">
            <p className="text-3xl font-bold text-white">{monthlySum?.goalsAchieved ?? 0}</p>
            <p className="text-xs text-gray-400 mt-1">Goals Achieved</p>
          </div>
          <div className="p-4 rounded-xl bg-white/5 text-center">
            <p className="text-3xl font-bold text-white">{monthlySum?.habitsCompleted ?? 0}</p>
            <p className="text-xs text-gray-400 mt-1">Habits Completed</p>
          </div>
        </div>
        {monthlySum?.wellnessTrend?.length > 0 && (
          <div>
            <p className="text-sm text-gray-400 mb-2">Wellness Trend (Weekly Mood Avg)</p>
            <ResponsiveContainer width="100%" height={150}>
              <LineChart data={monthlySum.wellnessTrend.map((w) => ({ week: `Week ${w.week}`, score: w.avg }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis domain={[1, 10]} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Avg Score" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </motion.div>

      {/* Recent Activity + Export */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-1 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
            {recentActivity?.length ? (
              recentActivity.map((item, i) => <ActivityItem key={i} item={item} />)
            ) : (
              <p className="text-gray-500 text-center py-8">No recent activity</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }} className="glass-card p-6 flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold mb-4">Export Analytics</h3>
          <p className="text-gray-400 text-sm mb-6 text-center">Download your wellness data</p>
          <div className="flex gap-4">
            <button
              onClick={() => {
                if (!dashboard) return;
                const csv = [
                  'Metric,Value',
                  `Journal Entries,${kpis?.totalJournals}`,
                  `Avg Mood Score,${kpis?.avgMoodScore}`,
                  `Current Mood Streak,${kpis?.currentMoodStreak}`,
                  `Longest Mood Streak,${kpis?.longestMoodStreak}`,
                  `Goals Completed,${kpis?.goalsCompleted}`,
                  `Goal Completion Rate,${kpis?.goalCompletionRate}%`,
                  `Habits Logged,${kpis?.totalHabitsCompleted}`,
                  `AI Chats,${kpis?.totalChats}`,
                  `Reports Generated,${kpis?.totalReports}`,
                  `Wellness Score,${dashboard.wellnessScore}`,
                  '',
                  'Mood Distribution',
                  ...moodPieData.map((d) => `${d.name},${d.count} (${d.percentage}%)`),
                  '',
                  'AI Insights',
                  `Most Common Mood,${insights?.mostCommonMood || 'N/A'}`,
                  `Best Day,${insights?.bestDayOfWeek || 'N/A'}`,
                  `Mood Improvement,${insights?.moodImprovement ?? 'N/A'}%`,
                  `Most Active Habit,${insights?.mostActiveHabit || 'N/A'}`,
                  `Most Discussed Topic,${insights?.mostDiscussedTopic || 'N/A'}`,
                  `AI Recommendation,"${insights?.aiRecommendation || 'N/A'}"`,
                ].join('\n');
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `mindspace-analytics-${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="px-6 py-3 rounded-xl bg-primary-500/20 text-primary-400 border border-primary-500/30 hover:bg-primary-500/30 transition-all font-medium text-sm"
            >
              Download CSV
            </button>
            <button
              onClick={() => {
                if (!dashboard) return;
                const text = [
                  '=== MindSpace Analytics Report ===',
                  `Generated: ${new Date().toLocaleDateString()}`,
                  `Period: Last ${timeFilter} days`,
                  '',
                  '--- KPIs ---',
                  `Journal Entries: ${kpis?.totalJournals}`,
                  `Avg Mood Score: ${kpis?.avgMoodScore}/10`,
                  `Current Mood Streak: ${kpis?.currentMoodStreak} days`,
                  `Longest Mood Streak: ${kpis?.longestMoodStreak} days`,
                  `Goals Completed: ${kpis?.goalsCompleted} (${kpis?.goalCompletionRate}% rate)`,
                  `Habits Logged: ${kpis?.totalHabitsCompleted}`,
                  `AI Chats: ${kpis?.totalChats}`,
                  `Reports Generated: ${kpis?.totalReports}`,
                  '',
                  `Wellness Score: ${dashboard.wellnessScore}/100`,
                  '',
                  '--- Weekly Comparison ---',
                  `Mood: ${weeklyComp?.mood?.current} vs ${weeklyComp?.mood?.previous} (${weeklyComp?.mood?.changePercent > 0 ? '+' : ''}${weeklyComp?.mood?.changePercent}%)`,
                  `Journals: ${weeklyComp?.journals?.current} vs ${weeklyComp?.journals?.previous}`,
                  `Habits: ${weeklyComp?.habits?.current}% vs ${weeklyComp?.habits?.previous}%`,
                  `Goals: ${weeklyComp?.goals?.current} vs ${weeklyComp?.goals?.previous}`,
                  '',
                  '--- AI Insights ---',
                  `Most Common Mood: ${insights?.mostCommonMood || 'N/A'}`,
                  `Best Day of Week: ${insights?.bestDayOfWeek || 'N/A'}`,
                  `Avg Mood This Month: ${insights?.avgMoodThisMonth || 'N/A'}/10`,
                  `Avg Mood Last Month: ${insights?.avgMoodLastMonth || 'N/A'}/10`,
                  `Mood Improvement: ${insights?.moodImprovement ?? 'N/A'}%`,
                  `Most Active Habit: ${insights?.mostActiveHabit || 'N/A'}`,
                  `Most Discussed Topic: ${insights?.mostDiscussedTopic || 'N/A'}`,
                  '',
                  '--- AI Recommendation ---',
                  insights?.aiRecommendation || 'N/A',
                ].join('\n');
                const blob = new Blob([text], { type: 'text/plain' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `mindspace-report-${new Date().toISOString().split('T')[0]}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="px-6 py-3 rounded-xl bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10 transition-all font-medium text-sm"
            >
              Download Report
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
