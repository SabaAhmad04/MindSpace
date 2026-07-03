import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiMagnifyingGlass,
  HiSparkles,
  HiBookOpen,
  HiFaceSmile,
  HiCheckCircle,
  HiChatBubbleLeftRight,
  HiDocumentText,
  HiBell,
  HiArrowRight,
  HiXMark,
} from 'react-icons/hi2';
import { searchAPI } from '../services/api';
import { moodEmojis } from '../components/MoodSelector';

const categoryConfig = {
  journal: { icon: HiBookOpen, label: 'Journals', emoji: '\uD83D\uDCD3', color: 'text-blue-400' },
  mood: { icon: HiFaceSmile, label: 'Mood History', emoji: '\uD83D\uDE0A', color: 'text-yellow-400' },
  habit: { icon: HiCheckCircle, label: 'Habits', emoji: '\uD83D\uDD25', color: 'text-orange-400' },
  chat: { icon: HiChatBubbleLeftRight, label: 'AI Chats', emoji: '\uD83E\uDD16', color: 'text-purple-400' },
  report: { icon: HiDocumentText, label: 'Reports', emoji: '\uD83D\uDCC4', color: 'text-green-400' },
  notification: { icon: HiBell, label: 'Notifications', emoji: '\uD83D\uDD14', color: 'text-red-400' },
};

const CATEGORY_KEYS = Object.keys(categoryConfig);

const DEFAULT_RESULTS = {
  journal: [],
  mood: [],
  habit: [],
  chat: [],
  report: [],
  notification: [],
};

