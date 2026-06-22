// Entry point for Project Worker on Render
import logger from '../config/logger';
import { projectWorker } from '../workers/project.worker';

logger.info('🔄 Starting Project Worker...');

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, closing project worker...');
    await projectWorker.close();
    process.exit(0);
});

process.on('SIGINT', async () => {
    logger.info('SIGINT received, closing project worker...');
    await projectWorker.close();
    process.exit(0);
});

logger.info('✅ Project Worker is running');
