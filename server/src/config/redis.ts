import { env } from './env.js'
import { logger } from '../utils/logger.js'

/** In-memory Redis fallback for local dev without Redis */
class MemoryStore {
  private store = new Map<string, { value: string; expiresAt?: number }>()

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key)
    if (!entry) return null
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }
    return entry.value
  }

  async set(key: string, value: string, _mode?: string, ttl?: number): Promise<void> {
    this.store.set(key, {
      value,
      expiresAt: ttl ? Date.now() + ttl * 1000 : undefined,
    })
  }

  async setex(key: string, ttl: number, value: string): Promise<void> {
    this.store.set(key, { value, expiresAt: Date.now() + ttl * 1000 })
  }

  async del(key: string): Promise<void> {
    this.store.delete(key)
  }

  async exists(key: string): Promise<number> {
    const entry = this.store.get(key)
    if (!entry) return 0
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return 0
    }
    return 1
  }
}

export type RedisClient = MemoryStore

let redisClient: RedisClient

try {
  // Try connecting to Redis
  const { default: Redis } = await import('ioredis')
  const client = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1, lazyConnect: true, retryStrategy: () => null })
  client.on('error', () => {}) // suppress connection errors
  await client.connect()
  // If connected, wrap it to match our interface
  redisClient = client as unknown as RedisClient
  logger.info('Redis connected')
} catch {
  logger.info('Redis unavailable — using in-memory store')
  redisClient = new MemoryStore()
}

export const redis = redisClient
