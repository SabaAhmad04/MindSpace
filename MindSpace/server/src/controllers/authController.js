import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import Journal from '../models/Journal.js';
import Mood from '../models/Mood.js';
import Habit from '../models/Habit.js';
import Chat from '../models/Chat.js';
import Report from '../models/Report.js';
import VoiceNote from '../models/VoiceNote.js';
import Prediction from '../models/Prediction.js';
import Notification from '../models/Notification.js';
import { sendWelcomeEmail, sendOTPEmail, sendPasswordResetOTPEmail } from '../utils/email.js';
import { createNotification } from '../utils/notification.js';
import {
  generateOTP, hashOTP, verifyOTP as verifyOTPHash, getOTPExpiry, isOTPExpired,
  canResendOTP, markResendOTP, getResendCooldown,
  trackOTPAttempt, isOTPLocked, resetOTPAttempts,
} from '../utils/otp.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ── SIGNUP (email/password) ──
export const signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    console.log(`[AUTH] Signup attempt for: ${email}`);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      if (existingUser.authProvider === 'google') {
        return res.status(400).json({ success: false, message: 'This email is registered with Google. Please use Google Sign-In.' });
      }
      if (existingUser.isVerified) {
        return res.status(400).json({ success: false, message: 'Email already in use' });
      }
      // Unverified local user - resend OTP
      if (!canResendOTP(email)) {
        const cooldown = getResendCooldown(email);
        return res.status(429).json({ success: false, message: `Please wait ${cooldown}s before requesting a new OTP` });
      }
      const otp = generateOTP();
      console.log(`[AUTH] OTP generated for ${email}: ${otp}`);
      const otpHash = await hashOTP(otp);
      console.log(`[AUTH] OTP hashed and stored for ${email}`);
      existingUser.name = name;
      existingUser.password = password;
      existingUser.otpHash = otpHash;
      existingUser.otpExpiresAt = getOTPExpiry();
      await existingUser.save();
      console.log(`[AUTH] OTP saved to database for ${email}, expires: ${existingUser.otpExpiresAt}`);
      markResendOTP(email);
      try {
        await sendOTPEmail(email, name, otp);
        console.log(`[AUTH] ✅ OTP email sent successfully to ${email}`);
      } catch (emailError) {
        console.error(`[AUTH] ❌ OTP email FAILED for ${email}:`);
        console.error(`[AUTH] Error code: ${emailError.code}`);
        console.error(`[AUTH] Error message: ${emailError.message}`);
        return res.status(500).json({ success: false, message: 'Failed to send OTP email. Please try again.', error: emailError.message });
      }
      return res.status(201).json({ success: true, message: 'OTP sent to your email', data: { email, needsVerification: true } });
    }

    const otp = generateOTP();
    console.log(`[AUTH] OTP generated for new user ${email}: ${otp}`);
    const otpHash = await hashOTP(otp);
    console.log(`[AUTH] OTP hashed for new user ${email}`);

    const user = await User.create({
      name, email, password,
      authProvider: 'local',
      isVerified: false,
      otpHash,
      otpExpiresAt: getOTPExpiry(),
    });
    console.log(`[AUTH] New user created: ${email}, OTP saved to database, expires: ${user.otpExpiresAt}`);

    markResendOTP(email);
    try {
      await sendOTPEmail(email, name, otp);
      console.log(`[AUTH] ✅ OTP email sent successfully to ${email}`);
    } catch (emailError) {
      console.error(`[AUTH] ❌ OTP email FAILED for ${email}:`);
      console.error(`[AUTH] Error code: ${emailError.code}`);
      console.error(`[AUTH] Error message: ${emailError.message}`);
      return res.status(500).json({ success: false, message: 'Account created but failed to send OTP email. Please use Resend OTP.', error: emailError.message });
    }

    res.status(201).json({ success: true, message: 'OTP sent to your email', data: { email, needsVerification: true } });
  } catch (error) { next(error); }
};

