import { PrismaClient } from '@prisma/client';
import { AppError, ErrorCode } from '../../middlewares/errorHandler';
import logger from '../../config/logger';
import {
    CreateModelPricingRequest,
    UpdateModelPricingRequest,
    ListModelPricingQuery,
    ModelPricingResponse,
    ListModelPricingResponse,
} from './modelPricing.schema';

const prisma = new PrismaClient();

/**
 * Create a new LLM model pricing entry
 * When creating a new pricing, automatically mark previous "latest" as not latest
 */
export async function createModelPricing(
    data: CreateModelPricingRequest
): Promise<ModelPricingResponse> {
    try {
        logger.info({
            action: 'create_model_pricing_start',
            modelName: data.modelName,
            provider: data.provider,
        });

        // Start a transaction to ensure atomicity
        const result = await prisma.$transaction(async (tx) => {
            // If this is marked as latest, unmark previous latest for same model/provider
            if (data.effectiveFrom) {
                // When setting a specific effective date, mark previous entries as not latest
                await tx.llmModelPricing.updateMany({
                    where: {
                        modelName: data.modelName,
                        provider: data.provider,
                        pricingTier: data.pricingTier || 'standard',
                        isLatest: true,
                    },
                    data: {
                        isLatest: false,
                        effectiveTo: new Date(data.effectiveFrom),
                    },
                });
            } else {
                // If no effective date specified, mark previous as not latest
                await tx.llmModelPricing.updateMany({
                    where: {
                        modelName: data.modelName,
                        provider: data.provider,
                        pricingTier: data.pricingTier || 'standard',
                        isLatest: true,
                    },
                    data: {
                        isLatest: false,
                        effectiveTo: new Date(),
                    },
                });
            }

            // Create new pricing entry
            const pricing = await tx.llmModelPricing.create({
                data: {
                    modelName: data.modelName,
                    provider: data.provider,
                    pricingTier: data.pricingTier || 'standard',
                    inputUsdPricePerMillionTokens: data.inputUsdPricePerMillionTokens,
                    outputUsdPricePerMillionTokens: data.outputUsdPricePerMillionTokens,
                    cachedInputUsdPricePerMillionTokens: data.cachedInputUsdPricePerMillionTokens,
                    description: data.description,
                    notes: data.notes,
                    effectiveFrom: data.effectiveFrom ? new Date(data.effectiveFrom) : new Date(),
                    isLatest: true,
                    isActive: true,
                    createdBy: data.createdBy ?? null,
                    lastUpdatedBy: data.lastUpdatedBy ?? data.createdBy ?? null,
                },
            });

            return pricing;
        });

        logger.info({
            action: 'create_model_pricing_success',
            pricingId: result.id,
        });

        const emailMap = await buildEmailMap([result.createdBy, result.lastUpdatedBy]);
        return formatModelPricingResponse(result, emailMap);
    } catch (error: any) {
        logger.error({
            action: 'create_model_pricing_error',
            error: error.message,
        });

        throw new AppError(
            ErrorCode.INTERNAL_ERROR,
            `Failed to create model pricing: ${error.message}`,
            500
        );
    }
}

/**
 * Get latest pricing for a specific model
 */
export async function getLatestModelPricing(
    modelName: string,
    provider: string = 'openai'
): Promise<ModelPricingResponse | null> {
    try {
        const pricing = await prisma.llmModelPricing.findFirst({
            where: {
                modelName,
                provider,
                isLatest: true,
                isActive: true,
            },
            orderBy: {
                effectiveFrom: 'desc',
            },
        });

        if (!pricing) {
            return null;
        }

        const emailMap = await buildEmailMap([pricing.createdBy, pricing.lastUpdatedBy]);
        return formatModelPricingResponse(pricing, emailMap);
    } catch (error: any) {
        logger.error({
            action: 'get_latest_model_pricing_error',
            modelName,
            provider,
            error: error.message,
        });

        throw new AppError(
            ErrorCode.INTERNAL_ERROR,
            `Failed to get model pricing: ${error.message}`,
            500
        );
    }
}

