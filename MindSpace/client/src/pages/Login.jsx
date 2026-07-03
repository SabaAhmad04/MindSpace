import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiSparkles, HiEye, HiEyeSlash } from 'react-icons/hi2';
import { login, googleAuth, clearError } from '../redux/slices/authSlice';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
    if (error) {
      if (typeof error === 'object' && error.needsVerification) {
        setUnverifiedEmail(error.email);
        toast.error('Please verify your email before logging in');
      } else {
        toast.error(typeof error === 'string' ? error : error.message || 'Login failed');
      }
      dispatch(clearError());
    }
  }, [isAuthenticated, error, navigate, dispatch]);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID_HERE') {
      console.warn('[GOOGLE] VITE_GOOGLE_CLIENT_ID is not configured. Google Sign-In disabled.');
      return;
    }

    console.log('[GOOGLE] Loading Google Identity Services script...');
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => console.log('[GOOGLE] ✅ Google Identity Services script loaded');
    script.onerror = () => console.error('[GOOGLE] ❌ Failed to load Google Identity Services script');
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  const onSubmit = (data) => {
    setUnverifiedEmail(null);
    dispatch(login(data));
  };

  const handleGoogleLogin = async () => {
    console.log('[GOOGLE] Google Sign-In button clicked');
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID_HERE') {
      console.error('[GOOGLE] ❌ VITE_GOOGLE_CLIENT_ID not configured in client/.env');
      toast.error('Google Sign-In is not configured. Add VITE_GOOGLE_CLIENT_ID to client/.env');
      return;
    }

    if (!window.google) {
      console.error('[GOOGLE] ❌ window.google not available. Script may not have loaded.');
      toast.error('Google Sign-In is loading. Please try again.');
      return;
    }

    setGoogleLoading(true);
    console.log('[GOOGLE] Initializing Google Identity Services...');

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        console.log('[GOOGLE] Credential received from Google, length:', response.credential?.length);
        if (response.credential) {
          console.log('[GOOGLE] Sending credential to backend...');
          try {
            const result = await dispatch(googleAuth({ credential: response.credential })).unwrap();
            console.log('[GOOGLE] ✅ Backend responded successfully');
            console.log('[GOOGLE] User:', result.email);
            toast.success('Signed in with Google!');
            console.log('[GOOGLE] Redirecting to /dashboard...');
            navigate('/dashboard');
          } catch (err) {
            console.error('[GOOGLE] ❌ Backend error:', err);
            toast.error(err?.message || 'Google login failed');
          }
        } else {
          console.warn('[GOOGLE] ⚠️ No credential in Google response');
        }
        setGoogleLoading(false);
      },
      onerror: (error) => {
        console.error('[GOOGLE] ❌ Google Identity Services error:', error);
        toast.error('Google Sign-In failed');
        setGoogleLoading(false);
      },
    });
    console.log('[GOOGLE] Prompting Google One Tap...');
    window.google.accounts.id.prompt();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <HiSparkles className="text-3xl text-primary-400" />
            <span className="text-2xl font-bold gradient-text">MindSpace AI</span>
          </Link>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-gray-400 mt-2">Log in to continue your wellness journey</p>
        </div>

        <div className="glass-card p-8">
          {/* Google Sign-In */}
          <button onClick={handleGoogleLogin} disabled={googleLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white font-medium mb-6 disabled:opacity-50">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 text-gray-500 bg-dark-card">or continue with email</span>
            </div>
          </div>

          {/* Unverified email banner */}
          {unverifiedEmail && (
            <div className="mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <p className="text-amber-400 text-sm font-medium mb-2">Please verify your email before logging in.</p>
              <p className="text-gray-400 text-xs mb-3">A new OTP has been sent to {unverifiedEmail}</p>
              <Link to="/verify-otp" state={{ email: unverifiedEmail }}
                className="text-primary-400 hover:text-primary-300 text-sm font-medium">
                Enter Verification Code →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input type="email" className="glass-input w-full" placeholder="you@example.com"
                {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' } })} />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} className="glass-input w-full pr-10" placeholder="Enter your password"
                  {...register('password', { required: 'Password is required' })} />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                  {showPassword ? <HiEyeSlash className="text-lg" /> : <HiEye className="text-lg" />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-sm text-primary-400 hover:text-primary-300">Forgot password?</Link>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-400 mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary-400 hover:text-primary-300 font-medium">Sign up</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
