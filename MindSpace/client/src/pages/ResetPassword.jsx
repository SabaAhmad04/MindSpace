import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiSparkles, HiEye, HiEyeSlash } from 'react-icons/hi2';
import { authAPI } from '../services/api';

const ResetPassword = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const [otp, setOTP] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState('otp'); // 'otp' | 'password' | 'done'
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || '';
  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    if (!email) navigate('/forgot-password');
  }, [email, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleOTPChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newOTP = [...otp];
    newOTP[index] = value.slice(-1);
    setOTP(newOTP);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOTPKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };

  const handleOTPPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOTP = pasted.split('').concat(Array(6).fill('')).slice(0, 6);
    setOTP(newOTP);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerifyOTP = async () => {
    const otpString = otp.join('');
    if (otpString.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }
    // Verify OTP by attempting a dummy reset - if OTP is valid, move to password step
    // Actually we verify on the backend when resetting. Just check length here.
    setStep('password');
  };

  const handleResetPassword = async (data) => {
    setLoading(true);
    try {
      await authAPI.resetPassword({ email, otp: otp.join(''), password: data.password });
      setStep('done');
      toast.success('Password reset successful!');
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      toast.error(error.message || 'Failed to reset password');
      if (error.message?.includes('expired') || error.message?.includes('Invalid')) {
        setStep('otp');
        setOTP(['', '', '', '', '', '']);
      }
    }
    setLoading(false);
  };

  const handleResend = async () => {
    setResendLoading(true);
    try {
      await authAPI.resendForgotPasswordOTP({ email });
      setCooldown(30);
      setOTP(['', '', '', '', '', '']);
      toast.success('New OTP sent to your email');
    } catch (error) {
      toast.error(error.message || 'Failed to resend OTP');
    }
    setResendLoading(false);
  };

  if (step === 'done') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg px-4">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">✓</span>
          </motion.div>
          <h1 className="text-2xl font-bold text-white mb-2">Password Reset!</h1>
          <p className="text-gray-400">Redirecting to login...</p>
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
          <h1 className="text-2xl font-bold">{step === 'otp' ? 'Verify Reset Code' : 'Set New Password'}</h1>
          <p className="text-gray-400 mt-2">
            {step === 'otp' ? `Enter the 6-digit code sent to ${email}` : 'Enter your new password'}
          </p>
        </div>

        <div className="glass-card p-8">
          {step === 'otp' ? (
            <>
              <div className="flex justify-center gap-3 mb-6">
                {otp.map((digit, index) => (
                  <input key={index} ref={(el) => (inputRefs.current[index] = el)}
                    type="text" inputMode="numeric" maxLength={1} value={digit}
                    onChange={(e) => handleOTPChange(index, e.target.value)}
                    onKeyDown={(e) => handleOTPKeyDown(index, e)}
                    onPaste={handleOTPPaste}
                    className="w-12 h-14 text-center text-2xl font-bold bg-white/5 border border-white/10 rounded-xl text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all" />
                ))}
              </div>

              <button onClick={handleVerifyOTP} disabled={otp.join('').length !== 6}
                className="btn-primary w-full disabled:opacity-50">
                Verify Code
              </button>

              <div className="text-center mt-4">
                {cooldown > 0 ? (
                  <p className="text-gray-500 text-sm">Resend OTP in {cooldown}s</p>
                ) : (
                  <button onClick={handleResend} disabled={resendLoading}
                    className="text-primary-400 hover:text-primary-300 text-sm font-medium disabled:opacity-50">
                    {resendLoading ? 'Sending...' : 'Resend OTP'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <form onSubmit={handleSubmit(handleResetPassword)} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} className="glass-input w-full pr-10" placeholder="Min 6 characters"
                    {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                    {showPassword ? <HiEyeSlash className="text-lg" /> : <HiEye className="text-lg" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-gray-400 mt-6">
          <Link to="/login" className="text-primary-400 hover:text-primary-300">Back to Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
