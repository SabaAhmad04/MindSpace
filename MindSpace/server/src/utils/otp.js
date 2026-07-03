import crypto from 'crypto';
import bcrypt from 'bcryptjs';

const OTP_LENGTH = 6;
const OTP_EXPIRY_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 30;
const MAX_OTP_ATTEMPTS = 5;

// In-memory rate limit store (resets on server restart, fine for localhost)
const rateLimitStore = new Map();

export const generateOTP = () => {
  const otp = crypto.randomInt(100000, 999999).toString();
  return otp;
};

export const hashOTP = async (otp) => {
  return bcrypt.hash(otp, 10);
};

export const verifyOTP = async (candidateOTP, hashedOTP) => {
  return bcrypt.compare(candidateOTP, hashedOTP);
};

export const getOTPExpiry = () => {
  return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
};

export const isOTPExpired = (expiryDate) => {
  return Date.now() > expiryDate.getTime();
};

// Rate limiting: track last resend time per email
export const canResendOTP = (email) => {
  const key = `resend:${email}`;
  const lastSent = rateLimitStore.get(key);
  if (!lastSent) return true;
  const elapsed = (Date.now() - lastSent) / 1000;
  return elapsed >= RESEND_COOLDOWN_SECONDS;
};

export const markResendOTP = (email) => {
  const key = `resend:${email}`;
  rateLimitStore.set(key, Date.now());
};

export const getResendCooldown = (email) => {
  const key = `resend:${email}`;
  const lastSent = rateLimitStore.get(key);
  if (!lastSent) return 0;
  const elapsed = (Date.now() - lastSent) / 1000;
  return Math.max(0, Math.ceil(RESEND_COOLDOWN_SECONDS - elapsed));
};

// Brute-force protection: track failed OTP attempts per email
export const trackOTPAttempt = (email) => {
  const key = `otp_attempts:${email}`;
  const attempts = (rateLimitStore.get(key) || 0) + 1;
  rateLimitStore.set(key, attempts);
  return attempts;
};

export const getOTPAttempts = (email) => {
  const key = `otp_attempts:${email}`;
  return rateLimitStore.get(key) || 0;
};

export const resetOTPAttempts = (email) => {
  const key = `otp_attempts:${email}`;
  rateLimitStore.delete(key);
};

export const isOTPLocked = (email) => {
  return getOTPAttempts(email) >= MAX_OTP_ATTEMPTS;
};

export const cleanupRateLimits = () => {
  // Clean up entries older than 1 hour
  const oneHourAgo = Date.now() - 3600000;
  for (const [key, value] of rateLimitStore.entries()) {
    if (value < oneHourAgo) rateLimitStore.delete(key);
  }
};

// Clean up every 30 minutes
setInterval(cleanupRateLimits, 30 * 60 * 1000);

export { OTP_EXPIRY_MINUTES, RESEND_COOLDOWN_SECONDS, MAX_OTP_ATTEMPTS };
