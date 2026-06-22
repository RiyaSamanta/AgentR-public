// pages/RegisterPage/RegisterPage.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, User } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import styles from '../LoginPage/LoginPage.module.css';

export const RegisterPage: React.FC = () => {
    const { register } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<any>({});
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string>('');

    const validate = () => {
        const newErrors: any = {};

        if (!name) newErrors.name = 'Name is required';
        if (!email) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Email is invalid';
        if (!password) newErrors.password = 'Password is required';
        else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
        if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsLoading(true);
        setErrors({});
        setSuccessMessage('');

        try {
            const message = await register({ name, email, password });
            setSuccessMessage(message);
            // Clear form
            setName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
        } catch (error) {
            setErrors({ general: error instanceof Error ? error.message : 'Registration failed' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AuthLayout title="Create Account" subtitle="Sign up to get started">
            <form onSubmit={handleSubmit} className={styles.form}>
                {successMessage && <div className={styles.successBanner}>{successMessage}</div>}
                {errors.general && <div className={styles.errorBanner}>{errors.general}</div>}

                <Input label="Name" placeholder="Enter your name" value={name} onChange={setName}
                    error={errors.name} leftIcon={<User size={20} />} required fullWidth />

                <Input label="Email" type="email" placeholder="Enter your email" value={email} onChange={setEmail}
                    error={errors.email} leftIcon={<Mail size={20} />} required fullWidth />

                <Input label="Password" type="password" placeholder="Create a password" value={password} onChange={setPassword}
                    error={errors.password} leftIcon={<Lock size={20} />} required fullWidth />

                <Input label="Confirm Password" type="password" placeholder="Confirm your password" value={confirmPassword} onChange={setConfirmPassword}
                    error={errors.confirmPassword} leftIcon={<Lock size={20} />} required fullWidth />

                <Button type="submit" isLoading={isLoading} fullWidth size="lg">Create Account</Button>
            </form>

            <div className={styles.footer}>
                <p>Already have an account? <Link to="/login">Sign in</Link></p>
            </div>
        </AuthLayout>
    );
};

RegisterPage.displayName = 'RegisterPage';
