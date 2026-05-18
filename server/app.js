import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';

import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger.js';

import authRoutes from './routes/auth.route.js';
import userRoutes from './routes/users.route.js';
import issueRoutes from './routes/issues.route.js';
import healthRoutes from './routes/health.route.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({ origin: env.client, credentials: true }));

// swagger documentation
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// liveness check
app.use('/health', healthRoutes);

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/issues', issueRoutes);

// Errors
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found.',
  });
});
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
  next();
});

export default app;
