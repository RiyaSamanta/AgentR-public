import { Redis } from 'ioredis';
import dotenv from 'dotenv';
import logger from './logger';

dotenv.config();

// Support both REDIS_URL (Render format with TLS) and legacy host/port/password
let redisConnection: Redis;

if (process.env.REDIS_URL) {
    // Use REDIS_URL if provided (supports rediss:// for TLS)
    redisConnection = new Redis(process.env.REDIS_URL, {
        maxRetriesPerRequest: null,
        tls: process.env.REDIS_URL.startsWith('rediss://') ? {
            rejectUnauthorized: false // Required for Render Redis
        } : undefined
    });
} else {
    // Fallback to legacy host/port/password configuration
    const redisConfig = {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD || undefined,
        maxRetriesPerRequest: null,
    };
    redisConnection = new Redis(redisConfig);
}

export { redisConnection };

redisConnection.on('error', (err) => {
    logger.error('Redis connection error', err);
});

redisConnection.on('connect', () => {
    logger.info('Connected to Redis');
});
