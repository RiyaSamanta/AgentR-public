import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { requireAdmin } from '../middlewares/adminAuth';
import {
    handleGetSystemConfig,
    handleUpdateCreditsMultiplier,
    handleGetMultiplierHistory,
    handleUpdateDefaultCredits,
    handleGetDefaultCreditsHistory,
} from '../controllers/systemConfig.controller';

const router = Router();

/**
 * @route   GET /v1/admin/system-config
 * @desc    Get current system configuration (multiplier + default credits)
 * @access  Admin
 */
router.get(
    '/',
    authenticate,
    requireAdmin,
    handleGetSystemConfig
);

/**
 * @route   POST /v1/admin/system-config/credits-multiplier
 * @desc    Update USD to AI Credits multiplier (creates new history entry)
 * @access  Admin
 */
router.post(
    '/credits-multiplier',
    authenticate,
    requireAdmin,
    handleUpdateCreditsMultiplier
);

/**
 * @route   GET /v1/admin/system-config/credits-multiplier/history
 * @desc    Get multiplier change history
 * @access  Admin
 */
router.get(
    '/credits-multiplier/history',
    authenticate,
    requireAdmin,
    handleGetMultiplierHistory
);

/**
 * @route   POST /v1/admin/system-config/default-credits
 * @desc    Update default credits for new users (creates new history entry)
 * @access  Admin
 */
router.post(
    '/default-credits',
    authenticate,
    requireAdmin,
    handleUpdateDefaultCredits
);

/**
 * @route   GET /v1/admin/system-config/default-credits/history
 * @desc    Get default credits change history
 * @access  Admin
 */
router.get(
    '/default-credits/history',
    authenticate,
    requireAdmin,
    handleGetDefaultCreditsHistory
);

export default router;
