import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import healthRouter from './routes/health';
import { logger } from './logger';

const app = express();

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"],
    },
  },
}));

// CORS - development only
if (config.nodeEnv === 'development') {
  app.use(cors({ origin: config.corsOrigin }));
  logger.info(`CORS enabled for ${config.corsOrigin}`);
}

// Body parsing
app.use(express.json({ limit: '64kb' }));

// Routes
app.use(healthRouter);

// Error handling
app.use(errorHandler);

export default app;
