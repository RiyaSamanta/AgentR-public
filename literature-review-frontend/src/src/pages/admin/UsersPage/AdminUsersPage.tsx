// pages/admin/UsersPage/AdminUsersPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminUsersPage.module.css';

interface UserBillingRecord {
    user: {
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
    };
    totalCalls: number;
    totalTokens: number;
    totalCostUsd: number;
}

interface BillingData {
    users: UserBillingRecord[];
    totalUsers: number;
    grandTotalCostUsd: number;
}

export const AdminUsersPage: React.FC = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState<UserBillingRecord[]>([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const load = async () => {
            setIsLoading(true);
            setError('');
            try {
                const data = await AdminService.getAllUsersBilling();
                const billing = data as BillingData;
                setUsers(billing.users ?? []);
                setTotalUsers(billing.totalUsers ?? billing.users?.length ?? 0);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load users');
            } finally {
                setIsLoading(false);
            }
        };
        load();
    }, []);

    const filteredUsers = users.filter((u) => {
        const q = searchQuery.toLowerCase();
        const fullName = `${u.user.firstName ?? ''} ${u.user.lastName ?? ''}`.trim();
        return (
            u.user.email.toLowerCase().includes(q) ||
            fullName.toLowerCase().includes(q)
        );
    });

    const formatNumber = (n: number): string =>
        n >= 1_000_000
            ? `${(n / 1_000_000).toFixed(2)}M`
            : n >= 1_000
            ? `${(n / 1_000).toFixed(1)}K`
            : String(n ?? 0);

    if (isLoading) {
        return (
            <div className={styles.centered}>
                <Spinner size="lg" />
                <p>Loading users...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.errorBox} role="alert">
                {error}
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Users</h1>
                    <p className={styles.pageSubtitle}>
                        {totalUsers} user{totalUsers !== 1 ? 's' : ''} total
                    </p>
                </div>
            </div>

            <div className={styles.controls}>
                <div className={styles.searchWrapper}>
                    <Search size={16} className={styles.searchIcon} />
                    <input
                        type="search"
                        className={styles.searchInput}
                        placeholder="Search by email or name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {filteredUsers.length === 0 ? (
                <div className={styles.empty}>
                    <p>{searchQuery ? 'No users match your search.' : 'No users found.'}</p>
                </div>
            ) : (
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Email</th>
                                    <th>Name</th>
                                    <th>LLM Calls</th>
                                    <th>Tokens</th>
                                    <th>Total Cost (USD)</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((u) => {
                                    const fullName = `${u.user.firstName ?? ''} ${u.user.lastName ?? ''}`.trim();
                                    return (
                                    <tr
                                        key={u.user.id}
                                        className={styles.clickableRow}
                                        onClick={() => navigate(`/admin/users/${u.user.id}`)}
                                    >
                                        <td className={styles.emailCell}>{u.user.email}</td>
                                        <td>{fullName || '—'}</td>
                                        <td>{formatNumber(u.totalCalls ?? 0)}</td>
                                        <td>{formatNumber(u.totalTokens ?? 0)}</td>
                                        <td className={styles.costCell}>${(u.totalCostUsd ?? 0).toFixed(4)}</td>
                                        <td className={styles.actionCell}>
                                            <ChevronRight size={16} className={styles.chevron} />
                                        </td>
                                    </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

AdminUsersPage.displayName = 'AdminUsersPage';
