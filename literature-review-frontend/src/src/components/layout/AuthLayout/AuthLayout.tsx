import React from 'react';
import { Link } from 'react-router-dom';
import { Library } from 'lucide-react';
import { Card } from '../../ui/Card';
import styles from './AuthLayout.module.css';

interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <div className={styles.brandWrapper}>
                    <Link to="/" className={styles.logo}>
                        <div className={styles.logoIcon}>
                            <Library size={24} color="var(--color-primary-600)" />
                        </div>
                        <h1 className={styles.brandName}>Paper Agent</h1>
                    </Link>
                </div>

                <Card className={styles.card}>
                    <div className={styles.header}>
                        <h2 className={styles.title}>{title}</h2>
                        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                    </div>
                    {children}
                </Card>
            </div>
        </div>
    );
};