// ── VERIFY OTP (email verification) ──
export const verifyEmailOTP = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    console.log(`[AUTH] OTP verification attempt for: ${email}`);

    const user = await User.findOne({ email }).select('+otpHash +otpExpiresAt');
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });
    if (user.isVerified) return res.json({ success: true, message: 'Email already verified' });

    if (isOTPLocked(email)) {
      return res.status(429).json({ success: false, message: 'Too many failed attempts. Please request a new OTP.' });
    }

    if (!user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({ success: false, message: 'No OTP found. Please request a new one.' });
    }

    if (isOTPExpired(user.otpExpiresAt)) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    const attempts = trackOTPAttempt(email);
    console.log(`[AUTH] OTP verification attempt #${attempts} for ${email}`);
    const isValid = await verifyOTPHash(otp, user.otpHash);
    if (!isValid) {
      const remaining = 5 - attempts;
      console.log(`[AUTH] ❌ Invalid OTP for ${email}, ${remaining} attempts remaining`);
      return res.status(400).json({ success: false, message: `Invalid OTP. ${remaining} attempts remaining.` });
    }

    // Success
    console.log(`[AUTH] ✅ OTP verified successfully for ${email}`);
    user.isVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save({ validateBeforeSave: false });
    resetOTPAttempts(email);

    const token = user.generateAuthToken();
    console.log(`[AUTH] JWT generated for verified user: ${email}`);

    createNotification(user._id, {
      title: 'Email Verified',
      description: 'Your email has been verified successfully. Welcome to MindSpace AI!',
      type: 'auth',
      link: '/journal',
    }).catch(() => {});

    try {
      await sendWelcomeEmail(email, user.name);
      console.log(`[AUTH] ✅ Welcome email sent to ${email}`);
    } catch (welcomeErr) {
      console.error(`[AUTH] ⚠️ Welcome email failed for ${email}: ${welcomeErr.message}`);
    }

    res.json({
      success: true,
      message: 'Email verified successfully',
      data: {
        _id: user._id, name: user.name, email: user.email,
        avatar: user.avatar, preferences: user.preferences,
        isVerified: true, token,
      },
    });
  } catch (error) { next(error); }
};

// ── RESEND OTP ──
export const resendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    console.log(`[AUTH] Resend OTP requested for: ${email}`);

    if (!canResendOTP(email)) {
      const cooldown = getResendCooldown(email);
      return res.status(429).json({ success: false, message: `Please wait ${cooldown}s before requesting a new OTP` });
    }

    const user = await User.findOne({ email }).select('+otpHash +otpExpiresAt');
    if (!user) return res.status(400).json({ success: false, message: 'User not found' });
    if (user.isVerified) return res.json({ success: true, message: 'Email already verified' });

    const otp = generateOTP();
    console.log(`[AUTH] New OTP generated for ${email}: ${otp}`);
    const otpHash = await hashOTP(otp);
    user.otpHash = otpHash;
    user.otpExpiresAt = getOTPExpiry();
    await user.save({ validateBeforeSave: false });
    console.log(`[AUTH] OTP saved to database for ${email}, expires: ${user.otpExpiresAt}`);

    markResendOTP(email);
    resetOTPAttempts(email);

    try {
      await sendOTPEmail(email, user.name, otp);
      console.log(`[AUTH] ✅ OTP email resent successfully to ${email}`);
    } catch (emailError) {
      console.error(`[AUTH] ❌ Resend OTP email FAILED for ${email}:`);
      console.error(`[AUTH] Error code: ${emailError.code}`);
      console.error(`[AUTH] Error message: ${emailError.message}`);
      return res.status(500).json({ success: false, message: 'Failed to send OTP email', error: emailError.message });
    }

    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) { next(error); }
};

