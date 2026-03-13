import type { Request, Response, NextFunction } from 'express'
import { db } from '../config/database.js'
import { auditLogs } from '../db/schema/index.js'
import { genId } from '../utils/id.js'

export function auditLog(action: string, entityType?: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Run after response is sent
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const actorType = req.agentId ? 'agent' : req.userId ? 'customer' : 'system'
        const actorId = req.agentId || req.userId || 'system'
        db.insert(auditLogs)
          .values({
            id: genId(),
            actorType: actorType as 'customer' | 'agent' | 'system',
            actorId,
            action,
            entityType: entityType || undefined,
            entityId: (req.params.id as string) || undefined,
            ipAddress: (req.ip || req.socket.remoteAddress) as string | undefined,
          })
          .catch(() => {}) // fire and forget
      }
    })
    next()
  }
}
