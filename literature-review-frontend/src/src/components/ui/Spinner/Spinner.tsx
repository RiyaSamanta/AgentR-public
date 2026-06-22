// components/ui/Spinner/Spinner.tsx
import React from 'react';
import { Loader2 } from 'lucide-react';
import styles from './Spinner.module.css';

export interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
    const sizeMap = {
        sm: 20,
        md: 32,
        lg: 48,
    };

    return (
        <div className={`${styles.spinner} ${className}`}>
            <Loader2 size={sizeMap[size]} className={styles.icon} />
        </div>
    );
};

Spinner.displayName = 'Spinner';