const highlightMatch = (text, query) => {
  if (!query || !text) return text;
  const words = query.split(/\s+/).filter((w) => w.length > 1);
  if (words.length === 0) return text;

  const pattern = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((part, i) =>
    words.some((w) => part.toLowerCase() === w.toLowerCase()) ? (
      <mark key={i} className="bg-yellow-500/30 text-yellow-200 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

const SearchSkeleton = () => (
  <div className="space-y-6">
    <div className="glass-card p-6 animate-pulse">
      <div className="h-4 bg-white/10 rounded w-1/3 mb-3" />
      <div className="h-3 bg-white/10 rounded w-full mb-2" />
      <div className="h-3 bg-white/10 rounded w-2/3" />
    </div>
    {[1, 2, 3].map((i) => (
      <div key={i} className="glass-card p-4 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-full" />
          <div className="flex-1">
            <div className="h-4 bg-white/10 rounded w-1/4 mb-2" />
            <div className="h-3 bg-white/10 rounded w-3/4" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

const AIInsightCard = ({ insight }) => {
  if (!insight) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 border border-purple-500/20"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center flex-shrink-0">
          <HiSparkles className="text-white text-lg" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-purple-300 mb-1">AI Insight</h3>
          <p className="text-sm text-gray-300 leading-relaxed">{insight}</p>
        </div>
      </div>
    </motion.div>
  );
};

const SuggestionDropdown = ({ suggestions, onSelect, visible }) => {
  if (!visible || !suggestions.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="absolute left-0 right-0 top-full mt-2 glass-card shadow-xl border border-white/10 z-50 overflow-hidden max-h-80 overflow-y-auto"
    >
      {suggestions.map((s, i) => {
        const config = categoryConfig[s.icon] || categoryConfig.journal;
        return (
          <button
            key={i}
            onClick={() => onSelect(s.text)}
            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
          >
            <span className="text-lg">{config.emoji}</span>
            <span className="text-sm text-gray-200">{s.text}</span>
            <span className={`ml-auto text-xs ${config.color}`}>{config.label}</span>
          </button>
        );
      })}
    </motion.div>
  );
};

const ResultCard = ({ result, query, onClick }) => {
  const config = categoryConfig[result.category];
  const Icon = config?.icon || HiMagnifyingGlass;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      onClick={onClick}
      className="glass-card p-4 cursor-pointer hover:border-white/20 transition-all group"
    >
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center flex-shrink-0 ${config?.color || 'text-gray-400'}`}>
          <Icon className="text-lg" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs">{config?.emoji}</span>
            <span className={`text-xs font-medium ${config?.color || 'text-gray-400'}`}>
              {config?.label}
            </span>
            {result.mood && (
              <span className="text-xs">
                {moodEmojis[result.mood]} {result.mood}
              </span>
            )}
            {result.moodScore && (
              <span className="text-xs text-gray-500">({result.moodScore}/10)</span>
            )}
            {result.similarity !== undefined && (
              <span className="text-xs text-primary-400 ml-auto">
                {Math.round(result.similarity * 100)}% match
              </span>
            )}
          </div>
          <h4 className="text-sm font-medium text-white truncate">
            {highlightMatch(result.title, query)}
          </h4>
          <p className="text-xs text-gray-400 mt-1 line-clamp-2">
            {highlightMatch(result.excerpt, query)}
          </p>
          <div className="flex items-center gap-3 mt-2">
            {result.date && (
              <span className="text-[10px] text-gray-500">
                {new Date(result.date).toLocaleDateString('en', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            )}
            {result.emotions?.length > 0 && (
              <span className="text-[10px] text-gray-500">
                {result.emotions.slice(0, 3).join(', ')}
              </span>
            )}
            {result.messageCount !== undefined && (
              <span className="text-[10px] text-gray-500">
                {result.messageCount} messages
              </span>
            )}
          </div>
        </div>
        <HiArrowRight className="text-gray-600 group-hover:text-primary-400 transition-colors flex-shrink-0 mt-1" />
      </div>
    </motion.div>
  );
};

const CategorySection = ({ category, items, query, onResultClick }) => {
  if (!items.length) return null;

  const config = categoryConfig[category];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-3"
    >
      <div className="flex items-center gap-2 px-1">
        <span className="text-lg">{config.emoji}</span>
        <h3 className={`text-sm font-semibold ${config.color}`}>
          {config.label}
        </h3>
        <span className="text-xs text-gray-500">({items.length})</span>
      </div>
      <div className="space-y-2">
        {items.map((result) => (
          <ResultCard
            key={`${result.category}-${result.id}`}
            result={result}
            query={query}
            onClick={() => onResultClick(result)}
          />
        ))}
      </div>
    </motion.div>
  );
};

const EmptyState = ({ query }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="text-center py-16"
  >
    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
      <HiMagnifyingGlass className="text-2xl text-gray-500" />
    </div>
    {query ? (
      <>
        <h3 className="text-lg font-medium text-gray-300 mb-2">No results found</h3>
        <p className="text-sm text-gray-500 mb-6">
          Try searching with different words or check your spelling
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-gray-300 mb-2">Try searching naturally</h3>
        <p className="text-sm text-gray-500 mb-6">
          Use natural language to search across all your wellness data
        </p>
      </>
    )}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
      {[
        'Show entries about exams',
        'When was I happiest?',
        'Show my AI chats',
        'Show completed goals',
        'Find journals about coding',
        'What habits improve my mood?',
        'Show all sad days',
        'Entries from last week',
      ].map((example, i) => (
        <div
          key={i}
          className="glass-card px-4 py-2.5 text-xs text-gray-400 text-left"
        >
          {example}
        </div>
      ))}
    </div>
  </motion.div>
);

const Search = () => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchSuggestions = useCallback(async (q) => {
    if (q.length < 1) {
      setSuggestions([]);
      return;
    }
    try {
      const res = await searchAPI.getSuggestions({ q });
      setSuggestions(res.data);
    } catch {
      setSuggestions([]);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 1 && !searched) {
        fetchSuggestions(query);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, fetchSuggestions, searched]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (searchQuery) => {
    const q = searchQuery || query;
    if (!q.trim()) return;

    setLoading(true);
    setSearched(true);
    setShowSuggestions(false);
    setSuggestions([]);

    try {
      const res = await searchAPI.search({ query: q.trim() });
      setResults(res.data);
    } catch (error) {
      console.error('Search failed:', error);
      setResults({ results: DEFAULT_RESULTS, aiInsight: null, totalResults: 0 });
    }
    setLoading(false);
  };

  const handleSuggestionSelect = (text) => {
    setQuery(text);
    setShowSuggestions(false);
    handleSearch(text);
  };

  const handleResultClick = (result) => {
    if (result.link) {
      navigate(result.link);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  const groupedResults = results?.results ?? DEFAULT_RESULTS;
  const totalResults = results?.totalResults ?? 0;
  const aiInsight = results?.aiInsight ?? null;
  const hasResults = totalResults > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl md:text-3xl font-bold">
          <span className="gradient-text">AI Memory Search</span>
        </h1>
        <p className="text-gray-400 mt-1">
          Search your thoughts, moods, habits, goals, reports, and AI conversations using natural language
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative"
        ref={dropdownRef}
      >
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearched(false);
                setShowSuggestions(true);
              }}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Search everything... e.g. 'When was I happiest?' or 'entries about exams'"
              className="glass-input w-full pl-12 pr-10"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  setResults(null);
                  setSearched(false);
                  setSuggestions([]);
                  inputRef.current?.focus();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
              >
                <HiXMark className="text-lg" />
              </button>
            )}
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="btn-primary disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        <AnimatePresence>
          <SuggestionDropdown
            suggestions={suggestions}
            onSelect={handleSuggestionSelect}
            visible={showSuggestions && suggestions.length > 0}
          />
        </AnimatePresence>
      </motion.div>

      {loading ? (
        <SearchSkeleton />
      ) : searched && !hasResults ? (
        <EmptyState query={query} />
      ) : hasResults ? (
        <div className="space-y-6">
          <AIInsightCard insight={aiInsight} />

          {CATEGORY_KEYS.map((key) => (
            <CategorySection
              key={key}
              category={key}
              items={groupedResults[key]}
              query={query}
              onResultClick={handleResultClick}
            />
          ))}
        </div>
      ) : (
        <EmptyState query="" />
      )}
    </div>
  );
};

export default Search;
