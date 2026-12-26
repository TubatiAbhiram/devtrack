import cors from 'cors';
import express from 'express';
import { isDatabaseConnected } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requireDatabase } from './middleware/requireDatabase.js';
import applicationRoutes from './routes/applicationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

const app = express();

app.disable('x-powered-by');
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: '50kb' }));

app.get('/api/health', (req, res) => {
  const connected = isDatabaseConnected();
  res.status(connected ? 200 : 503).json({
    data: { database: connected ? 'connected' : 'disconnected' },
  });
});

app.use('/api/applications', requireDatabase, applicationRoutes);
app.use('/api/dashboard', requireDatabase, dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
