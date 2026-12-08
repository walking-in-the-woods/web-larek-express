import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const TEMP_DIR = process.env.UPLOAD_PATH_TEMP || 'temp';

const config = {
  PORT: process.env.PORT || '3000',
  DB_ADDRESS: process.env.DB_ADDRESS || 'mongodb://127.0.0.1:27017/weblarek',
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret',
  AUTH_ACCESS_TOKEN_EXPIRY: process.env.AUTH_ACCESS_TOKEN_EXPIRY || '10m',
  AUTH_REFRESH_TOKEN_EXPIRY: process.env.AUTH_REFRESH_TOKEN_EXPIRY || '7d',
  UPLOAD_PATH: process.env.UPLOAD_PATH || 'images',
  UPLOAD_PATH_TEMP: TEMP_DIR,
  ORIGIN_ALLOW: process.env.ORIGIN_ALLOW || 'http://localhost:5173',
  PUBLIC_PATH: path.join(__dirname, 'public'),
  TEMP_PATH: path.join(__dirname, TEMP_DIR),
};

export default config;
