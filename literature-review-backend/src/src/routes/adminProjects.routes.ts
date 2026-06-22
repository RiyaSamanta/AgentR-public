import { Router } from 'express';
import * as adminProjectsController from '../controllers/adminProjects.controller';
import { authenticate } from '../middlewares/auth';
import { requireAdmin } from '../middlewares/adminAuth';

const router = Router();

/**
 * @route GET /v1/admin/user-projects/:userId
 * @desc Get all projects for a specific user with detailed stats
 * @access Admin
 */
router.get('/user-projects/:userId', authenticate, requireAdmin, adminProjectsController.getUserProjectsWithStats);

export default router;
