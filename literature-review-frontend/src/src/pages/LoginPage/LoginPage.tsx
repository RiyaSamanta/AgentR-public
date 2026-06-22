// pages/LoginPage/LoginPage.tsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import styles from './LoginPage.module.css';

export const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(true);
    const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
    const [isLoading, setIsLoading] = useState(false);

    const validate = () => {
        const newErrors: typeof errors = {};

        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        setIsLoading(true);
        setErrors({});

        try {
            await login({ email, password }, rememberMe);
            navigate('/');
        } catch (error) {
            setErrors({ general: error instanceof Error ? error.message : 'Login failed' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout title="Welcome Back" subtitle="Sign in to your account">
            <form onSubmit={handleSubmit} className={styles.form}>
                {errors.general && (
                    <div className={styles.errorBanner}>{errors.general}</div>
                )}

                <Input
                    label="Email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={setEmail}
                    error={errors.email}
                    leftIcon={<Mail size={20} />}
                    required
                    fullWidth
                    autoComplete="username"
                />

                <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={setPassword}
                    error={errors.password}
                    leftIcon={<Lock size={20} />}
                    required
                    fullWidth
                    autoComplete="current-password"
                />

                <div className={styles.formActions}>
                    <label className={styles.rememberMe}>
                        <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                        />
                        <span>Remember me</span>
                    </label>
                    <div className={styles.forgotPassword}>
                        <Link to="/forgot-password">Forgot password?</Link>
                    </div>
                </div>

                <Button
                    type="submit"
                    isLoading={isLoading}
                    fullWidth
                    size="lg"
                >
                    Sign In
                </Button>
            </form>

            <div className={styles.footer}>
                <p>
                    Don't have an account?{' '}
                    <Link to="/register">Sign up</Link>
                </p>
            </div>
        </AuthLayout>
    );
};

LoginPage.displayName = 'LoginPage';
