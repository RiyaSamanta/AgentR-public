import { Router } from 'express';
import { PaymentController } from '../controllers/payments/payment.controller';
import { authenticate } from '../middlewares/auth';

const router = Router();

// Protect all payment routes
router.use(authenticate);

// Create Payment Order
router.post('/create-order', PaymentController.createOrder);

// Verify Payment
router.post('/verify', PaymentController.verifyPayment);

export default router;
