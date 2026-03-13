import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import { ApiError } from '../../utils/api-error.js';
import {
  registerCustomer,
  loginCustomer,
  sendCustomerOTP,
  verifyCustomerOTP,
  registerAgent,
  loginAgent,
  getProfile,
  updateProfile,
  getAgentProfile,
  logout as logoutService,
} from './auth.service.js';
import { refreshTokenPair } from './token.service.js';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await registerCustomer(req.body);
  res.status(201).json(result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { identifier, password } = req.body;
  const result = await loginCustomer(identifier, password);
  res.status(200).json(result);
});

export const sendOTP = asyncHandler(async (req: Request, res: Response) => {
  const { phone } = req.body;
  await sendCustomerOTP(phone);
  res.status(200).json({ message: 'OTP sent' });
});

export const verifyOTP = asyncHandler(async (req: Request, res: Response) => {
  const { phone, code } = req.body;
  const result = await verifyCustomerOTP(phone, code);
  res.status(200).json(result);
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh token is required');

  const result = await refreshTokenPair(refreshToken);
  res.status(200).json(result);
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const { sub, role } = req.jwtPayload as { sub: string; role: string };

  if (role === 'customer') {
    await logoutService(sub, undefined);
  } else {
    await logoutService(undefined, sub);
  }

  res.status(200).json({ message: 'Logged out' });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const { sub } = req.jwtPayload as { sub: string };
  const user = await getProfile(sub);
  res.status(200).json({ user });
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const { sub } = req.jwtPayload as { sub: string };
  const user = await updateProfile(sub, req.body);
  res.status(200).json({ user });
});

export const agentRegister = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await registerAgent(req.body);
    res.status(201).json(result);
  },
);

export const agentLogin = asyncHandler(
  async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const result = await loginAgent(email, password);
    res.status(200).json(result);
  },
);

export const agentGetMe = asyncHandler(
  async (req: Request, res: Response) => {
    const { sub } = req.jwtPayload as { sub: string };
    const agent = await getAgentProfile(sub);
    res.status(200).json({ agent });
  },
);
