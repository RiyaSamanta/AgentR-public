import Razorpay from 'razorpay';
import crypto from 'crypto';
import prisma from '../../config/database';
import { AppError } from '../../middlewares/errorHandler';
import { ErrorCode } from '../../types/api';

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export class PaymentService {

    /**
     * Create a Razorpay Order
     * @param userId User initiating the payment
     * @param amount Amount in INR (e.g., 50)
     */
    static async createOrder(userId: string, amount: number) {
        if (!amount || amount <= 0) {
            throw new AppError(ErrorCode.VALIDATION_ERROR, 'Invalid amount', 400);
        }

        const options = {
            amount: amount * 100, // Amount in paise
            currency: 'INR',
            receipt: `rcpt_${userId.substring(0, 8)}_${Date.now()}`,
            notes: {
                userId: userId
            }
        };

        try {
            const order = await razorpay.orders.create(options);

            // Create MoneyTransaction record in PENDING state
            // Credits calculation: 1 INR = 10 Credits (Assumption based on Frontend BuyCreditsPage)
            const creditsPerInr = 10;
            const creditsAmount = amount * creditsPerInr;

            await prisma.moneyTransaction.create({
                data: {
                    userId,
                    amount: amount,
                    currency: 'INR',
                    creditsAmount: creditsAmount,
                    provider: 'RAZORPAY',
                    providerTransactionId: order.id,
                    status: 'PENDING'
                }
            });

            return order;
        } catch (error) {
            console.error('Razorpay Error:', error);
            // If it's already an AppError, rethrow
            if (error instanceof AppError) throw error;
            throw new AppError(ErrorCode.INTERNAL_ERROR, 'Failed to create payment order', 500);
        }
    }

    /**
     * Verify Payment Signature and Fulfill Order
     */
    static async verifyPayment(
        userId: string,
        razorpayOrderId: string,
        razorpayPaymentId: string,
        razorpaySignature: string
    ) {
        const secret = process.env.RAZORPAY_KEY_SECRET || '';
        if (!secret) throw new AppError(ErrorCode.INTERNAL_ERROR, 'Razorpay secret not configured', 500);

        // HMAC SHA256 signature verification
        const generatedSignature = crypto
            .createHmac('sha256', secret)
            .update(razorpayOrderId + '|' + razorpayPaymentId)
            .digest('hex');

        if (generatedSignature !== razorpaySignature) {
            throw new AppError(ErrorCode.VALIDATION_ERROR, 'Invalid payment signature', 400);
        }

        // Payment verified, update DB
        return await prisma.$transaction(async (tx) => {
            // 1. Get Pending Transaction
            const transaction = await tx.moneyTransaction.findUnique({
                where: { providerTransactionId: razorpayOrderId }
            });

            if (!transaction) {
                throw new AppError(ErrorCode.NOT_FOUND, 'Transaction not found', 404);
            }

            if (transaction.status === 'COMPLETED') {
                return { success: true, message: 'Already processed' };
            }

            // 2. Update MoneyTransaction status
            await tx.moneyTransaction.update({
                where: { id: transaction.id },
                data: {
                    status: 'COMPLETED',
                    providerPaymentId: razorpayPaymentId,
                }
            });

            // 3. User balance update logic with audit trail
            const user = await tx.user.findUniqueOrThrow({ where: { id: userId } });
            const balanceBefore = user.aiCreditsBalance;
            const creditsToAdd = Number(transaction.creditsAmount);
            const balanceAfter = balanceBefore + creditsToAdd;

            // 4. Update User Balance
            const updatedUser = await tx.user.update({
                where: { id: userId },
                data: {
                    aiCreditsBalance: balanceAfter
                }
            });

            // 5. Insert into UserCreditsTransaction (Audit Log)
            await tx.userCreditsTransaction.create({
                data: {
                    userId: transaction.userId,
                    transactionType: 'PURCHASE',
                    amount: creditsToAdd,
                    balanceBefore: balanceBefore,
                    balanceAfter: balanceAfter,
                    description: `Credit Top-up (INR ${Number(transaction.amount).toFixed(2)})`,
                }
            });

            return { success: true, newBalance: updatedUser.aiCreditsBalance };
        });
    }
}
