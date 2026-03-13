import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email').optional(),
    phone: z.string().optional(),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be at most 30 characters')
      .optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.string().optional(),
    dateOfBirth: z.string().optional(),
  })
  .refine((data) => data.email || data.username, {
    message: 'At least email or username is required',
    path: ['email'],
  });

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const otpSendSchema = z.object({
  phone: z.string().min(1, 'Phone number is required'),
});

export const otpVerifySchema = z.object({
  phone: z.string().min(1, 'Phone number is required'),
  code: z.string().length(6, 'OTP code must be 6 characters'),
});

export const agentRegisterSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  licenseNumber: z.string().optional(),
  licenseState: z.string().optional(),
  region: z.string().optional(),
  agencyName: z.string().optional(),
  phone: z.string().optional(),
});

export const agentLoginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  dateOfBirth: z.string().optional(),
  paperlessEnrolled: z.boolean().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OtpSendInput = z.infer<typeof otpSendSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type AgentRegisterInput = z.infer<typeof agentRegisterSchema>;
export type AgentLoginInput = z.infer<typeof agentLoginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
