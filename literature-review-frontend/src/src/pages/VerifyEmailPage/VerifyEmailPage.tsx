// pages/VerifyEmailPage/VerifyEmailPage.tsx
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '@components/ui/Button';
import { AuthService } from '../../services/auth.service';
import styles from './VerifyEmailPage.module.css';

export const VerifyEmailPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [message, setMessage] = useState('');

    useEffect(() => {
        const verifyEmail = async () => {
            const token = searchParams.get('token');

            if (!token) {
                setStatus('error');
                setMessage('Verification token is missing. Please check your email link.');
                return;
            }

            try {
                await AuthService.verifyEmail(token);
                setStatus('success');
                setMessage('Your email has been verified successfully! You can now log in to your account.');
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Email verification failed';

                // Check if token was already used - this means verification was successful previously
                if (errorMessage.includes('already been used')) {
                    setStatus('success');
                    setMessage('Your email is already verified! You can log in to your account.');
                } else {
                    setStatus('error');
                    setMessage(errorMessage);
                }
            }
        };

        verifyEmail();
    }, [searchParams]);

    return (
        <AuthLayout title="Email Verification" subtitle="">
            <div className={styles.container}>
                {status === 'loading' && (
                    <div className={styles.statusBox}>
                        <Loader className={styles.iconLoading} size={64} />
                        <h2 className={styles.title}>Verifying your email...</h2>
                        <p className={styles.message}>Please wait while we verify your email address.</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className={styles.statusBox}>
                        <CheckCircle className={styles.iconSuccess} size={64} />
                        <h2 className={styles.title}>Email Verified!</h2>
                        <p className={styles.message}>{message}</p>
                        <div className={styles.actions}>
                            <Button onClick={() => navigate('/login')} size="lg" fullWidth>
                                Go to Login
                            </Button>
                        </div>
                    </div>
                )}

                {status === 'error' && (
                    <div className={styles.statusBox}>
                        <XCircle className={styles.iconError} size={64} />
                        <h2 className={styles.title}>Verification Failed</h2>
                        <p className={styles.message}>{message}</p>
                        <div className={styles.actions}>
                            <Button onClick={() => navigate('/register')} size="lg" fullWidth>
                                Back to Register
                            </Button>
                            <Link to="/login" className={styles.link}>
                                Already verified? Log in
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </AuthLayout>
    );
};

VerifyEmailPage.displayName = 'VerifyEmailPage';
