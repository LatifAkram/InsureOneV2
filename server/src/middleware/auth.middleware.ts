import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { ApiError } from '../utils/api-error.js'

export interface JwtPayload {
  sub: string
  role: 'customer' | 'agent'
  iat: number
  exp: number
}

declare global {
  namespace Express {
    interface Request {
      userId?: string
      agentId?: string
      jwtPayload?: JwtPayload
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    next(ApiError.unauthorized('Missing or invalid authorization header'))
    return
  }

  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload
    req.jwtPayload = payload
    if (payload.role === 'customer') {
      req.userId = payload.sub
    } else {
      req.agentId = payload.sub
    }
    next()
  } catch {
    next(ApiError.unauthorized('Invalid or expired token'))
  }
}

export function customerOnly(req: Request, _res: Response, next: NextFunction): void {
  if (!req.userId) {
    next(ApiError.forbidden('Customer access only'))
    return
  }
  next()
}

export function agentOnly(req: Request, _res: Response, next: NextFunction): void {
  if (!req.agentId) {
    next(ApiError.forbidden('Agent access only'))
    return
  }
  next()
}
