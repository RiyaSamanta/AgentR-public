import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FolderOpen, CreditCard, User, LogOut, Library, Menu, X } from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import styles from './AppLayout.module.css';

export interface AppLayoutProps {
    children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    // Debug: Log state changes
    React.useEffect(() => {
        console.log('Mobile menu open:', isMobileMenuOpen);
    }, [isMobileMenuOpen]);

    return (
        <div className={styles.layout}>
            {/* Mobile Menu Button */}
            <button
                className={styles.mobileMenuBtn}
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle menu"
            >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className={styles.overlay}
                    onClick={closeMobileMenu}
                />
            )}

            <aside className={`${styles.sidebar} ${isMobileMenuOpen ? styles.sidebarOpen : ''}`}>
                <div className={styles.sidebarHeader}>
                    <Link to="/" className={styles.logo} onClick={closeMobileMenu}>
                        <div className={styles.logoIcon}>
                            <Library size={20} color="var(--color-primary-600)" />
                        </div>
                        <h1>Paper Agent</h1>
                    </Link>
                </div>

                <nav className={styles.nav}>
                    <NavLink
                        to="/projects"
                        className={({ isActive }) => isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}
                        onClick={closeMobileMenu}
                    >
                        <FolderOpen size={20} />
                        <span>Projects</span>
                    </NavLink>
                    <NavLink
                        to="/credits"
                        className={({ isActive }) => isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}
                        onClick={closeMobileMenu}
                    >
                        <CreditCard size={20} />
                        <span>Credits & Usage</span>
                    </NavLink>
                    {/* <NavLink
                        to="/jobs"
                        className={({ isActive }) => isActive ? `${styles.navLink} ${styles.active}` : styles.navLink}
                        onClick={closeMobileMenu}
                    >
                        <Activity size={20} />
                        <span>Background Jobs</span>
                    </NavLink> */}
                </nav>

                <div className={styles.userMenu}>
                    <Link to="/profile" className={styles.userProfile} onClick={closeMobileMenu}>
                        <div className={styles.avatarPlaceholder}>
                            <User size={20} />
                        </div>
                        <div className={styles.userInfo}>
                            <span className={styles.userName}>{user?.firstName || user?.name || 'User'}</span>
                            <span className={styles.userRole}>Researcher</span>
                        </div>
                    </Link>
                    <button className={styles.logoutBtn} onClick={handleLogout}>
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <main className={styles.main}>
                <div className={styles.container}>
                    {children}
                </div>
            </main>
        </div>
    );
};

AppLayout.displayName = 'AppLayout';
