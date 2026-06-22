// components/layout/AdminLayout/AdminLayout.tsx
import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    DollarSign,
    Settings,
    BarChart3,
    ShieldCheck,
    LogOut,
    PlusCircle,
    MinusCircle,
    CreditCard,
    ChevronDown,
    ReceiptText,
    CalendarDays,
    User,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import styles from './AdminLayout.module.css';

export const AdminLayout: React.FC = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const isCreditsActive = location.pathname.startsWith('/admin/credits');
    const [creditsOpen, setCreditsOpen] = useState(false);

    const isBillingActive = location.pathname.startsWith('/admin/billing');
    const [billingOpen, setBillingOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/admin/login');
    };

    const topNavItems = [
        { to: '/admin/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { to: '/admin/pricing', icon: <DollarSign size={20} />, label: 'Model Config' },
        { to: '/admin/config', icon: <Settings size={20} />, label: 'System Config' },
    ];

    const creditsSubItems = [
        { to: '/admin/credits/recharge', icon: <PlusCircle size={16} />, label: 'Recharge' },
        { to: '/admin/credits/deduct', icon: <MinusCircle size={16} />, label: 'Deduct' },
        { to: '/admin/credits/user-transactions', icon: <ReceiptText size={16} />, label: 'Transactions' },
    ];

    const billingSubItems = [
        { to: '/admin/billing/all-monthly', icon: <CalendarDays size={16} />, label: 'All Users Monthly' },
        { to: '/admin/billing/user-monthly', icon: <User size={16} />, label: 'User Monthly' },
    ];

    return (
        <div className={styles.layout}>
            <aside className={styles.sidebar}>
                <div className={styles.sidebarHeader}>
                    <div className={styles.adminLogo}>
                        <div className={styles.logoIcon}>
                            <ShieldCheck size={20} />
                        </div>
                        <h1 className={styles.logoTitle}>Admin Panel</h1>
                    </div>
                </div>

                <nav className={styles.nav}>
                    {topNavItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({ isActive }) =>
                                isActive ? `${styles.navLink} ${styles.active}` : styles.navLink
                            }
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    ))}

                    {/* Credits accordion group */}
                    <div className={styles.navGroup}>
                        <button
                            className={`${styles.navGroupHeader} ${isCreditsActive ? styles.navGroupHeaderActive : ''}`}
                            onClick={() => setCreditsOpen((o) => !o)}
                            aria-expanded={creditsOpen}
                        >
                            <CreditCard size={20} />
                            <span className={styles.navGroupLabel}>Credits</span>
                            <ChevronDown
                                size={14}
                                className={`${styles.chevron} ${creditsOpen ? styles.chevronOpen : ''}`}
                            />
                        </button>
                        {creditsOpen && (
                            <div className={styles.navSubItems}>
                                {creditsSubItems.map((item) => (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        className={({ isActive }) =>
                                            isActive ? `${styles.navSubLink} ${styles.active}` : styles.navSubLink
                                        }
                                    >
                                        {item.icon}
                                        <span>{item.label}</span>
                                    </NavLink>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* LLM Billing accordion group */}
                    <div className={styles.navGroup}>
                        <button
                            className={`${styles.navGroupHeader} ${isBillingActive ? styles.navGroupHeaderActive : ''}`}
                            onClick={() => setBillingOpen((o) => !o)}
                            aria-expanded={billingOpen}
                        >
                            <BarChart3 size={20} />
                            <span className={styles.navGroupLabel}>LLM Billing</span>
                            <ChevronDown
                                size={14}
                                className={`${styles.chevron} ${billingOpen ? styles.chevronOpen : ''}`}
                            />
                        </button>
                        {billingOpen && (
                            <div className={styles.navSubItems}>
                                {billingSubItems.map((item) => (
                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        className={({ isActive }) =>
                                            isActive ? `${styles.navSubLink} ${styles.active}` : styles.navSubLink
                                        }
                                    >
                                        {item.icon}
                                        <span>{item.label}</span>
                                    </NavLink>
                                ))}
                            </div>
                        )}
                    </div>
                </nav>

                <div className={styles.sidebarFooter}>
                    <button className={styles.logoutBtn} onClick={handleLogout}>
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <main className={styles.main}>
                <div className={styles.container}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

AdminLayout.displayName = 'AdminLayout';
