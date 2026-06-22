// pages/admin/BillingPage/AdminBillingAllMonthlyPage.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DollarSign, Users, Filter, Download } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminBillingPage.module.css';

interface UserAggRow {
    userId: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    totalCostUsd: number;
}

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

const now = new Date();
const CURRENT_MONTH = now.getMonth() + 1;
const CURRENT_YEAR = now.getFullYear();
const YEAR_OPTIONS = [CURRENT_YEAR - 2, CURRENT_YEAR - 1, CURRENT_YEAR];

const fullName = (row: UserAggRow) => [row.firstName, row.lastName].filter(Boolean).join(' ') || '—';

export const AdminBillingAllMonthlyPage: React.FC = () => {
    const [fromMonth, setFromMonth] = useState(CURRENT_MONTH);
    const [fromYear,  setFromYear]  = useState(CURRENT_YEAR);
    const [toMonth,   setToMonth]   = useState(CURRENT_MONTH);
    const [toYear,    setToYear]    = useState(CURRENT_YEAR);

    const fromOrdinal = fromYear * 12 + fromMonth;
    const toOrdinal   = toYear * 12 + toMonth;

    // Clamp toMonth when toYear changes to current year
    useEffect(() => {
        if (toYear === CURRENT_YEAR && toMonth > CURRENT_MONTH) {
            setToMonth(CURRENT_MONTH);
        }
    }, [toYear, toMonth]);

    const toMonthOptions = useMemo(() =>
        MONTH_NAMES.map((m, i) => ({ label: m, value: i + 1 }))
            .filter(({ value }) => toYear < CURRENT_YEAR || value <= CURRENT_MONTH),
        [toYear]
    );

    const fromMonthOptions = useMemo(() =>
        MONTH_NAMES.map((m, i) => ({ label: m, value: i + 1 }))
            .filter(({ value }) => fromYear < toYear || value <= toMonth),
        [fromYear, toYear, toMonth]
    );

    const [data, setData]       = useState<UserAggRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState('');

    const fetchData = useCallback(async (fm: number, fy: number, tm: number, ty: number) => {
        setLoading(true);
        setError('');
        try {
            const rows = await AdminService.getAggregatedUsageByUsers(fm, fy, tm, ty);
            setData(rows as UserAggRow[]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load data');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData(CURRENT_MONTH, CURRENT_YEAR, CURRENT_MONTH, CURRENT_YEAR);
    }, [fetchData]);

    const handleFromMonthChange = (val: number) => {
        setFromMonth(val);
        if (fromYear * 12 + val > toOrdinal) {
            setToMonth(val);
            setToYear(fromYear);
        }
    };

    const handleFromYearChange = (val: number) => {
        setFromYear(val);
        if (val * 12 + fromMonth > toOrdinal) {
            setToMonth(fromMonth);
            setToYear(val);
        }
    };

    const handleToMonthChange = (val: number) => {
        setToMonth(val);
        if (fromOrdinal > toYear * 12 + val) {
            setFromMonth(val);
            setFromYear(toYear);
        }
    };

    const handleToYearChange = (val: number) => {
        setToYear(val);
        if (fromOrdinal > val * 12 + toMonth) {
            setFromMonth(toMonth);
            setFromYear(val);
        }
    };

    const handleApply = (e: React.FormEvent) => {
        e.preventDefault();
        fetchData(fromMonth, fromYear, toMonth, toYear);
    };

    const grandTotal = data.reduce((sum, r) => sum + r.totalCostUsd, 0);

    const exportCsv = () => {
        if (!data.length) return;
        const escape = (v: string | number | null) => `"${String(v ?? '').replace(/"/g, '""')}"`;
        const headers = ['Email', 'Name', 'Total Cost (USD)', 'Period'];
        const period = rangeLabel();
        const rows = data.map((r) => [
            escape(r.email),
            escape(fullName(r)),
            escape(r.totalCostUsd.toFixed(4)),
            escape(period),
        ].join(','));
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `all_users_usage_${fromMonth}-${fromYear}_to_${toMonth}-${toYear}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const rangeLabel = () => {
        const from = `${MONTH_NAMES[fromMonth - 1]} ${fromYear}`;
        const to   = `${MONTH_NAMES[toMonth - 1]} ${toYear}`;
        return from === to ? from : `${from} – ${to}`;
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>All Users — Monthly Usage</h1>
                    <p className={styles.pageSubtitle}>LLM cost aggregated per user for a selected month range</p>
                </div>
            </div>

            {/* Month Range Filter */}
            <div className={styles.filtersCard}>
                <form className={styles.filtersForm} onSubmit={handleApply}>
                    <div className={styles.filtersRow}>
                        <div className={styles.filterField}>
                            <label className={styles.filterLabel}>From Month</label>
                            <select
                                className={styles.filterInput}
                                value={fromMonth}
                                onChange={(e) => handleFromMonthChange(Number(e.target.value))}
                            >
                                {fromMonthOptions.map(({ label, value }) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </div>
                        <div className={styles.filterField}>
                            <label className={styles.filterLabel}>From Year</label>
                            <select
                                className={styles.filterInput}
                                value={fromYear}
                                onChange={(e) => handleFromYearChange(Number(e.target.value))}
                            >
                                {YEAR_OPTIONS.filter((y) => y <= toYear).map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                        <div className={styles.filterField}>
                            <label className={styles.filterLabel}>To Month</label>
                            <select
                                className={styles.filterInput}
                                value={toMonth}
                                onChange={(e) => handleToMonthChange(Number(e.target.value))}
                            >
                                {toMonthOptions.map(({ label, value }) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </div>
                        <div className={styles.filterField}>
                            <label className={styles.filterLabel}>To Year</label>
                            <select
                                className={styles.filterInput}
                                value={toYear}
                                onChange={(e) => handleToYearChange(Number(e.target.value))}
                            >
                                {YEAR_OPTIONS.filter((y) => y >= fromYear).map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                        <div className={styles.filterActions}>
                            <Button
                                type="submit"
                                variant="primary"
                                leftIcon={<Filter size={16} />}
                                isLoading={loading}
                                isDisabled={loading}
                            >
                                Apply
                            </Button>
                        </div>
                    </div>
                </form>
            </div>

            {error && <div className={styles.errorBox} role="alert">{error}</div>}

            {loading ? (
                <div className={styles.centered}><Spinner size="lg" /><p>Loading...</p></div>
            ) : (
                <>
                    <div className={styles.summaryBar}>
                        <div className={styles.summaryItem}>
                            <Users size={18} className={styles.summaryIcon} />
                            <div className={styles.summaryText}>
                                <span className={styles.summaryLabel}>Users with usage</span>
                                <span className={styles.summaryValue}>{data.length}</span>
                            </div>
                        </div>
                        <div className={styles.summaryDivider} />
                        <div className={styles.summaryItem}>
                            <DollarSign size={18} className={styles.summaryIcon} />
                            <div className={styles.summaryText}>
                                <span className={styles.summaryLabel}>Total Cost — {rangeLabel()}</span>
                                <span className={styles.summaryValue}>${grandTotal.toFixed(4)}</span>
                            </div>
                        </div>
                    </div>

                    {data.length === 0 ? (
                        <div className={styles.empty}><p>No LLM usage found for the selected period.</p></div>
                    ) : (
                        <>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                variant="outline"
                                leftIcon={<Download size={15} />}
                                onClick={exportCsv}
                            >
                                Export CSV
                            </Button>
                        </div>
                        <div className={styles.tableCard}>
                            <div className={styles.tableWrapper}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>Email</th>
                                            <th>Name</th>
                                            <th>Total Cost (USD)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.map((row, i) => (
                                            <tr key={row.userId}>
                                                <td className={styles.rankCell}>{i + 1}</td>
                                                <td className={styles.emailCell}>{row.email}</td>
                                                <td>{fullName(row)}</td>
                                                <td className={styles.costCell}>${row.totalCostUsd.toFixed(4)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        </>
                    )}
                </>
            )}
        </div>
    );
};

AdminBillingAllMonthlyPage.displayName = 'AdminBillingAllMonthlyPage';
