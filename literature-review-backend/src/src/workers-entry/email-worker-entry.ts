// Entry point for Email Worker on Render
import logger from '../config/logger';
import { emailWorker } from '../workers/email.worker';

logger.info('🔄 Starting Email Worker...');

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, closing email worker...');
    await emailWorker.close();
    process.exit(0);
});

process.on('SIGINT', async () => {
    logger.info('SIGINT received, closing email worker...');
    await emailWorker.close();
    process.exit(0);
});

logger.info('✅ Email Worker is running');