/**
 * List all model pricing entries with optional filters and pagination
 */
export async function listModelPricing(
    query: ListModelPricingQuery
): Promise<ListModelPricingResponse> {
    try {
        const { provider, modelName, pricingTier, isActive, isLatest, page = 1, limit = 50 } = query;

        // Build where clause
        const where: any = {};
        if (provider) where.provider = provider;
        if (modelName) where.modelName = modelName;
        if (pricingTier) where.pricingTier = pricingTier;
        if (isActive !== undefined) where.isActive = isActive === 'true';
        if (isLatest !== undefined) where.isLatest = isLatest === 'true';

        // Get total count
        const total = await prisma.llmModelPricing.count({ where });

        // Get paginated results
        const skip = (page - 1) * limit;
        const pricingEntries = await prisma.llmModelPricing.findMany({
            where,
            orderBy: [
                { modelName: 'asc' },
                { provider: 'asc' },
                { pricingTier: 'asc' },
                { effectiveFrom: 'desc' },
            ],
            skip,
            take: limit,
        });

        logger.info({
            action: 'list_model_pricing_success',
            count: pricingEntries.length,
            total,
        });

        const allIds = pricingEntries.flatMap((p) => [p.createdBy, p.lastUpdatedBy]);
        const emailMap = await buildEmailMap(allIds);

        return {
            data: pricingEntries.map((p) => formatModelPricingResponse(p, emailMap)),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    } catch (error: any) {
        logger.error({
            action: 'list_model_pricing_error',
            error: error.message,
        });

        throw new AppError(
            ErrorCode.INTERNAL_ERROR,
            `Failed to list model pricing: ${error.message}`,
            500
        );
    }
}

/**
 * Update an existing model pricing entry
 */
export async function updateModelPricing(
    id: string,
    data: UpdateModelPricingRequest
): Promise<ModelPricingResponse> {
    try {
        logger.info({
            action: 'update_model_pricing_start',
            pricingId: id,
        });

        // Check if pricing exists
        const existing = await prisma.llmModelPricing.findUnique({
            where: { id },
        });

        if (!existing) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                'Model pricing not found',
                404
            );
        }

        // If marking as latest, unmark previous latest
        if (data.isLatest === true) {
            await prisma.llmModelPricing.updateMany({
                where: {
                    modelName: existing.modelName,
                    provider: existing.provider,
                    pricingTier: existing.pricingTier,
                    isLatest: true,
                    id: { not: id },
                },
                data: {
                    isLatest: false,
                },
            });
        }

        // Update the pricing
        const updated = await prisma.llmModelPricing.update({
            where: { id },
            data: {
                inputUsdPricePerMillionTokens: data.inputUsdPricePerMillionTokens,
                outputUsdPricePerMillionTokens: data.outputUsdPricePerMillionTokens,
                cachedInputUsdPricePerMillionTokens: data.cachedInputUsdPricePerMillionTokens,
                description: data.description,
                notes: data.notes,
                isActive: data.isActive,
                isLatest: data.isLatest,
                effectiveTo: data.effectiveTo ? new Date(data.effectiveTo) : undefined,
                lastUpdatedBy: data.lastUpdatedBy ?? null,
            },
        });

        logger.info({
            action: 'update_model_pricing_success',
            pricingId: id,
        });

        const emailMap = await buildEmailMap([updated.createdBy, updated.lastUpdatedBy]);
        return formatModelPricingResponse(updated, emailMap);
    } catch (error: any) {
        logger.error({
            action: 'update_model_pricing_error',
            pricingId: id,
            error: error.message,
        });

        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(
            ErrorCode.INTERNAL_ERROR,
            `Failed to update model pricing: ${error.message}`,
            500
        );
    }
}

/**
 * Soft-delete a model pricing entry (sets isActive=false, isLatest=false)
 */
