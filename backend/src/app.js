const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const actorContextMiddleware = require('./middlewares/actorContext');
const notFoundMiddleware = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const apiRoutes = require('./routes');
const dbViewerRoutes = require('./routes/dbViewerRoutes');

function createApp() {
  const app = express();

  const allowedOrigins = env.corsOrigin
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(helmet({
    contentSecurityPolicy: false,
  }));
  app.use(
    cors({
      origin: allowedOrigins.includes('*') ? true : allowedOrigins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(actorContextMiddleware);

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        name: 'IMH-IT E-Service Portal Backend API',
        standard: 'ITGC-01 (2569)',
        health: '/api/health',
        dbViewer: env.nodeEnv !== 'production' ? '/db' : undefined,
      },
    });
  });

  if (env.nodeEnv !== 'production') {
    app.use('/db', dbViewerRoutes);
  }

  app.use('/api', apiRoutes);
  app.use(notFoundMiddleware);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
