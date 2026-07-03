import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiSparkles } from 'react-icons/hi2';
import { verifyOTP, clearError } from '../redux/slices/authSlice';
import { authAPI } from '../services/api';

const OTPVerification = () => {
  const [otp, setOTP] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const [verified, setVerified] = useState(false);
  const inputRefs = useRef([]);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const email = location.state?.email || '';

  useEffect(() => {
    if (!email) navigate('/signup');
    if (isAuthenticated) navigate('/dashboard');
  }, [email, isAuthenticated, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOTP = [...otp];
    newOTP[index] = value.slice(-1);
    setOTP(newOTP);
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOTP = pasted.split('').concat(Array(6).fill('')).slice(0, 6);
    setOTP(newOTP);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      await dispatch(verifyOTP({ email, otp: otpString })).unwrap();
      setVerified(true);
      toast.success('Email verified successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      toast.error(error || 'Invalid OTP');
    }
    setLoading(false);
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      await authAPI.resendOTP({ email });
      setCooldown(30);
      setOTP(['', '', '', '', '', '']);
      toast.success('New OTP sent to your email');
    } catch (error) {
      toast.error(error.message || 'Failed to resend OTP');
    }
    setResendLoading(false);
  };

  if (verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">✓</span>
          </motion.div>
          <h1 className="text-2xl font-bold text-white mb-2">Email Verified!</h1>
          <p className="text-gray-400">Redirecting to dashboard...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <HiSparkles className="text-3xl text-primary-400" />
            <span className="text-2xl font-bold gradient-text">MindSpace AI</span>
          </Link>
          <h1 className="text-2xl font-bold">Verify Your Email</h1>
          <p className="text-gray-400 mt-2">
            We sent a 6-digit code to<br />
            <span className="text-white font-medium">{email}</span>
          </p>
        </div>

        <div className="glass-card p-8">
          <div className="flex justify-center gap-3 mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="w-12 h-14 text-center text-2xl font-bold bg-white/5 border border-white/10 rounded-xl text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all"
              />
            ))}
          </div>

          <button onClick={handleVerify} disabled={loading || otp.join('').length !== 6}
            className="btn-primary w-full disabled:opacity-50">
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>

          <div className="text-center mt-6">
            {cooldown > 0 ? (
              <p className="text-gray-500 text-sm">Resend OTP in {cooldown}s</p>
            ) : (
              <button onClick={handleResend} disabled={resendLoading}
                className="text-primary-400 hover:text-primary-300 text-sm font-medium disabled:opacity-50">
                {resendLoading ? 'Sending...' : 'Resend OTP'}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-gray-400 mt-6">
          <Link to="/login" className="text-primary-400 hover:text-primary-300">Back to Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default OTPVerification;
