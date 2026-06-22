// routes/adminUsers.routes.ts
import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { requireAdmin } from '../middlewares/adminAuth';
import { handleGetActiveUsers } from '../controllers/adminUsers.controller';

const router = Router();

/**
 * @route   GET /v1/admin/users
 * @desc    Get all active users with credit balance (for admin search/select)
 * @access  Admin
 */
router.get('/', authenticate, requireAdmin, handleGetActiveUsers);

export default router;
