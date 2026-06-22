import { Request, Response, NextFunction } from 'express';
import { PaymentService } from '../../services/payments/payment.service';
import { AppError } from '../../middlewares/errorHandler';
// Using standard Request, assuming auth middleware augments it or we check req.user
import { authenticate } from '../../middlewares/auth';
import { ErrorCode } from '../../types/api';

export class PaymentController {

    /**
     * Create a new payment order
     */
    static async createOrder(req: Request, res: Response, next: NextFunction) {
        try {
            // Verify user exists (auth middleware should have ensured this)
            if (!req.user || !req.user.id) {
                throw new AppError(ErrorCode.VALIDATION_ERROR, 'User not authenticated', 401);
            }
            const userId = req.user.id;
            const { amount } = req.body; // Amount in INR

            if (!amount) {
                throw new AppError(ErrorCode.VALIDATION_ERROR, 'Amount is required', 400);
            }

            const order = await PaymentService.createOrder(userId, Number(amount));

            res.status(201).json({
                status: 'success',
                message: 'Payment order created',
                data: order
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Verify payment on success
     */
    static async verifyPayment(req: Request, res: Response, next: NextFunction) {
        try {
            if (!req.user || !req.user.id) {
                throw new AppError(ErrorCode.VALIDATION_ERROR, 'User not authenticated', 401);
            }
            const userId = req.user.id;
            const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

            if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
                throw new AppError(ErrorCode.VALIDATION_ERROR, 'Missing payment verification details', 400);
            }

            const result = await PaymentService.verifyPayment(
                userId,
                razorpay_order_id,
                razorpay_payment_id,
                razorpay_signature
            );

            res.status(200).json({
                status: 'success',
                message: 'Payment verified and credits added',
                data: result
            });
        } catch (error) {
            next(error);
        }
    }
}
