import { Request, Response } from 'express';
import { AdminProjectsService } from '../services/admin/adminProjects.service';
import logger from '../config/logger';

/**
 * Admin Projects Controller
 */

export async function getUserProjectsWithStats(req: Request, res: Response): Promise<void> {
    try {
        const { userId } = req.params;

        if (!userId) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_REQUEST',
                    message: 'User ID is required'
                }
            });
            return;
        }

        const projects = await AdminProjectsService.getUserProjectsWithStats(userId);

        res.status(200).json({
            success: true,
            data: {
                userId,
                projects,
                total: projects.length
            }
        });

    } catch (error) {
        logger.error('Admin get user projects error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                message: error instanceof Error ? error.message : 'Failed to fetch user projects'
            }
        });
    }
}
