// pages/admin/AdminLoginPage/AdminLoginPage.tsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { AuthService } from '../../../services/auth.service';
import { Button } from '@components/ui/Button';
import styles from './AdminLoginPage.module.css';

export const AdminLoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login, logout, refreshUser, user } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await login({ email, password }, remember);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
            setIsLoading(false);
            return;
        }

        // After login(), user state is updated in AuthContext but React hasn't re-rendered yet.
        // Call getProfile directly to verify isAdmin on the fresh token before navigating.
        try {
            const freshUser = await AuthService.getProfile();

            if (!freshUser.isAdmin) {
                await logout();
                setError('Access denied: Admin privileges required');
                setIsLoading(false);
                return;
            }

            // Sync AuthContext user with the profile that includes isAdmin: true
            await refreshUser();
            navigate('/admin/dashboard', { replace: true });
        } catch (profileErr) {
            console.error('[AdminLogin] Profile fetch error:', profileErr);
            await logout();
            setError('Failed to verify admin privileges');
            setIsLoading(false);
        }
    };

    // If already admin, redirect
    React.useEffect(() => {
        if (user?.isAdmin) {
            navigate('/admin/dashboard', { replace: true });
        }
    }, [user, navigate]);

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.cardHeader}>
                    <div className={styles.iconWrapper}>
                        <ShieldCheck size={32} />
                    </div>
                    <h1 className={styles.title}>Admin Login</h1>
                    <p className={styles.subtitle}>Sign in to the administration panel</p>
                </div>

                {error && (
                    <div className={styles.errorBox} role="alert">
                        {error}
                    </div>
                )}

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                    <div className={styles.field}>
                        <label htmlFor="email" className={styles.label}>
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            className={styles.input}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@example.com"
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="password" className={styles.label}>
                            Password
                        </label>
                        <div className={styles.passwordWrapper}>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                className={styles.input}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                className={styles.eyeBtn}
                                onClick={() => setShowPassword(v => !v)}
                                tabIndex={-1}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <label className={styles.checkboxRow}>
                        <div className={styles.checkboxWrapper}>
                            <input
                                type="checkbox"
                                className={styles.checkbox}
                                id="remember"
                                checked={remember}
                                onChange={(e) => setRemember(e.target.checked)}
                            />
                            <span className={styles.customCheckbox} aria-hidden="true" />
                        </div>
                        <span className={styles.checkboxLabel}>Keep me signed in</span>
                    </label>

                    <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        isLoading={isLoading}
                        isDisabled={isLoading}
                    >
                        Sign In
                    </Button>
                </form>

                <div className={styles.footer}>
                    <Link to="/login" className={styles.returnLink}>
                        Not an admin? Return to app
                    </Link>
                </div>
            </div>
        </div>
    );
};

AdminLoginPage.displayName = 'AdminLoginPage';
