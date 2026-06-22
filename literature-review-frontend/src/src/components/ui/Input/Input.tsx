// components/ui/Input/Input.tsx
import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import styles from './Input.module.css';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
    onChange?: (value: string) => void;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
    fullWidth = false,
    className = '',
    onChange,
    disabled,
    required,
    ...props
}) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPasswordType = props.type === 'password';

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange?.(e.target.value);
    };

    const handleTogglePassword = () => {
        setShowPassword(!showPassword);
    };

    const inputClasses = [
        styles.input,
        leftIcon && styles.hasLeftIcon,
        (rightIcon || isPasswordType) && styles.hasRightIcon,
        error && styles.error,
        disabled && styles.disabled,
        className,
    ].filter(Boolean).join(' ');

    const containerClasses = [
        styles.container,
        fullWidth && styles.fullWidth,
    ].filter(Boolean).join(' ');

    return (
        <div className={containerClasses}>
            {label && (
                <label className={styles.label}>
                    {label}
                    {required && <span className={styles.required}>*</span>}
                </label>
            )}

            <div className={styles.inputWrapper}>
                {leftIcon && <span className={styles.leftIcon}>{leftIcon}</span>}

                <input
                    className={inputClasses}
                    onChange={handleChange}
                    disabled={disabled}
                    required={required}
                    {...props}
                    type={isPasswordType && showPassword ? 'text' : props.type}
                />

                {isPasswordType ? (
                    <button
                        type="button"
                        onClick={handleTogglePassword}
                        className={styles.passwordToggle}
                        tabIndex={-1}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                ) : (
                    rightIcon && <span className={styles.rightIcon}>{rightIcon}</span>
                )}
            </div>

            {error && <span className={styles.errorText}>{error}</span>}
            {!error && helperText && <span className={styles.helperText}>{helperText}</span>}
        </div>
    );
};

Input.displayName = 'Input';
