import app from './app.js';
import env from './config/env.js';

const server = app.listen(env.port, () =>
  console.log(`running on port ${env.port} in ${env.nodeEnv} mode`)
);

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  server.close(() => process.exit(1));
  setTimeout(() => process.exit(1), 5000);
});
