import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  HiBars3,
  HiBell,
  HiUser,
  HiArrowRightOnRectangle,
  HiChevronDown,
  HiCheck,
  HiTrash,
  HiCheckBadge,
  HiBookOpen,
  HiChartBar,
  HiSparkles,
  HiCog,
  HiCalendarDays,
} from 'react-icons/hi2';
import { logout } from '../redux/slices/authSlice';
import {
  fetchNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
} from '../redux/slices/notificationSlice';

const typeIcons = {
  auth: HiCheckBadge,
  journal: HiBookOpen,
  mood: HiChartBar,
  report: HiCalendarDays,
  ai: HiSparkles,
  habit: HiCheckBadge,
  achievement: HiCheckBadge,
  account: HiCog,
};

const formatTime = (date) => {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return `${diffDay}d ago`;
  return then.toLocaleDateString('en', { month: 'short', day: 'numeric' });
};

const Navbar = ({ onMenuClick }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { items: notifications, unreadCount, loading } = useSelector(
    (state) => state.notifications
  );

  useEffect(() => {
    if (user) {
      dispatch(fetchNotifications({ limit: 20 }));
    }
  }, [dispatch, user]);

  const handleLogout = () => {
    setDropdownOpen(false);
    dispatch(clearNotifications());
    dispatch(logout());
    navigate('/login');
  };

  const handleProfile = () => {
    setDropdownOpen(false);
    navigate('/profile');
  };

  const handleNotifClick = (notif) => {
    if (!notif.read) {
      dispatch(markAsRead(notif._id));
    }
    if (notif.link) {
      navigate(notif.link);
    }
    setNotifOpen(false);
  };

  const handleMarkAllRead = () => {
    dispatch(markAllAsRead());
  };

  const handleDeleteNotif = (e, id) => {
    e.stopPropagation();
    dispatch(deleteNotification(id));
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="glass sticky top-0 z-30 border-b border-white/5">
      <div className="flex items-center justify-between px-4 md:px-6 py-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-gray-400 hover:text-white p-2"
        >
          <HiBars3 className="text-xl" />
        </button>

        <div className="hidden md:block">
          <p className="text-sm text-gray-400">
            Welcome back, <span className="text-white font-medium">{user?.name}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => {
                setNotifOpen(!notifOpen);
                setDropdownOpen(false);
              }}
              className="relative p-2 text-gray-400 hover:text-white transition-colors"
            >
              <HiBell className="text-xl" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center px-1 text-[10px] font-bold text-white bg-red-500 rounded-full">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-card shadow-xl border border-white/10 z-50 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
                  <h3 className="text-sm font-semibold text-white">Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                {/* Notification List */}
                <div className="max-h-96 overflow-y-auto">
                  {loading && notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 text-sm">
                      Loading notifications...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 text-sm">
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => {
                      const Icon = typeIcons[notif.type] || HiBell;
                      return (
                        <div
                          key={notif._id}
                          onClick={() => handleNotifClick(notif)}
                          className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors border-b border-white/5 last:border-0 ${
                            notif.read
                              ? 'hover:bg-white/5'
                              : 'bg-primary-500/5 hover:bg-primary-500/10'
                          }`}
                        >
                          <div
                            className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              notif.read
                                ? 'bg-dark-surface text-gray-500'
                                : 'bg-primary-500/20 text-primary-400'
                            }`}
                          >
                            <Icon className="text-sm" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-sm ${
                                  notif.read ? 'text-gray-400' : 'text-white font-medium'
                                }`}
                              >
                                {notif.title}
                              </p>
                              <button
                                onClick={(e) => handleDeleteNotif(e, notif._id)}
                                className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0 mt-0.5"
                              >
                                <HiTrash className="text-xs" />
                              </button>
                            </div>
                            <p className="text-xs text-gray-500 truncate mt-0.5">
                              {notif.description}
                            </p>
                            <p className="text-[10px] text-gray-600 mt-1">
                              {formatTime(notif.createdAt)}
                            </p>
                          </div>
                          {!notif.read && (
                            <div className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-2" />
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => {
                setDropdownOpen(!dropdownOpen);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 p-1 rounded-full hover:bg-white/5 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-700 flex items-center justify-center text-sm font-bold">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <HiChevronDown
                className={`text-gray-400 text-sm transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 glass-card py-2 shadow-xl border border-white/10 z-50">
                <div className="px-4 py-2 border-b border-white/5">
                  <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                </div>
                <button
                  onClick={handleProfile}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <HiUser className="text-base" />
                  Profile
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-300 hover:text-red-400 hover:bg-white/5 transition-colors"
                >
                  <HiArrowRightOnRectangle className="text-base" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