export async function deleteModelPricing(id: string, lastUpdatedBy?: string): Promise<void> {
    try {
        logger.info({
            action: 'delete_model_pricing_start',
            pricingId: id,
        });

        // Check if pricing exists
        const existing = await prisma.llmModelPricing.findUnique({
            where: { id },
        });

        if (!existing) {
            throw new AppError(
                ErrorCode.NOT_FOUND,
                'Model pricing not found',
                404
            );
        }

        // Soft delete: mark as inactive, record who last updated it
        await prisma.llmModelPricing.update({
            where: { id },
            data: {
                isActive: false,
                isLatest: false,
                lastUpdatedBy: lastUpdatedBy ?? null,
            },
        });

        logger.info({
            action: 'delete_model_pricing_success',
            pricingId: id,
        });
    } catch (error: any) {
        logger.error({
            action: 'delete_model_pricing_error',
            pricingId: id,
            error: error.message,
        });

        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(
            ErrorCode.INTERNAL_ERROR,
            `Failed to delete model pricing: ${error.message}`,
            500
        );
    }
}

/**
 * Calculate cost for a given token usage
 */
export async function calculateCost(
    modelName: string,
    inputTokens: number,
    outputTokens: number,
    provider: string = 'openai'
): Promise<{
    inputCostUsd: number;
    outputCostUsd: number;
    totalCostUsd: number;
}> {
    const pricing = await getLatestModelPricing(modelName, provider);

    if (!pricing) {
        logger.warn({
            action: 'calculate_cost_no_pricing',
            modelName,
            provider,
        });

        return {
            inputCostUsd: 0,
            outputCostUsd: 0,
            totalCostUsd: 0,
        };
    }

    // Calculate costs using Float fields (USD per million tokens)
    // No rounding: preserve full precision
    const inputCostUsd = (inputTokens / 1_000_000) * pricing.inputUsdPricePerMillionTokens;
    const outputCostUsd = (outputTokens / 1_000_000) * pricing.outputUsdPricePerMillionTokens;
    const totalCostUsd = inputCostUsd + outputCostUsd;

    return {
        inputCostUsd,
        outputCostUsd,
        totalCostUsd,
    };
}

/**
 * Batch-resolve user IDs → emails. Skips null and non-UUID values like 'system-seed'.
 */
async function buildEmailMap(ids: (string | null)[]): Promise<Map<string, string>> {
    const unique = [...new Set(ids.filter((id): id is string => !!id && id !== 'system-seed'))];
    if (unique.length === 0) return new Map();
    const users = await prisma.user.findMany({
        where: { id: { in: unique } },
        select: { id: true, email: true },
    });
    return new Map(users.map((u) => [u.id, u.email]));
}

/**
 * Helper function to format Prisma model to API response
 */
function formatModelPricingResponse(pricing: any, emailMap: Map<string, string> = new Map()): ModelPricingResponse {
    const resolveEmail = (id: string | null): string | null => {
        if (!id) return null;
        if (id === 'system-seed') return 'system-seed';
        return emailMap.get(id) ?? null;
    };

    return {
        id: pricing.id,
        modelName: pricing.modelName,
        provider: pricing.provider,
        pricingTier: pricing.pricingTier,
        inputUsdPricePerMillionTokens: pricing.inputUsdPricePerMillionTokens,
        outputUsdPricePerMillionTokens: pricing.outputUsdPricePerMillionTokens,
        cachedInputUsdPricePerMillionTokens: pricing.cachedInputUsdPricePerMillionTokens,
        isActive: pricing.isActive,
        isLatest: pricing.isLatest,
        description: pricing.description,
        notes: pricing.notes,
        effectiveFrom: pricing.effectiveFrom.toISOString(),
        effectiveTo: pricing.effectiveTo ? pricing.effectiveTo.toISOString() : null,
        createdAt: pricing.createdAt.toISOString(),
        updatedAt: pricing.updatedAt.toISOString(),
        createdBy: pricing.createdBy ?? null,
        lastUpdatedBy: pricing.lastUpdatedBy ?? null,
        createdByEmail: resolveEmail(pricing.createdBy ?? null),
        lastUpdatedByEmail: resolveEmail(pricing.lastUpdatedBy ?? null),
    };
}