// ── LOGIN ──
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    console.log(`[AUTH] Login attempt for: ${email}`);

    const user = await User.findOne({ email }).select('+password +isVerified');
    if (!user) {
      console.log(`[AUTH] ❌ Login failed: user not found for ${email}`);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.authProvider === 'google') {
      console.log(`[AUTH] ❌ Login failed: ${email} is a Google account`);
      return res.status(400).json({ success: false, message: 'This email is registered with Google. Please use Google Sign-In.' });
    }

    if (!user.isVerified) {
      console.log(`[AUTH] ⚠️ Login blocked: ${email} is not verified`);
      // Auto-resend OTP if not verified
      if (canResendOTP(email)) {
        const otp = generateOTP();
        const otpHashVal = await hashOTP(otp);
        user.otpHash = otpHashVal;
        user.otpExpiresAt = getOTPExpiry();
        await user.save({ validateBeforeSave: false });
        markResendOTP(email);
        console.log(`[AUTH] Auto-resent OTP for unverified user ${email}: ${otp}`);
        try {
          await sendOTPEmail(email, user.name, otp);
          console.log(`[AUTH] ✅ Auto-resend OTP email sent to ${email}`);
        } catch (emailError) {
          console.error(`[AUTH] ❌ Auto-resend OTP FAILED for ${email}: ${emailError.message}`);
        }
      }
      return res.status(403).json({
        success: false,
        message: 'Please verify your email before logging in',
        data: { needsVerification: true, email },
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log(`[AUTH] ❌ Login failed: wrong password for ${email}`);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = user.generateAuthToken();
    console.log(`[AUTH] ✅ Login successful for ${email}, JWT generated`);

    createNotification(user._id, {
      title: 'Successful Login',
      description: 'You logged in successfully from a new session.',
      type: 'auth',
    }).catch(() => {});

    res.json({
      success: true,
      data: {
        _id: user._id, name: user.name, email: user.email,
        avatar: user.avatar, preferences: user.preferences,
        isVerified: true, token,
      },
    });
  } catch (error) { next(error); }
};

// ── GOOGLE OAUTH ──
export const googleAuth = async (req, res, next) => {
  try {
    const { credential } = req.body;
    console.log('[AUTH] ─── Google OAuth Flow Started ───');
    console.log('[AUTH] Google OAuth callback received');
    console.log('[AUTH] Credential length:', credential ? credential.length : 'MISSING');

    if (!credential) {
      console.log('[AUTH] ❌ No credential provided');
      return res.status(400).json({ success: false, message: 'Google credential is required' });
    }

    const googleClientId = process.env.GOOGLE_CLIENT_ID;
    if (!googleClientId || googleClientId === 'YOUR_GOOGLE_CLIENT_ID_HERE') {
      console.error('[AUTH] ❌ GOOGLE_CLIENT_ID is not configured in server/.env');
      return res.status(500).json({ success: false, message: 'Google authentication is not configured on the server' });
    }

    let payload;
    try {
      console.log('[AUTH] Verifying Google token with Google servers...');
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: googleClientId,
      });
      payload = ticket.getPayload();
      console.log('[AUTH] ✅ Google token verified successfully');
      console.log('[AUTH] Google profile received:');
      console.log('[AUTH]   email:', payload.email);
      console.log('[AUTH]   name:', payload.name);
      console.log('[AUTH]   sub:', payload.sub);
      console.log('[AUTH]   email_verified:', payload.email_verified);
      console.log('[AUTH]   picture:', payload.picture ? 'present' : 'none');
    } catch (verifyError) {
      console.error('[AUTH] ❌ Google token verification failed:', verifyError.message);
      return res.status(401).json({ success: false, message: 'Invalid or expired Google token. Please try again.' });
    }

    const { email, name, picture, sub: googleId } = payload;
    if (!email) {
      console.log('[AUTH] ❌ No email found in Google token payload');
      return res.status(400).json({ success: false, message: 'No email found in Google token' });
    }

    console.log(`[AUTH] Google auth for: ${email} (${name})`);

    console.log('[AUTH] Looking up user by email...');
    let user = await User.findOne({ email });

    if (user) {
      console.log(`[AUTH] Existing user found: ${email}, authProvider: ${user.authProvider}, googleId: ${user.googleId || 'none'}`);

      // Link Google to existing local account
      if (!user.googleId) {
        user.googleId = googleId;
        if (picture) user.avatar = picture;
        await user.save({ validateBeforeSave: false });
        console.log(`[AUTH] ✅ Google account linked to existing user: ${email}`);
      } else {
        // Already linked — update avatar if missing
        if (picture && !user.avatar) {
          user.avatar = picture;
          await user.save({ validateBeforeSave: false });
        }
        console.log(`[AUTH] Google account already linked for: ${email}`);
      }
    } else {
      console.log(`[AUTH] No existing user found, creating new Google user: ${email}`);
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        avatar: picture || '',
        authProvider: 'google',
        googleId,
        isVerified: true,
      });
      console.log(`[AUTH] ✅ New Google user created: ${email} (ID: ${user._id})`);

      createNotification(user._id, {
        title: 'Welcome to MindSpace AI!',
        description: `Hi ${user.name}, welcome to your wellness journey.`,
        type: 'auth',
        link: '/journal',
      }).catch(() => {});

      try {
        await sendWelcomeEmail(email, user.name);
        console.log(`[AUTH] ✅ Welcome email sent to ${email}`);
      } catch (emailErr) {
        console.error(`[AUTH] ⚠️ Welcome email failed for ${email}: ${emailErr.message}`);
      }
    }

    console.log('[AUTH] Generating JWT token...');
    const token = user.generateAuthToken();
    console.log(`[AUTH] ✅ JWT generated for: ${email} (token length: ${token.length})`);

    console.log('[AUTH] Sending response to client...');
    const responseData = {
      _id: user._id, name: user.name, email: user.email,
      avatar: user.avatar, preferences: user.preferences,
      isVerified: true, token,
    };

    console.log('[AUTH] ─── Google OAuth Flow Completed Successfully ───');
    res.json({ success: true, data: responseData });
  } catch (error) {
    console.error('[AUTH] ─── Google OAuth Flow FAILED ───');
    console.error('[AUTH] ❌ Unexpected error:', error.message);
    console.error('[AUTH] Stack:', error.stack);
    next(error);
  }
};

