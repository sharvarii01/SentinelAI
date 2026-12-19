import express from 'express';
import cors from 'cors';
import cameraRoutes from './routes/camera.routes';
import systemRoutes from './routes/system.routes';
import dashboardRoutes from './routes/dashboard.routes';
import alertRoutes from './routes/alert.routes';
import incidentRoutes from './routes/incident.routes';
import timelineRoutes from './routes/timeline.routes';
import crowdRoutes from './routes/crowd.routes';
import reportRoutes from './routes/report.routes';
import staffRoutes from './routes/staff.routes';
import aiInternalRoutes from './routes/ai.internal.routes';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);

// Health check root
app.get('/', (_req, res) => {
  res.json({
    name: 'SentinelAI Backend API',
    version: '4.8.2',
    status: 'online',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes under /api
app.use('/api/dashboard', dashboardRoutes);
app.use('/api', cameraRoutes);
app.use('/api', alertRoutes);
app.use('/api', incidentRoutes);
app.use('/api', timelineRoutes);
app.use('/api', crowdRoutes);
app.use('/api', reportRoutes);
app.use('/api', staffRoutes);
app.use('/api', aiInternalRoutes);
app.use('/api', systemRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

export default app;
