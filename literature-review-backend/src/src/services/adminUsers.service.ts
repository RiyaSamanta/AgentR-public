// services/adminUsers.service.ts
import prisma from '../config/database';

export async function getActiveUsers() {
    return prisma.user.findMany({
        where: { isActive: true },
        select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isVerified: true,
            aiCreditsBalance: true,
            createdAt: true,
        },
        orderBy: { email: 'asc' },
    });
}
