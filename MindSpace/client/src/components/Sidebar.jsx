import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiHome,
  HiPencil,
  HiChartBar,
  HiChatBubbleLeftRight,
  HiCheckCircle,
  HiDocumentText,
  HiMagnifyingGlass,
  HiUser,
  HiXMark,
  HiSparkles,
} from 'react-icons/hi2';

const navItems = [
  { to: '/dashboard', icon: HiHome, label: 'Dashboard' },
  { to: '/journal', icon: HiPencil, label: 'Journal' },
  { to: '/analytics', icon: HiChartBar, label: 'Analytics' },
  { to: '/chat', icon: HiChatBubbleLeftRight, label: 'AI Chat' },
  { to: '/habits', icon: HiCheckCircle, label: 'Habits' },
  { to: '/reports', icon: HiDocumentText, label: 'Reports' },
  { to: '/search', icon: HiMagnifyingGlass, label: 'Memory Search' },
  { to: '/profile', icon: HiUser, label: 'Profile' },
];

const Sidebar = ({ isOpen, onClose }) => {
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 glass transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center gap-2">
              <HiSparkles className="text-2xl text-primary-400" />
              <span className="text-xl font-bold gradient-text">MindSpace</span>
            </div>
            <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white">
              <HiXMark className="text-xl" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <item.icon className="text-lg" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-white/5">
            <div className="glass-card p-4 text-center">
              <p className="text-xs text-gray-400">Understand yourself better</p>
              <p className="text-sm font-semibold gradient-text mt-1">with AI</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
