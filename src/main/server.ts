import { env } from '../infrastructure/config/env.js';
import { prisma } from '../infrastructure/database/prisma/client.js';
import { logger } from '../infrastructure/observability/logger.js';
import { app } from './app.js';

const port = env.PORT;
const shutdownTimeoutMs = 10_000;
let isShuttingDown = false;

const server = app.listen(port, '0.0.0.0', () => {
  logger.info({ port, environment: env.NODE_ENV }, 'AssetTracker API running');
});

async function gracefulShutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  logger.warn({ signal }, 'Closing HTTP server and database connections');

  const forceShutdown = setTimeout(() => {
    logger.error('Shutdown timeout exceeded. Forcing process exit.');
    process.exit(1);
  }, shutdownTimeoutMs);

  forceShutdown.unref();

  server.close((error) => {
    void prisma
      .$disconnect()
      .then(() => {
        clearTimeout(forceShutdown);
        logger.info('AssetTracker API shut down safely.');
        process.exit(error ? 1 : 0);
      })
      .catch((disconnectError: unknown) => {
        clearTimeout(forceShutdown);
        logger.error({ err: disconnectError }, 'Failed to close Prisma connection');
        process.exit(1);
      });
  });
}

process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => void gracefulShutdown('SIGINT'));
