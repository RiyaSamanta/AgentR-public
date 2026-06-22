// components/layout/Header/Header.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Header.module.css';

export const Header: React.FC = () => {
    return (
        <header className={styles.header}>
            <div className={styles.logo}>
                <span className={styles.logoIcon}>📚</span>
                <span className={styles.logoText}>Paper Agent</span>
            </div>
            <nav className={styles.nav}>
                <Link to="/" className={styles.navLink}>Home</Link>
                <a href="#" className={styles.navLink}>Features</a>
                <a href="#" className={styles.navLink}>Pricing</a>
                <a href="#" className={styles.navLink}>Contact</a>
            </nav>
            <div className={styles.actions}>
                <Link to="/register" className={styles.ctaButton}>Get Started</Link>
            </div>
        </header>
    );
};
