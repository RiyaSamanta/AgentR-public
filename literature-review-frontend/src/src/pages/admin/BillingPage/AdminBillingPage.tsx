// pages/admin/BillingPage/AdminBillingPage.tsx
import React, { useEffect, useState } from 'react';
import { Filter, Users, DollarSign } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminBillingPage.module.css';

interface UserBillingRecord {
    userId: string;
    email: string;
    name: string;
    totalCalls: number;
    totalTokens: number;
    totalCostUsd: number;
}

interface BillingData {
    users: UserBillingRecord[];
    grandTotalCostUsd: number;
}

export const AdminBillingPage: React.FC = () => {
    const [billingData, setBillingData] = useState<BillingData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const fetchBilling = async (start?: string, end?: string) => {
        setIsLoading(true);
        setError('');
        try {
            const params: { startDate?: string; endDate?: string } = {};
            if (start) params.startDate = start;
            if (end) params.endDate = end;
            const data = await AdminService.getAllUsersBilling(
                Object.keys(params).length > 0 ? params : undefined,
            );
            setBillingData(data as BillingData);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load billing data');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBilling();
    }, []);

    const handleApply = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        fetchBilling(startDate || undefined, endDate || undefined);
    };

    const handleClear = () => {
        setStartDate('');
        setEndDate('');
        fetchBilling();
    };

    const sortedUsers = billingData
        ? [...(billingData.users ?? [])].sort((a, b) => (b.totalCostUsd ?? 0) - (a.totalCostUsd ?? 0))
        : [];

    const formatNumber = (n: number): string =>
        n >= 1_000_000
            ? `${(n / 1_000_000).toFixed(2)}M`
            : n >= 1_000
            ? `${(n / 1_000).toFixed(1)}K`
            : String(n ?? 0);

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>LLM Billing</h1>
                    <p className={styles.pageSubtitle}>All users LLM usage and cost breakdown</p>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filtersCard}>
                <form className={styles.filtersForm} onSubmit={handleApply}>
                    <div className={styles.filtersRow}>
                        <div className={styles.filterField}>
                            <label className={styles.filterLabel}>Start Date</label>
                            <input
                                type="date"
                                className={styles.filterInput}
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>
                        <div className={styles.filterField}>
                            <label className={styles.filterLabel}>End Date</label>
                            <input
                                type="date"
                                className={styles.filterInput}
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>
                        <div className={styles.filterActions}>
                            <Button
                                type="submit"
                                variant="primary"
                                leftIcon={<Filter size={16} />}
                                isLoading={isLoading}
                                isDisabled={isLoading}
                            >
                                Apply
                            </Button>
                            {(startDate || endDate) && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleClear}
                                    isDisabled={isLoading}
                                >
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>
                </form>
            </div>

            {error && (
                <div className={styles.errorBox} role="alert">{error}</div>
            )}

            {isLoading ? (
                <div className={styles.centered}>
                    <Spinner size="lg" />
                    <p>Loading billing data...</p>
                </div>
            ) : (
                <>
                    {/* Summary Bar */}
                    <div className={styles.summaryBar}>
                        <div className={styles.summaryItem}>
                            <Users size={18} className={styles.summaryIcon} />
                            <div className={styles.summaryText}>
                                <span className={styles.summaryLabel}>Total Users</span>
                                <span className={styles.summaryValue}>{sortedUsers.length}</span>
                            </div>
                        </div>
                        <div className={styles.summaryDivider} />
                        <div className={styles.summaryItem}>
                            <DollarSign size={18} className={styles.summaryIcon} />
                            <div className={styles.summaryText}>
                                <span className={styles.summaryLabel}>Grand Total LLM Cost</span>
                                <span className={styles.summaryValue}>
                                    ${(billingData?.grandTotalCostUsd ?? 0).toFixed(4)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    {sortedUsers.length === 0 ? (
                        <div className={styles.empty}>
                            <p>No billing data found for the selected date range.</p>
                        </div>
                    ) : (
                        <div className={styles.tableCard}>
                            <div className={styles.tableWrapper}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Email</th>
                                            <th>Name</th>
                                            <th>LLM Calls</th>
                                            <th>Total Tokens</th>
                                            <th>Total Cost (USD)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sortedUsers.map((u, index) => (
                                            <tr key={u.userId}>
                                                <td className={styles.rankCell}>{index + 1}</td>
                                                <td className={styles.emailCell}>{u.email}</td>
                                                <td>{u.name || '—'}</td>
                                                <td>{formatNumber(u.totalCalls ?? 0)}</td>
                                                <td>{formatNumber(u.totalTokens ?? 0)}</td>
                                                <td className={styles.costCell}>
                                                    ${(u.totalCostUsd ?? 0).toFixed(4)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

AdminBillingPage.displayName = 'AdminBillingPage';
