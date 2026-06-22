import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Modal } from '@components/ui/Modal';
import { PaymentService } from '../../services/payments.service';

import { useAuth } from '../../contexts/AuthContext';
import { Check, Shield, Wallet, ArrowLeft, CheckCircle } from 'lucide-react';
import styles from './BuyCreditsPage.module.css';

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || '';

export const BuyCreditsPage: React.FC = () => {
    const { user, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [lastPurchasedAmount, setLastPurchasedAmount] = useState<number>(0);


    useEffect(() => {
        if (!RAZORPAY_KEY) {
            setError("Razorpay Key ID is missing in configuration.");
        }
        // Load script
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
        return () => { document.body.removeChild(script); }
    }, []);

    const handleBuy = async (amount: number) => {
        try {
            setIsLoading(true);
            setError(null);
            const order = await PaymentService.createOrder(amount);

            const options = {
                key: RAZORPAY_KEY,
                amount: order.amount,
                currency: order.currency,
                name: "Literature Review Agent",
                description: "Purchase AI Credits",
                order_id: order.id,
                handler: async function (response: any) {
                    try {
                        await PaymentService.verifyPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });

                        setLastPurchasedAmount(amount);

                        // Refresh user balance
                        if (refreshUser) await refreshUser();



                        setShowSuccessModal(true);
                    } catch (err) {
                        console.error(err);
                        setError("Payment verification failed.");
                    }
                },
                prefill: {
                    name: user?.name,
                    email: user?.email,
                },
                theme: {
                    color: "#2563eb"
                }
            };

            const rzp1 = new (window as any).Razorpay(options);
            rzp1.on('payment.failed', function (response: any) {
                setError(`Payment Failed: ${response.error.description}`);
            });
            rzp1.open();

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to initiate payment");
        } finally {
            setIsLoading(false);
        }
    };

    const plans = [
        { amount: 10, credits: 100, label: 'Starter', popular: false },
        { amount: 20, credits: 200, label: 'Standard', popular: true },
        { amount: 50, credits: 500, label: 'Pro', popular: false },
    ];

    return (
        <div className={styles.page}>
            <div className={styles.titleRow}>
                <button
                    onClick={() => navigate('/credits')}
                    className={styles.backButton}
                    aria-label="Back to Credits"
                >
                    <ArrowLeft size={20} />
                </button>
                <h1>Buy AI Credits</h1>
            </div>

            <p className={styles.subtitle} style={{ marginBottom: '2rem', textAlign: 'left', marginLeft: '3.5rem' }}>
                Choose a package to top up your account
            </p>

            <div className={styles.balanceContainer}>
                <div className={styles.balancePill}>
                    <Wallet size={16} />
                    <span>Current Balance: {(user?.aiCreditsBalance || 0).toFixed(2)} Credits</span>
                </div>
            </div>

            {error && (
                <div style={{ textAlign: 'center', color: 'red', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            <div className={styles.grid}>
                {plans.map((plan) => (
                    <Card key={plan.amount} className={styles.card}>
                        {plan.popular && <div className={styles.popularBadge}>Most Popular</div>}

                        <div className={styles.amount}>
                            <span className={styles.currency}>₹</span>
                            {plan.amount}
                        </div>

                        <div className={styles.credits}>
                            <strong>{plan.credits}</strong> AI Credits
                        </div>

                        <ul className={styles.features}>
                            <li className={styles.featureItem}>
                                <Check size={16} color="green" /> Instant Credit
                            </li>
                            <li className={styles.featureItem}>
                                <Check size={16} color="green" /> Secure Payment
                            </li>
                            <li className={styles.featureItem}>
                                <Check size={16} color="green" /> No Expiry
                            </li>
                        </ul>

                        <Button
                            onClick={() => handleBuy(plan.amount)}
                            disabled={isLoading}
                            isLoading={isLoading}
                            variant={plan.popular ? 'primary' : 'outline'}
                            fullWidth
                        >
                            Select Plan
                        </Button>
                    </Card>
                ))}
            </div>

            <div className={styles.secureText}>
                <Shield size={14} />
                Payments are processed securely via Razorpay
            </div>

            <Modal
                isOpen={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                title="Payment Successful"
            >
                <div style={{ textAlign: 'center', padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                        <CheckCircle size={48} color="green" />
                    </div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Credits Added!</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                        You have successfully purchased {lastPurchasedAmount * 10} Credits.
                    </p>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Button onClick={() => setShowSuccessModal(false)}>
                            Done
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
