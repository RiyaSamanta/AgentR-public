// controllers/adminUsers.controller.ts
import { Request, Response, NextFunction } from 'express';
import { getActiveUsers } from '../services/adminUsers.service';
import logger from '../config/logger';

/**
 * Get all active users (Admin only)
 * Used by admin UI for user search/select dropdowns
 *
 * @route GET /v1/admin/users
 * @access Admin
 */
export async function handleGetActiveUsers(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const users = await getActiveUsers();
        res.status(200).json({
            success: true,
            data: users,
            meta: { total: users.length },
        });
    } catch (error) {
        logger.error('Error getting active users:', error);
        next(error);
    }
}
