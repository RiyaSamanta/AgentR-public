import api from './api';

export interface PaymentOrder {
    id: string;
    entity: string;
    amount: number;
    amount_paid: number;
    amount_due: number;
    currency: string;
    receipt: string;
    status: string;
    attempts: number;
    notes: any;
    created_at: number;
}

export interface PaymentVerification {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

export class PaymentService {

    /**
     * Create a Razorpay Order
     * @param amount Amount in INR
     */
    static async createOrder(amount: number): Promise<PaymentOrder> {
        const response = await api.post('/payments/create-order', { amount });
        return response.data.data;
    }

    /**
     * Verify payment on success
     */
    static async verifyPayment(details: PaymentVerification) {
        const response = await api.post('/payments/verify', details);
        return response.data;
    }
}
