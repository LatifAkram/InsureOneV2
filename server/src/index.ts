import { app } from './app.js'
import { env } from './config/env.js'
import { logger } from './utils/logger.js'
import { initDatabase } from './db/schema/init.js'

async function main() {
  // Initialize database tables
  await initDatabase()

  app.listen(env.PORT, () => {
    logger.info(`🚀 InsureOne API running on http://localhost:${env.PORT}`)
    logger.info(`   Environment: ${env.NODE_ENV}`)
    logger.info(`   Health check: http://localhost:${env.PORT}/health`)
  })
}

main().catch((err) => {
  logger.error(err, 'Failed to start server')
  process.exit(1)
})
