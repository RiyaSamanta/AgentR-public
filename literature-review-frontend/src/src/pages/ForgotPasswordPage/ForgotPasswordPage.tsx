// pages/ForgotPasswordPage/ForgotPasswordPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { AuthService } from '../../services/auth.service';
import styles from '../LoginPage/LoginPage.module.css';

export const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) {
            setError('Email is required');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            await AuthService.forgotPassword(email);
            setSuccess(true);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to send reset email');
        } finally {
            setIsLoading(false);
        }
    };

    if (success) {
        return (
            <AuthLayout title="Check Your Email" subtitle={`We've sent a password reset link to ${email}`}>
                <div className={styles.footer}>
                    <Link to="/login">Back to login</Link>
                </div>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Forgot Password?" subtitle="Enter your email to receive a reset link">
            <form onSubmit={handleSubmit} className={styles.form}>
                {error && <div className={styles.errorBanner}>{error}</div>}

                <Input label="Email" type="email" placeholder="Enter your email" value={email} onChange={setEmail}
                    leftIcon={<Mail size={20} />} required fullWidth />

                <Button type="submit" isLoading={isLoading} fullWidth size="lg">Send Reset Link</Button>
            </form>

            <div className={styles.footer}>
                <Link to="/login">Back to login</Link>
            </div>
        </AuthLayout>
    );
};

ForgotPasswordPage.displayName = 'ForgotPasswordPage';
