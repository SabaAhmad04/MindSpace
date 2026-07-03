import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { HiCheckCircle, HiPlus, HiFire } from 'react-icons/hi2';
import { fetchHabits, createHabit, fetchStreaks } from '../redux/slices/habitSlice';

const habitTypes = [
  { type: 'water', label: 'Water', unit: 'glasses', icon: '💧', target: 8 },
  { type: 'sleep', label: 'Sleep', unit: 'hours', icon: '😴', target: 8 },
  { type: 'exercise', label: 'Exercise', unit: 'minutes', icon: '🏃', target: 30 },
  { type: 'meditation', label: 'Meditation', unit: 'minutes', icon: '🧘', target: 15 },
  { type: 'reading', label: 'Reading', unit: 'pages', icon: '📖', target: 20 },
  { type: 'study', label: 'Study', unit: 'hours', icon: '📚', target: 4 },
];

const HabitTracker = () => {
  const [selectedType, setSelectedType] = useState(null);
  const dispatch = useDispatch();
  const { habits, streaks, loading } = useSelector((state) => state.habit);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    dispatch(fetchHabits({ date: today }));
    dispatch(fetchStreaks());
  }, [dispatch]);

  const onSubmit = async (data) => {
    if (!selectedType) return toast.error('Select a habit type');
    try {
      await dispatch(
        createHabit({
          type: selectedType,
          value: parseFloat(data.value),
          unit: habitTypes.find((h) => h.type === selectedType)?.unit,
        })
      ).unwrap();
      toast.success('Habit logged!');
      reset();
      setSelectedType(null);
      const today = new Date().toISOString().split('T')[0];
      dispatch(fetchHabits({ date: today }));
      dispatch(fetchStreaks());
    } catch (error) {
      toast.error(error || 'Failed to log habit');
    }
  };

  const todayHabits = {};
  habits.forEach((h) => {
    if (!todayHabits[h.type]) todayHabits[h.type] = 0;
    todayHabits[h.type] += h.value;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold">
          <span className="gradient-text">Habit Tracker</span>
        </h1>
        <p className="text-gray-400 mt-1">Track your daily wellness habits</p>
      </motion.div>

      {/* Habit Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {habitTypes.map((habit, i) => {
          const todayValue = todayHabits[habit.type] || 0;
          const progress = Math.min((todayValue / habit.target) * 100, 100);
          const streak = streaks[habit.type] || 0;

          return (
            <motion.div
              key={habit.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-5 cursor-pointer"
              onClick={() => setSelectedType(habit.type)}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{habit.icon}</span>
                {streak > 0 && (
                  <span className="flex items-center gap-1 text-xs text-orange-400">
                    <HiFire /> {streak}d
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-sm">{habit.label}</h3>
              <p className="text-xs text-gray-400 mt-1">
                {todayValue} / {habit.target} {habit.unit}
              </p>
              <div className="w-full h-1.5 bg-dark-border rounded-full mt-3 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                  className={`h-full rounded-full ${progress >= 100 ? 'bg-green-500' : 'bg-primary-500'}`}
                />
              </div>
              {progress >= 100 && (
                <div className="flex items-center gap-1 mt-2 text-xs text-green-400">
                  <HiCheckCircle /> Complete!
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Log Habit Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h3 className="text-lg font-semibold mb-4">Log a Habit</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-2">Habit</label>
            <select
              value={selectedType || ''}
              onChange={(e) => setSelectedType(e.target.value)}
              className="glass-input w-full"
            >
              <option value="">Select habit</option>
              {habitTypes.map((h) => (
                <option key={h.type} value={h.type}>
                  {h.icon} {h.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-2">Value</label>
            <input
              type="number"
              step="0.5"
              min="0"
              className="glass-input w-full"
              placeholder="Enter value"
              {...register('value', { required: 'Value is required', min: { value: 0, message: 'Must be positive' } })}
            />
          </div>
          <button type="submit" className="btn-primary flex items-center gap-2">
            <HiPlus className="text-lg" /> Log
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default HabitTracker;
