import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { HiPaperAirplane, HiSparkles, HiTrash } from 'react-icons/hi2';
import { sendChatMessage, clearChat } from '../redux/slices/aiSlice';

const AIChat = () => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const dispatch = useDispatch();
  const { chatMessages, chatLoading, chatId } = useSelector((state) => state.ai);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || chatLoading) return;

    dispatch(
      sendChatMessage({
        message: input.trim(),
        chatId,
      })
    );
    setInput('');
  };

  const suggestions = [
    'Why have I been stressed this week?',
    'What activities made me happiest?',
    'Summarize my last month',
    'How has my mood changed?',
  ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              <span className="gradient-text">AI Wellness Assistant</span>
            </h1>
            <p className="text-gray-400 mt-1">Ask me anything about your wellness journey</p>
          </div>
          {chatMessages.length > 0 && (
            <button
              onClick={() => dispatch(clearChat())}
              className="btn-ghost text-sm flex items-center gap-2"
            >
              <HiTrash className="text-lg" /> New Chat
            </button>
          )}
        </div>
      </motion.div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {chatMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <HiSparkles className="text-5xl text-primary-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-300 mb-2">How can I help you today?</h3>
            <p className="text-gray-500 text-sm mb-6 max-w-md">
              I can analyze your journal entries, track your mood patterns, and provide personalized wellness insights.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setInput(s)}
                  className="glass-card p-3 text-left text-sm text-gray-300 hover:text-white transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence>
            {chatMessages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-primary-500/20 border border-primary-500/30 text-white'
                      : 'glass-card text-gray-200'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-2 mb-1">
                      <HiSparkles className="text-xs text-primary-400" />
                      <span className="text-xs text-primary-400 font-medium">MindSpace AI</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {chatLoading && (
          <div className="flex justify-start">
            <div className="glass-card px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-xs text-gray-400">Thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-3">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your wellness journey..."
          className="glass-input flex-1"
          disabled={chatLoading}
        />
        <button
          type="submit"
          disabled={!input.trim() || chatLoading}
          className="btn-primary px-4 disabled:opacity-50"
        >
          <HiPaperAirplane className="text-xl" />
        </button>
      </form>
    </div>
  );
};

export default AIChat;
