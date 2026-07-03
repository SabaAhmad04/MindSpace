import express from 'express';
import {
  signup, login, verifyEmailOTP, resendOTP, googleAuth,
  forgotPassword, resendForgotPasswordOTP, resetPassword,
  getMe, updateProfile, deleteAccount,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  signupSchema, loginSchema, verifyOTPSchema, resendOTPSchema,
  forgotPasswordSchema, resetPasswordSchema, googleAuthSchema,
} from '../utils/validators.js';

const router = express.Router();

router.post('/signup', validate(signupSchema), signup);
router.post('/login', validate(loginSchema), login);
router.post('/verify-otp', validate(verifyOTPSchema), verifyEmailOTP);
router.post('/resend-otp', validate(resendOTPSchema), resendOTP);
router.post('/google', validate(googleAuthSchema), googleAuth);
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
router.post('/resend-forgot-password-otp', validate(resendOTPSchema), resendForgotPasswordOTP);
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.delete('/account', protect, deleteAccount);

export default router;
