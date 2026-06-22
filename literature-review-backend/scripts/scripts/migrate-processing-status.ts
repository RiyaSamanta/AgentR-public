import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function migrateProcessingStatus() {
    console.log('🚀 Starting data migration: isProcessedByLlm → processingStatus');
    console.log('─'.repeat(60));

    try {
        // Count total papers
        const totalPapers = await prisma.candidatePaper.count();
        console.log(`📊 Total papers in database: ${totalPapers}`);

        if (totalPapers === 0) {
            console.log('✅ No papers to migrate. Migration complete!');
            return;
        }

        // Migrate papers where isProcessedByLlm = true → EVALUATED
        const evaluatedCount = await prisma.candidatePaper.updateMany({
            where: { isProcessedByLlm: true },
            data: { processingStatus: 'EVALUATED' }
        });

        console.log(`✅ Migrated ${evaluatedCount.count} papers to EVALUATED`);

        // Migrate papers where isProcessedByLlm = false → NOT_INITIATED
        const notInitiatedCount = await prisma.candidatePaper.updateMany({
            where: { isProcessedByLlm: false },
            data: { processingStatus: 'NOT_INITIATED' }
        });

        console.log(`✅ Migrated ${notInitiatedCount.count} papers to NOT_INITIATED`);

        // Verify migration
        const verifyEvaluated = await prisma.candidatePaper.count({
            where: { processingStatus: 'EVALUATED' }
        });

        const verifyNotInitiated = await prisma.candidatePaper.count({
            where: { processingStatus: 'NOT_INITIATED' }
        });

        console.log('─'.repeat(60));
        console.log('📋 Migration Summary:');
        console.log(`   - EVALUATED: ${verifyEvaluated} papers`);
        console.log(`   - NOT_INITIATED: ${verifyNotInitiated} papers`);
        console.log(`   - Total: ${verifyEvaluated + verifyNotInitiated} papers`);

        if (verifyEvaluated + verifyNotInitiated === totalPapers) {
            console.log('✅ Migration completed successfully! All papers migrated.');
        } else {
            console.warn('⚠️  Warning: Some papers may not have been migrated.');
        }

    } catch (error) {
        console.error('❌ Migration failed:', error);
        throw error;
    }
}

migrateProcessingStatus()
    .catch((error) => {
        console.error('Fatal error:', error);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
