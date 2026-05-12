import app from './app.js';
import { env, validateEnv } from './config/env.js';

validateEnv();
const server = app.listen(env.port, () =>
  console.log(`running on port ${env.port} in ${env.nodeEnv} mode`)
);

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('SIGTERM', () => {
  server.close(() => {
    console.log('Server closed');
  });
});
process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server closed (SIGINT)');
  });
});
