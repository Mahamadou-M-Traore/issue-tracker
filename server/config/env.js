import dotenv from 'dotenv';

dotenv.config();

function validateEnv() {
  if (!process.env.DATABASE_URL) throw new Error('Database URL is missing.');
  if (!process.env.JWT_SECRET) throw new Error('JWT Secret is missing.');
  if (!process.env.CLIENT_URL) throw new Error('Client URL is missing.');
}

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const ENV = process.env.NODE_ENV ? process.env.NODE_ENV : 'development';

const env = Object.freeze({
  port: PORT,
  nodeEnv: ENV,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  client: process.env.CLIENT_URL,
});

export { env, validateEnv };
