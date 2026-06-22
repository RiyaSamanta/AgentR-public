// components/ui/Card/Card.tsx
import React from 'react';
import styles from './Card.module.css';

export interface CardProps {
    variant?: 'default' | 'bordered' | 'elevated';
    isHoverable?: boolean;
    onClick?: () => void;
    header?: React.ReactNode;
    footer?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}

export const Card: React.FC<CardProps> = ({
    variant = 'default',
    isHoverable = false,
    onClick,
    header,
    footer,
    children,
    className = '',
}) => {
    const cardClasses = [
        styles.card,
        styles[variant],
        isHoverable && styles.hoverable,
        onClick && styles.clickable,
        className,
    ].filter(Boolean).join(' ');

    return (
        <div className={cardClasses} onClick={onClick}>
            {header && <div className={styles.header}>{header}</div>}
            <div className={styles.body}>{children}</div>
            {footer && <div className={styles.footer}>{footer}</div>}
        </div>
    );
};

Card.displayName = 'Card';
