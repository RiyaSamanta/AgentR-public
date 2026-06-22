import { Request, Response, NextFunction } from 'express';
import {
    getUserUsage,
    getUserUsageCredits,
    getProjectUsage,
    getProjectUsageCredits,
    getAllUsersBillingSummary,
    getAllUsersBillingSummaryCredits,
    getMonthlyUsageAllUsers,
    getMonthlyUsageByUser,
    getAggregatedUsageByUsers,
    getAdminDashboardStats,
} from '../services/llmUsage/llmUsage.service';
import logger from '../config/logger';

/**
 * Get current user's LLM usage in USD
 * 
 * @route GET /v1/llm-usage/my-usage
 * @access Protected
 */
export async function handleGetMyUsage(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.userId!;
        const { startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate as string) : undefined;
        const end = endDate ? new Date(endDate as string) : undefined;

        const usage = await getUserUsage(userId, start, end);

        res.status(200).json({
            success: true,
            data: usage,
        });
    } catch (error) {
        logger.error('Error getting user usage:', error);
        next(error);
    }
}

/**
 * Get current user's LLM usage in AI CREDITS
 * 
 * @route GET /v1/llm-usage/my-usage-credits
 * @access Protected
 */
export async function handleGetMyUsageCredits(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.userId!;
        const { startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate as string) : undefined;
        const end = endDate ? new Date(endDate as string) : undefined;

        const usage = await getUserUsageCredits(userId, start, end);

        res.status(200).json({
            success: true,
            data: usage,
        });
    } catch (error) {
        logger.error('Error getting user usage credits:', error);
        next(error);
    }
}

/**
 * Get project's LLM usage in USD
 * 
 * @route GET /v1/llm-usage/project/:projectId
 * @access Protected
 */
export async function handleGetProjectUsage(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { projectId } = req.params;
        const { startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate as string) : undefined;
        const end = endDate ? new Date(endDate as string) : undefined;

        const usage = await getProjectUsage(projectId, start, end);

        res.status(200).json({
            success: true,
            data: usage,
        });
    } catch (error) {
        logger.error('Error getting project usage:', error);
        next(error);
    }
}

/**
 * Get project's LLM usage in AI CREDITS
 * 
 * @route GET /v1/llm-usage/project-credits/:projectId
 * @access Protected
 */
export async function handleGetProjectUsageCredits(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { projectId } = req.params;
        const { startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate as string) : undefined;
        const end = endDate ? new Date(endDate as string) : undefined;

        const usage = await getProjectUsageCredits(projectId, start, end);

        res.status(200).json({
            success: true,
            data: usage,
        });
    } catch (error) {
        logger.error('Error getting project usage credits:', error);
        next(error);
    }
}

/**
 * Get all users' billing summary in USD (admin only)
 * 
 * @route GET /v1/llm-usage/admin/all-users
 * @access Admin
 */
export async function handleGetAllUsersBilling(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate as string) : undefined;
        const end = endDate ? new Date(endDate as string) : undefined;

        const summary = await getAllUsersBillingSummary(start, end);

        res.status(200).json({
            success: true,
            data: summary,
        });
    } catch (error) {
        logger.error('Error getting all users billing:', error);
        next(error);
    }
}

/**
 * Get admin dashboard stats (admin only)
 *
 * @route GET /v1/llm-usage/admin/dashboard
 * @access Admin
 */
export async function handleGetAdminDashboardStats(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const data = await getAdminDashboardStats();
        res.status(200).json({ success: true, data });
    } catch (error) {
        logger.error('Error getting admin dashboard stats:', error);
        next(error);
    }
}

/**
 * Get LLM usage aggregated per user for a month range (admin only)
 *
 * @route GET /v1/llm-usage/admin/users-aggregate
 * @access Admin
 * @query fromMonth, fromYear, toMonth, toYear (all required, integers)
 */
export async function handleGetAggregatedUsageByUsers(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const now = new Date();
        const fromMonth = parseInt((req.query.fromMonth as string) ?? String(now.getMonth() + 1), 10);
        const fromYear  = parseInt((req.query.fromYear  as string) ?? String(now.getFullYear()), 10);
        const toMonth   = parseInt((req.query.toMonth   as string) ?? String(now.getMonth() + 1), 10);
        const toYear    = parseInt((req.query.toYear    as string) ?? String(now.getFullYear()), 10);

        if ([fromMonth, fromYear, toMonth, toYear].some(isNaN)) {
            res.status(400).json({ success: false, message: 'fromMonth, fromYear, toMonth, toYear must be valid integers' });
            return;
        }

        const data = await getAggregatedUsageByUsers(fromMonth, fromYear, toMonth, toYear);
        res.status(200).json({ success: true, data, meta: { total: data.length } });
    } catch (error) {
        logger.error('Error getting aggregated usage by users:', error);
        next(error);
    }
}

/**
 * Get monthly LLM usage for all users (admin only)
 *
 * @route GET /v1/llm-usage/admin/monthly
 * @access Admin
 */
export async function handleGetMonthlyUsageAllUsers(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const data = await getMonthlyUsageAllUsers();
        res.status(200).json({ success: true, data, meta: { total: data.length } });
    } catch (error) {
        logger.error('Error getting monthly usage (all users):', error);
        next(error);
    }
}

/**
 * Get monthly LLM usage for a specific user (admin only)
 *
 * @route GET /v1/llm-usage/admin/monthly/:userId
 * @access Admin
 */
export async function handleGetMonthlyUsageByUser(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { userId } = req.params;
        if (!userId) {
            res.status(400).json({ success: false, message: 'userId is required' });
            return;
        }
        const data = await getMonthlyUsageByUser(userId);
        res.status(200).json({ success: true, data, meta: { total: data.length } });
    } catch (error) {
        logger.error('Error getting monthly usage for user:', error);
        next(error);
    }
}

/**
 * Get all users' billing summary in AI CREDITS (admin only)
 *
 * @route GET /v1/llm-usage/admin/all-users-credits
 * @access Admin
 */
export async function handleGetAllUsersBillingCredits(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { startDate, endDate } = req.query;

        const start = startDate ? new Date(startDate as string) : undefined;
        const end = endDate ? new Date(endDate as string) : undefined;

        const summary = await getAllUsersBillingSummaryCredits(start, end);

        res.status(200).json({
            success: true,
            data: summary,
        });
    } catch (error) {
        logger.error('Error getting all users billing credits:', error);
        next(error);
    }
}