// ── FORGOT PASSWORD (send OTP) ──
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    console.log(`[AUTH] Forgot password requested for: ${email}`);
    const user = await User.findOne({ email });

    if (!user) {
      console.log(`[AUTH] No user found for ${email}, returning generic response`);
      return res.json({ success: true, message: 'If email exists, an OTP has been sent' });
    }

    if (user.authProvider === 'google') {
      return res.status(400).json({ success: false, message: 'This account uses Google Sign-In. Please reset via Google.' });
    }

    if (!canResendOTP(`reset:${email}`)) {
      const cooldown = getResendCooldown(`reset:${email}`);
      return res.status(429).json({ success: false, message: `Please wait ${cooldown}s before requesting a new OTP` });
    }

    const otp = generateOTP();
    console.log(`[AUTH] Password reset OTP generated for ${email}: ${otp}`);
    const otpHash = await hashOTP(otp);
    user.passwordResetOTP = otpHash;
    user.passwordResetExpiry = getOTPExpiry();
    await user.save({ validateBeforeSave: false });
    console.log(`[AUTH] Password reset OTP saved for ${email}, expires: ${user.passwordResetExpiry}`);

    markResendOTP(`reset:${email}`);
    try {
      await sendPasswordResetOTPEmail(email, user.name, otp);
      console.log(`[AUTH] ✅ Password reset OTP email sent to ${email}`);
    } catch (emailError) {
      console.error(`[AUTH] ❌ Password reset OTP email FAILED for ${email}:`);
      console.error(`[AUTH] Error code: ${emailError.code}`);
      console.error(`[AUTH] Error message: ${emailError.message}`);
      user.passwordResetOTP = undefined;
      user.passwordResetExpiry = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({ success: false, message: 'Email could not be sent', error: emailError.message });
    }

    res.json({ success: true, message: 'If email exists, an OTP has been sent' });
  } catch (error) { next(error); }
};

// ── RESEND FORGOT PASSWORD OTP ──
export const resendForgotPasswordOTP = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!canResendOTP(`reset:${email}`)) {
      const cooldown = getResendCooldown(`reset:${email}`);
      return res.status(429).json({ success: false, message: `Please wait ${cooldown}s before requesting a new OTP` });
    }

    const user = await User.findOne({ email }).select('+passwordResetOTP +passwordResetExpiry');
    if (!user) return res.json({ success: true, message: 'If email exists, an OTP has been sent' });

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    user.passwordResetOTP = otpHash;
    user.passwordResetExpiry = getOTPExpiry();
    await user.save({ validateBeforeSave: false });

    markResendOTP(`reset:${email}`);
    try { await sendPasswordResetOTPEmail(email, user.name, otp); } catch { return res.status(500).json({ success: false, message: 'Email could not be sent' }); }

    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) { next(error); }
};

// ── RESET PASSWORD (with OTP) ──
export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordResetOTP +passwordResetExpiry');
    if (!user) return res.status(400).json({ success: false, message: 'Invalid request' });

    if (!user.passwordResetOTP || !user.passwordResetExpiry) {
      return res.status(400).json({ success: false, message: 'No reset OTP found. Please request a new one.' });
    }

    if (isOTPExpired(user.passwordResetExpiry)) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    const isValid = await verifyOTPHash(otp, user.passwordResetOTP);
    if (!isValid) return res.status(400).json({ success: false, message: 'Invalid OTP' });

    user.password = password;
    user.passwordResetOTP = undefined;
    user.passwordResetExpiry = undefined;
    await user.save();

    const token = user.generateAuthToken();

    createNotification(user._id, {
      title: 'Password Reset Successful',
      description: 'Your password has been reset successfully.',
      type: 'auth',
    }).catch(() => {});

    res.json({ success: true, message: 'Password reset successful', data: { token } });
  } catch (error) { next(error); }
};

// ── GET ME ──
export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
};

// ── UPDATE PROFILE ──
export const updateProfile = async (req, res, next) => {
  try {
    const { name, avatar, preferences } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (preferences) updateData.preferences = { ...req.user.preferences, ...preferences };

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true });

    createNotification(req.user._id, {
      title: 'Profile Updated',
      description: 'Your profile has been updated successfully.',
      type: 'account',
    }).catch(() => {});

    res.json({ success: true, data: user });
  } catch (error) { next(error); }
};

// ── DELETE ACCOUNT ──
export const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user._id;

    createNotification(userId, {
      title: 'Account Deleted',
      description: 'Your account and all associated data have been permanently deleted.',
      type: 'account',
    }).catch(() => {});

    await Promise.all([
      Journal.deleteMany({ userId }),
      Mood.deleteMany({ userId }),
      Habit.deleteMany({ userId }),
      Chat.deleteMany({ userId }),
      Report.deleteMany({ userId }),
      VoiceNote.deleteMany({ userId }),
      Prediction.deleteMany({ userId }),
      Notification.deleteMany({ userId }),
      User.findByIdAndDelete(userId),
    ]);

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) { next(error); }
};
