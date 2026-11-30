import { env } from '../infrastructure/config/env.js';
import { prisma } from '../infrastructure/database/prisma/client.js';
import { app } from './app.js';

const port = env.PORT;
const shutdownTimeoutMs = 10_000;
let isShuttingDown = false;

const server = app.listen(port, () => {
  console.info(`AssetTracker API running on port ${port}`);
});

async function gracefulShutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  console.warn(`Received ${signal}. Closing HTTP server and database connections...`);

  const forceShutdown = setTimeout(() => {
    console.error('Shutdown timeout exceeded. Forcing process exit.');
    process.exit(1);
  }, shutdownTimeoutMs);

  forceShutdown.unref();

  server.close((error) => {
    void prisma
      .$disconnect()
      .then(() => {
        clearTimeout(forceShutdown);
        console.info('AssetTracker API shut down safely.');
        process.exit(error ? 1 : 0);
      })
      .catch((disconnectError: unknown) => {
        clearTimeout(forceShutdown);
        console.error('Failed to close Prisma connection.', disconnectError);
        process.exit(1);
      });
  });
}

process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => void gracefulShutdown('SIGINT'));
