import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface Config {
  NODE_ENV: string;
  PORT: number;
  MONGODB_URI: string;
  CORS_ORIGINS: string[];
  MAX_FILE_SIZE: string;
  QDRANT_HOST: string;
  QDRANT_API_KEY?: string;
}

const config: Config = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/research-papers',
  CORS_ORIGINS: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  MAX_FILE_SIZE: process.env.MAX_FILE_SIZE || '10mb',
  QDRANT_HOST: process.env.QDRANT_HOST || 'http://localhost:6333',
  QDRANT_API_KEY: process.env.QDRANT_API_KEY,
};

export default config;