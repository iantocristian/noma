import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import path from 'node:path';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';
import healthRouter from './routes/health';
import todosRouter from './routes/todos';
import { logger } from './logger';

const app = express();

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

if (config.nodeEnv === 'development') {
  app.use(cors({ origin: config.corsOrigin }));
  logger.info(`CORS enabled for ${config.corsOrigin}`);
}

app.use(express.json({ limit: '64kb' }));

app.use(healthRouter);
app.use(todosRouter);

if (config.nodeEnv === 'production') {
  const frontendPath = path.join(__dirname, '..', 'public');
  app.use(express.static(frontendPath, {
    maxAge: '1y',
    immutable: true,
  }));
  app.get('{*path}', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
  logger.info(`Serving frontend from ${frontendPath}`);
}

app.use(errorHandler);

export default app;
