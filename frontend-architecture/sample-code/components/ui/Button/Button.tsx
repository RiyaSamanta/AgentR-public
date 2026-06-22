// components/ui/Button/Button.tsx
import React from 'react';
import { Loader2 } from 'lucide-react';
import styles from './Button.module.css';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    isDisabled?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
    children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    isDisabled = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    type = 'button',
    className = '',
    children,
    ...props
}) => {
    const classNames = [
        styles.button,
        styles[variant],
        styles[size],
        fullWidth && styles.fullWidth,
        (isLoading || isDisabled) && styles.disabled,
        className,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <button
            type={type}
            className={classNames}
            disabled={isLoading || isDisabled}
            {...props}
        >
            {isLoading && (
                <Loader2 className={styles.spinner} size={size === 'sm' ? 16 : size === 'lg' ? 24 : 20} />
            )}
            {!isLoading && leftIcon && <span className={styles.leftIcon}>{leftIcon}</span>}
            <span className={styles.label}>{children}</span>
            {!isLoading && rightIcon && <span className={styles.rightIcon}>{rightIcon}</span>}
        </button>
    );
};

Button.displayName = 'Button';
