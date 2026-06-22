import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { AuthService } from '../../services/auth.service';
import { User, Lock } from 'lucide-react';
import styles from './ProfilePage.module.css';

export const ProfilePage: React.FC = () => {
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleChange = (name: string, value: string) => {
        setPasswords(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (passwords.newPassword !== passwords.confirmPassword) {
            setError("New passwords do not match");
            return;
        }

        if (passwords.newPassword.length < 6) {
            setError("Password must be at least 6 characters long");
            return;
        }

        try {
            setIsLoading(true);
            await AuthService.changePassword({
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword
            });
            setSuccess("Password changed successfully");
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err: any) {
            setError(err.message || "Failed to change password");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>Profile Settings</h1>
                <p className={styles.subtitle}>Manage your account settings and preferences</p>
            </div>

            <Card className={styles.section}>
                <h2 className={styles.sectionTitle}>
                    <User size={20} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'bottom' }} />
                    Personal Information
                </h2>
                <div className={styles.profileInfo}>
                    <div className={styles.infoGroup}>
                        <label>Full Name</label>
                        <div>{user?.name || user?.firstName ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name : 'N/A'}</div>
                    </div>
                    <div className={styles.infoGroup}>
                        <label>Email Address</label>
                        <div>{user?.email}</div>
                    </div>
                </div>
            </Card>

            <Card className={styles.section}>
                <h2 className={styles.sectionTitle}>
                    <Lock size={20} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'bottom' }} />
                    Change Password
                </h2>

                {success && <div className={styles.successMessage}>{success}</div>}
                {error && <div className={styles.errorMessage}>{error}</div>}

                <form onSubmit={handleSubmit} className={styles.form}>
                    <Input
                        label="Current Password"
                        name="currentPassword"
                        type="password"
                        value={passwords.currentPassword}
                        onChange={(val) => handleChange('currentPassword', val)}
                        required
                        placeholder="Enter current password"
                    />
                    <Input
                        label="New Password"
                        name="newPassword"
                        type="password"
                        value={passwords.newPassword}
                        onChange={(val) => handleChange('newPassword', val)}
                        required
                        placeholder="Enter new password"
                    />
                    <Input
                        label="Confirm New Password"
                        name="confirmPassword"
                        type="password"
                        value={passwords.confirmPassword}
                        onChange={(val) => handleChange('confirmPassword', val)}
                        required
                        placeholder="Confirm new password"
                    />
                    <div style={{ marginTop: '1rem' }}>
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={isLoading}
                            disabled={isLoading}
                        >
                            Update Password
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};
