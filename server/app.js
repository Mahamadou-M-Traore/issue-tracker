import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';

import authRoutes from './routes/auth.route.js';
import userRoutes from './routes/user.route.js';
import issueRoutes from './routes/issues.route.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({ origin: env.client, credentials: true }));

// liveness check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Routes
app.use('/auth', authRoutes);
app.use('/user', userRoutes);
app.use('/issues', issueRoutes);

// Errors
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found.',
  });
});
app.use((err, req, res) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
});

export default app;
