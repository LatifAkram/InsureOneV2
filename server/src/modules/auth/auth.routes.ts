import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware.js';
import {
  authMiddleware,
  customerOnly,
  agentOnly,
} from '../../middleware/auth.middleware.js';
import { authLimiter } from '../../middleware/rate-limit.middleware.js';
import {
  registerSchema,
  loginSchema,
  otpSendSchema,
  otpVerifySchema,
  agentRegisterSchema,
  agentLoginSchema,
  updateProfileSchema,
} from './auth.validators.js';
import {
  register,
  login,
  sendOTP,
  verifyOTP,
  refresh,
  logout,
  getMe,
  updateMe,
  agentRegister,
  agentLogin,
  agentGetMe,
} from './auth.controller.js';

export const authRoutes = Router();

// Customer auth
authRoutes.post('/register', authLimiter, validate(registerSchema), register);
authRoutes.post('/login', authLimiter, validate(loginSchema), login);
authRoutes.post('/otp/send', authLimiter, validate(otpSendSchema), sendOTP);
authRoutes.post('/otp/verify', authLimiter, validate(otpVerifySchema), verifyOTP);

// Token management
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout', authMiddleware, logout);

// Customer profile
authRoutes.get('/me', authMiddleware, customerOnly, getMe);
authRoutes.put('/me', authMiddleware, customerOnly, validate(updateProfileSchema), updateMe);

// Agent auth
authRoutes.post('/agent/register', authLimiter, validate(agentRegisterSchema), agentRegister);
authRoutes.post('/agent/login', authLimiter, validate(agentLoginSchema), agentLogin);
authRoutes.get('/agent/me', authMiddleware, agentOnly, agentGetMe);
