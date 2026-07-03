import React from 'react';
import { motion } from 'framer-motion';

const moods = [
  { emoji: '😀', label: 'Happy', value: 'happy', color: 'from-yellow-400 to-orange-400' },
  { emoji: '🙂', label: 'Calm', value: 'calm', color: 'from-blue-400 to-cyan-400' },
  { emoji: '😐', label: 'Neutral', value: 'neutral', color: 'from-gray-400 to-gray-500' },
  { emoji: '😔', label: 'Sad', value: 'sad', color: 'from-blue-500 to-indigo-500' },
  { emoji: '😡', label: 'Angry', value: 'angry', color: 'from-red-400 to-orange-500' },
  { emoji: '😰', label: 'Anxious', value: 'anxious', color: 'from-purple-400 to-pink-400' },
  { emoji: '😴', label: 'Tired', value: 'tired', color: 'from-slate-400 to-slate-600' },
];

const MoodSelector = ({ selected, onSelect, compact = false }) => {
  return (
    <div className={`flex ${compact ? 'gap-3 flex-wrap' : 'grid grid-cols-4 md:grid-cols-7 gap-4'}`}>
      {moods.map((mood) => (
        <motion.button
          key={mood.value}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(mood.value)}
          className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-300 ${
            selected === mood.value
              ? `bg-gradient-to-br ${mood.color} shadow-lg scale-105`
              : 'glass-card hover:border-primary-500/40'
          }`}
        >
          <span className={compact ? 'text-2xl' : 'text-3xl md:text-4xl'}>{mood.emoji}</span>
          {!compact && (
            <span className={`text-xs font-medium ${selected === mood.value ? 'text-white' : 'text-gray-400'}`}>
              {mood.label}
            </span>
          )}
        </motion.button>
      ))}
    </div>
  );
};

export const moodEmojis = {
  happy: '😀',
  calm: '🙂',
  neutral: '😐',
  sad: '😔',
  angry: '😡',
  anxious: '😰',
  tired: '😴',
};

export const moodColors = {
  happy: '#facc15',
  calm: '#22d3ee',
  neutral: '#9ca3af',
  sad: '#6366f1',
  angry: '#ef4444',
  anxious: '#a855f7',
  tired: '#64748b',
};

export default MoodSelector;
