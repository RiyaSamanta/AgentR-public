import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { requireAdmin } from '../middlewares/adminAuth';
import {
    handleGetMyUsage,
    handleGetMyUsageCredits,
    handleGetProjectUsage,
    handleGetProjectUsageCredits,
    handleGetAllUsersBilling,
    handleGetMonthlyUsageAllUsers,
    handleGetMonthlyUsageByUser,
    handleGetAggregatedUsageByUsers,
    handleGetAdminDashboardStats,
} from '../controllers/llmUsage.controller';
import { handleGetMyTransactions } from '../controllers/credits.controller';

const router = Router();

/**
 * @route   GET /v1/llm-usage/my-usage
 * @desc    Get current user's LLM usage and costs in USD
 * @access  Protected
 * @query   startDate (optional) - ISO date string
 * @query   endDate (optional) - ISO date string
 */
router.get(
    '/my-usage',
    authenticate,
    handleGetMyUsage
);

/**
 * @route   GET /v1/llm-usage/my-usage-credits
 * @desc    Get current user's LLM usage and costs in AI CREDITS
 * @access  Protected
 * @query   startDate (optional) - ISO date string
 * @query   endDate (optional) - ISO date string
 */
router.get(
    '/my-usage-credits',
    authenticate,
    handleGetMyUsageCredits
);

/**
 * @route   GET /v1/llm-usage/wallet-transaction-history
 * @desc    Get current user's wallet transaction history
 * @access  Protected
 * @query   limit (optional) - Max records (default: 50)
 * @query   startDate (optional) - ISO date string
 * @query   endDate (optional) - ISO date string
 */
router.get(
    '/wallet-transaction-history',
    authenticate,
    handleGetMyTransactions
);

/**
 * @route   GET /v1/llm-usage/project/:projectId
 * @desc    Get project's LLM usage and costs in USD
 * @access  Protected
 * @query   startDate (optional) - ISO date string
 * @query   endDate (optional) - ISO date string
 */
router.get(
    '/project/:projectId',
    authenticate,
    handleGetProjectUsage
);

/**
 * @route   GET /v1/llm-usage/project-credits/:projectId
 * @desc    Get project's LLM usage and costs in AI CREDITS
 * @access  Protected
 * @query   startDate (optional) - ISO date string
 * @query   endDate (optional) - ISO date string
 */
router.get(
    '/project-credits/:projectId',
    authenticate,
    handleGetProjectUsageCredits
);

/**
 * @route   GET /v1/llm-usage/admin/all-users
 * @desc    Get billing summary for all users in USD (admin only)
 * @access  Admin
 * @query   startDate (optional) - ISO date string
 * @query   endDate (optional) - ISO date string
 */
router.get(
    '/admin/all-users',
    authenticate,
    requireAdmin,
    handleGetAllUsersBilling
);

/**
 * @route   GET /v1/llm-usage/admin/dashboard
 * @desc    Get admin dashboard stats (active users, 3-month trend, top 5, stage breakdown)
 * @access  Admin
 */
router.get(
    '/admin/dashboard',
    authenticate,
    requireAdmin,
    handleGetAdminDashboardStats
);

/**
 * @route   GET /v1/llm-usage/admin/users-aggregate
 * @desc    Get LLM usage aggregated per user for a month range (admin only)
 * @access  Admin
 * @query   fromMonth, fromYear, toMonth, toYear (integers, defaults to current month)
 */
router.get(
    '/admin/users-aggregate',
    authenticate,
    requireAdmin,
    handleGetAggregatedUsageByUsers
);

/**
 * @route   GET /v1/llm-usage/admin/monthly
 * @desc    Get monthly LLM usage aggregated per user (all users, admin only)
 * @access  Admin
 */
router.get(
    '/admin/monthly',
    authenticate,
    requireAdmin,
    handleGetMonthlyUsageAllUsers
);

/**
 * @route   GET /v1/llm-usage/admin/monthly/:userId
 * @desc    Get monthly LLM usage for a specific user (admin only)
 * @access  Admin
 */
router.get(
    '/admin/monthly/:userId',
    authenticate,
    requireAdmin,
    handleGetMonthlyUsageByUser
);

export default router;
