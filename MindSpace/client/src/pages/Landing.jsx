import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiSparkles, HiChartBar, HiChatBubbleLeftRight, HiCheckCircle, HiShieldCheck, HiMagnifyingGlass } from 'react-icons/hi2';

const features = [
  { icon: HiSparkles, title: 'AI Journal Analysis', desc: 'Get AI-powered insights from every journal entry' },
  { icon: HiChartBar, title: 'Mood Analytics', desc: 'Visualize your emotional trends with beautiful charts' },
  { icon: HiChatBubbleLeftRight, title: 'AI Wellness Chat', desc: 'Chat with an AI that remembers your journal history' },
  { icon: HiCheckCircle, title: 'Habit Tracking', desc: 'Build healthy habits and track your streaks' },
  { icon: HiShieldCheck, title: 'Secure & Private', desc: 'Your data is encrypted and never shared' },
  { icon: HiMagnifyingGlass, title: 'Semantic Search', desc: 'Find journal entries by meaning, not just keywords' },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Hero */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-4">
        <div className="flex items-center gap-2">
          <HiSparkles className="text-2xl text-primary-400" />
          <span className="text-xl font-bold gradient-text">MindSpace AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost">Login</Link>
          <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      <section className="flex flex-col items-center justify-center text-center px-6 pt-20 pb-32">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="gradient-text">Understand yourself</span>
            <br />
            <span className="text-white">better with AI.</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
            AI-powered wellness journal that helps you track moods, analyze emotions, build healthy habits, and gain deep insights into your mental well-being.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup" className="btn-primary text-lg px-8 py-4">
              Start Your Journey
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-4">
              I have an account
            </Link>
          </div>
        </motion.div>

        {/* Floating emojis */}
        <div className="relative mt-16 w-full max-w-3xl">
          <div className="flex justify-center gap-4 text-5xl">
            {['😀', '🙂', '😐', '😔', '😰', '😴', '😡'].map((emoji, i) => (
              <motion.span
                key={i}
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                className="cursor-default"
              >
                {emoji}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 md:px-12 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">
          Everything you need for your <span className="gradient-text">wellness journey</span>
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass-card p-6"
            >
              <feature.icon className="text-3xl text-primary-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-gray-500 text-sm">
        <p>MindSpace AI - Understand yourself better with AI.</p>
        <p className="mt-1 text-xs">This is general wellness guidance, not medical advice.</p>
      </footer>
    </div>
  );
};

export default Landing;
