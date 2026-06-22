// Entry point for Paper Worker on Render
import logger from '../config/logger';
import { paperWorker } from '../workers/paper.worker';

logger.info('🔄 Starting Paper Worker...');

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, closing paper worker...');
    await paperWorker.close();
    process.exit(0);
});

process.on('SIGINT', async () => {
    logger.info('SIGINT received, closing paper worker...');
    await paperWorker.close();
    process.exit(0);
});

logger.info('✅ Paper Worker is running');
