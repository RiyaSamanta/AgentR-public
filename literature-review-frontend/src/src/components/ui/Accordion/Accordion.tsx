import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import styles from './Accordion.module.css';

interface AccordionProps {
    title: React.ReactNode;
    children: React.ReactNode;
    defaultOpen?: boolean;
    className?: string;
    isOpen?: boolean;
    onToggle?: (isOpen: boolean) => void;
}

export const Accordion: React.FC<AccordionProps> = ({
    title,
    children,
    defaultOpen = false,
    className = '',
    isOpen: controlledIsOpen,
    onToggle
}) => {
    const [internalIsOpen, setInternalIsOpen] = useState(defaultOpen);
    const isControlled = controlledIsOpen !== undefined;
    const isOpen = isControlled ? controlledIsOpen : internalIsOpen;

    const handleToggle = () => {
        const newState = !isOpen;
        if (!isControlled) {
            setInternalIsOpen(newState);
        }
        onToggle?.(newState);
    };

    return (
        <div className={`${styles.accordion} ${className}`}>
            <div
                className={`${styles.header} ${isOpen ? styles.active : ''}`}
                onClick={handleToggle}
            >
                <div className={styles.titleWrapper}>
                    {title}
                </div>
                <ChevronDown
                    size={20}
                    className={`${styles.icon} ${isOpen ? styles.rotated : ''}`}
                />
            </div>
            <div className={`${styles.content} ${isOpen ? styles.expanded : ''}`}>
                <div className={styles.innerContent}>
                    {children}
                </div>
            </div>
        </div>
    );
};
