import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiSparkles } from 'react-icons/hi2';
import { authAPI } from '../services/api';

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authAPI.forgotPassword(data);
      setEmail(data.email);
      setSent(true);
    } catch (error) {
      toast.error(error.message || 'Failed to send OTP');
    }
    setLoading(false);
  };

  const handleVerifyOTP = () => {
    navigate('/reset-password', { state: { email } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <HiSparkles className="text-3xl text-primary-400" />
            <span className="text-2xl font-bold gradient-text">MindSpace AI</span>
          </Link>
          <h1 className="text-2xl font-bold">Forgot Password</h1>
          <p className="text-gray-400 mt-2">Enter your email to receive a reset code</p>
        </div>

        <div className="glass-card p-8">
          {sent ? (
            <div className="text-center py-4">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="w-16 h-16 rounded-full bg-primary-500/20 flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl">📧</span>
              </motion.div>
              <p className="text-primary-400 font-medium mb-2">OTP sent!</p>
              <p className="text-gray-400 text-sm mb-6">A 6-digit code has been sent to {email}</p>
              <button onClick={handleVerifyOTP} className="btn-primary w-full">
                Enter Reset Code
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input type="email" className="glass-input w-full" placeholder="you@example.com"
                  {...register('email', { required: 'Email is required' })} />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                {loading ? 'Sending...' : 'Send Reset Code'}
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

export default ForgotPassword;
