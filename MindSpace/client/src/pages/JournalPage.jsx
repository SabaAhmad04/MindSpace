import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { HiPencil, HiMicrophone, HiSparkles, HiStop, HiPlay, HiPaperAirplane } from 'react-icons/hi2';
import { fetchJournals, createJournal, analyzeJournal } from '../redux/slices/journalSlice';
import MoodSelector, { moodEmojis } from '../components/MoodSelector';
import { JournalSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

const JournalPage = () => {
  const [selectedMood, setSelectedMood] = useState('');
  const [moodScore, setMoodScore] = useState(5);
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState('write');
  const [expandedJournal, setExpandedJournal] = useState(null);
  const dispatch = useDispatch();
  const { journals, loading, pagination } = useSelector((state) => state.journal);
  const { register, handleSubmit, reset, watch } = useForm();
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const content = watch('content', '');

  useEffect(() => {
    dispatch(fetchJournals({ limit: 10 }));
  }, [dispatch]);

  const onSubmit = async (data) => {
    if (!selectedMood) return toast.error('Please select your mood');

    try {
      const journal = await dispatch(
        createJournal({
          ...data,
          mood: selectedMood,
          moodScore,
        })
      ).unwrap();

      toast.success('Journal entry saved!');
      reset();
      setSelectedMood('');
      setMoodScore(5);

      // Auto-analyze
      try {
        await dispatch(analyzeJournal(journal._id)).unwrap();
        toast.success('AI analysis complete!');
      } catch {
        toast('AI analysis will be available shortly', { icon: '🤖' });
      }
    } catch (error) {
      toast.error(error || 'Failed to save journal');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch {
      toast.error('Could not access microphone');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const loadMore = () => {
    if (pagination?.page < pagination?.pages) {
      dispatch(fetchJournals({ page: pagination.page + 1, limit: 10 }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold">
          <span className="gradient-text">Journal</span>
        </h1>
        <p className="text-gray-400 mt-1">Write about your day and get AI insights</p>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['write', 'history'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab
                ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab === 'write' ? 'Write Entry' : 'History'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'write' ? (
          <motion.div
            key="write"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="glass-card p-6"
          >
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Mood Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">How are you feeling?</label>
                <MoodSelector selected={selectedMood} onSelect={setSelectedMood} />
              </div>

              {/* Mood Score */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Mood Score: <span className="text-primary-400">{moodScore}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={moodScore}
                  onChange={(e) => setMoodScore(parseInt(e.target.value))}
                  className="w-full h-2 bg-dark-border rounded-lg appearance-none cursor-pointer accent-primary-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1 - Terrible</span>
                  <span>10 - Amazing</span>
                </div>
              </div>

              {/* Journal Content */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">What's on your mind?</label>
                <textarea
                  className="glass-input w-full min-h-[200px] resize-y"
                  placeholder="Write about your day, thoughts, feelings..."
                  {...register('content', { required: 'Journal content is required' })}
                />
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-gray-500">{content?.length || 0} characters</span>
                </div>
              </div>

              {/* Voice Recording */}
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isRecording
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-dark-surface text-gray-400 border border-white/10 hover:text-white'
                  }`}
                >
                  {isRecording ? <HiStop className="text-lg" /> : <HiMicrophone className="text-lg" />}
                  {isRecording ? 'Stop Recording' : 'Record Voice'}
                </button>
                {isRecording && (
                  <span className="text-red-400 text-sm animate-pulse">Recording...</span>
                )}
              </div>

              {/* Submit */}
              <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                <HiPaperAirplane className="text-lg" />
                Save Journal Entry
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="history"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <JournalSkeleton key={i} />)
            ) : journals.length ? (
              journals.map((journal) => (
                <motion.div
                  key={journal._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6 cursor-pointer"
                  onClick={() => setExpandedJournal(expandedJournal === journal._id ? null : journal._id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{moodEmojis[journal.mood]}</span>
                      <div>
                        <p className="text-sm text-gray-400">{new Date(journal.date).toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
                        <p className="text-xs text-gray-500 capitalize">{journal.mood} • {journal.moodScore}/10</p>
                      </div>
                    </div>
                    <HiSparkles className="text-primary-400" />
                  </div>

                  <p className={`text-gray-300 text-sm ${expandedJournal === journal._id ? '' : 'line-clamp-3'}`}>
                    {journal.content}
                  </p>

                  {journal.aiAnalysis && expandedJournal === journal._id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 p-4 rounded-lg bg-primary-500/5 border border-primary-500/10 space-y-3"
                    >
                      <h4 className="text-sm font-semibold text-primary-400 flex items-center gap-2">
                        <HiSparkles /> AI Analysis
                      </h4>
                      {journal.aiAnalysis.summary && (
                        <p className="text-sm text-gray-300">{journal.aiAnalysis.summary}</p>
                      )}
                      {journal.aiAnalysis.positiveObservations?.length > 0 && (
                        <div>
                          <p className="text-xs text-green-400 font-medium mb-1">Positive</p>
                          {journal.aiAnalysis.positiveObservations.map((p, i) => (
                            <p key={i} className="text-xs text-gray-400">+ {p}</p>
                          ))}
                        </div>
                      )}
                      {journal.aiAnalysis.selfCareIdeas?.length > 0 && (
                        <div>
                          <p className="text-xs text-blue-400 font-medium mb-1">Self-care Ideas</p>
                          {journal.aiAnalysis.selfCareIdeas.map((s, i) => (
                            <p key={i} className="text-xs text-gray-400">💡 {s}</p>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {journal.emotions?.length > 0 && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {journal.emotions.map((e, i) => (
                        <span key={i} className="text-xs px-2 py-1 rounded-full bg-primary-500/10 text-primary-300">
                          {e}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))
            ) : (
              <EmptyState
                icon={HiPencil}
                title="No journal entries yet"
                description="Start writing your first entry to see your history here"
              />
            )}

            {pagination?.page < pagination?.pages && (
              <button onClick={loadMore} className="btn-secondary w-full">
                Load More
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default JournalPage;
