import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';

import { corsOptions } from '../infrastructure/http/config/corsOptions.js';
import { helmetOptions } from '../infrastructure/http/config/helmetOptions.js';
import { errorHandler } from '../infrastructure/http/middlewares/errorHandler.js';
import { parseCookies } from '../infrastructure/http/middlewares/parseCookies.js';
import { apiRateLimiter } from '../infrastructure/http/middlewares/rateLimiters.js';
import { sanitizeRequest } from '../infrastructure/http/middlewares/sanitizeRequest.js';
import { assetRoutes } from '../infrastructure/http/routes/assetRoutes.js';
import { authRoutes } from '../infrastructure/http/routes/authRoutes.js';
import { healthRoutes } from '../infrastructure/http/routes/healthRoutes.js';
import { investorRoutes } from '../infrastructure/http/routes/investorRoutes.js';
import { marketRoutes } from '../infrastructure/http/routes/marketRoutes.js';
import { logger } from '../infrastructure/observability/logger.js';
import { openApiDocument } from './docs/openApi.js';

const app = express();

app.use(helmet(helmetOptions));
app.use(cors(corsOptions));
app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (request) => request.url === '/health',
    },
  }),
);
app.use(healthRoutes);
app.use('/api/v1', apiRateLimiter);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(parseCookies);
app.use(sanitizeRequest);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));
app.use('/api/v1', assetRoutes);
app.use('/api/v1', authRoutes);
app.use('/api/v1', investorRoutes);
app.use('/api/v1', marketRoutes);
app.use(errorHandler);

export { app };
