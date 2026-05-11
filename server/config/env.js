import dotenv from 'dotenv';

dotenv.config();

if (!process.env.DATABASE_URL) throw Error('Database URL is missing.');
if (!process.env.JWT_SECRET) throw Error('JWT Secret is missing.');
if (!process.env.CLIENT_URL) throw Error('Client URL is missing.');

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const ENV = process.env.NODE_ENV ? process.env.NODE_ENV : 'development';

const env = {
  port: PORT,
  nodeEnv: ENV,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  client: process.env.CLIENT_URL,
};

export default Object.freeze(env);
