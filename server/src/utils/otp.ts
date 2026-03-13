import { redis } from '../config/redis.js'
import { env } from '../config/env.js'
import { logger } from './logger.js'

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function sendOTP(phone: string): Promise<void> {
  const code = generateOTP()
  const key = `otp:${phone}`
  await redis.setex(key, env.OTP_TTL, code)
  // Simulated — log to console
  logger.info(`📱 OTP for ${phone}: ${code}`)
  console.log(`\n🔐 ============================`)
  console.log(`   OTP for ${phone}: ${code}`)
  console.log(`   Expires in ${env.OTP_TTL}s`)
  console.log(`============================\n`)
}

export async function verifyOTP(phone: string, code: string): Promise<boolean> {
  const key = `otp:${phone}`
  const stored = await redis.get(key)
  if (!stored || stored !== code) return false
  await redis.del(key)
  return true
}
