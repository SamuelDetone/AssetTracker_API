import { Request, Response, Router } from 'express';

import { prisma } from '../../database/prisma/client.js';

const healthRoutes = Router();

healthRoutes.get('/health', async (_request: Request, response: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return response.status(200).json({
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: 'connected',
    });
  } catch {
    return response.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
    });
  }
});

export { healthRoutes };
