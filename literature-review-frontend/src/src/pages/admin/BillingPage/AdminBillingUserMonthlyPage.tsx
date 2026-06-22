// pages/admin/BillingPage/AdminBillingUserMonthlyPage.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Search, X, User, CalendarDays, Download } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from '../CreditsPage/AdminCreditsPage.module.css';

interface UserOption {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    aiCreditsBalance: number;
    isVerified: boolean;
}

interface MonthlyRow {
    month: number;
    year: number;
    totalCostUsd: number;
}

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const formatMonth = (m: number, y: number) => `${MONTHS[m - 1]} ${y}`;
const fullName = (u: UserOption) => [u.firstName, u.lastName].filter(Boolean).join(' ') || null;

// ─── User Search ──────────────────────────────────────────────────────────────
interface UserSearchProps {
    allUsers: UserOption[];
    selected: UserOption | null;
    onSelect: (u: UserOption) => void;
    onClear: () => void;
}

const UserSearch: React.FC<UserSearchProps> = ({ allUsers, selected, onSelect, onClear }) => {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const filtered = query.trim()
        ? allUsers.filter((u) => {
              const q = query.toLowerCase();
              return u.email.toLowerCase().includes(q) || (fullName(u)?.toLowerCase() ?? '').includes(q);
          }).slice(0, 8)
        : [];

    if (selected) {
        return (
            <div className={styles.selectedUser}>
                <div className={styles.selectedAvatar}><User size={16} /></div>
                <div className={styles.selectedInfo}>
                    <span className={styles.selectedEmail}>{selected.email}</span>
                    {fullName(selected) && <span className={styles.selectedName}>{fullName(selected)}</span>}
                    <span className={styles.selectedCredits}>{selected.aiCreditsBalance.toLocaleString()} credits available</span>
                </div>
                <button className={styles.clearBtn} onClick={onClear} aria-label="Clear selection">
                    <X size={14} />
                </button>
            </div>
        );
    }

    return (
        <div className={styles.searchWrapper} ref={ref}>
            <div className={styles.searchInputWrapper}>
                <Search size={14} className={styles.searchIcon} />
                <input
                    type="text"
                    className={styles.searchInput}
                    placeholder="Search by email or name…"
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
                    onFocus={() => setOpen(true)}
                />
            </div>
            {open && filtered.length > 0 && (
                <ul className={styles.dropdown}>
                    {filtered.map((u) => (
                        <li key={u.id} className={styles.dropdownItem} onMouseDown={() => { onSelect(u); setQuery(''); setOpen(false); }}>
                            <span className={styles.dropdownEmail}>{u.email}</span>
                            {fullName(u) && <span className={styles.dropdownName}>{fullName(u)}</span>}
                            <span className={styles.dropdownCredits}>{u.aiCreditsBalance.toLocaleString()} credits</span>
                        </li>
                    ))}
                </ul>
            )}
            {open && query.trim().length > 0 && filtered.length === 0 && (
                <div className={styles.dropdownEmpty}>No users match your search.</div>
            )}
        </div>
    );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export const AdminBillingUserMonthlyPage: React.FC = () => {
    const [allUsers, setAllUsers] = useState<UserOption[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<UserOption | null>(null);

    const [rows, setRows] = useState<MonthlyRow[]>([]);
    const [dataLoading, setDataLoading] = useState(false);
    const [dataError, setDataError] = useState('');

    useEffect(() => {
        (async () => {
            try {
                const users = await AdminService.getActiveUsers();
                setAllUsers(users);
            } catch { /* silently fail */ } finally {
                setUsersLoading(false);
            }
        })();
    }, []);

    useEffect(() => {
        if (!selectedUser) {
            setRows([]);
            setDataError('');
            return;
        }
        (async () => {
            setDataLoading(true);
            setDataError('');
            try {
                const data = await AdminService.getMonthlyUsageByUser(selectedUser.id);
                setRows((data as MonthlyRow[]) ?? []);
            } catch (err) {
                setDataError(err instanceof Error ? err.message : 'Failed to load usage data');
            } finally {
                setDataLoading(false);
            }
        })();
    }, [selectedUser]);

    const totalCost = rows.reduce((sum, r) => sum + r.totalCostUsd, 0);

    const exportCsv = () => {
        if (!rows.length || !selectedUser) return;
        const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
        const headers = ['Month', 'Year', 'Total Cost (USD)'];
        const dataRows = rows.map((r) => [
            escape(MONTHS[r.month - 1]),
            escape(r.year),
            escape(r.totalCostUsd.toFixed(4)),
        ].join(','));
        const csv = [headers.join(','), ...dataRows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `monthly_usage_${selectedUser.email}_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>User Monthly Usage</h1>
                    <p className={styles.pageSubtitle}>View monthly LLM cost breakdown for a specific user</p>
                </div>
            </div>

            {/* User Search Card */}
            <div className={styles.singleCardFull}>
                <div className={styles.actionCardHeader}>
                    <div className={`${styles.actionIcon} ${styles.actionIconBlue}`}>
                        <User size={20} />
                    </div>
                    <div>
                        <h2 className={styles.actionTitle}>Select User</h2>
                        <p className={styles.actionSubtitle}>Search for a user to view their monthly LLM usage.</p>
                    </div>
                </div>
                <div className={styles.field}>
                    <label className={styles.label}>Search User</label>
                    {usersLoading
                        ? <div className={styles.searchLoading}><Spinner size="sm" /></div>
                        : <UserSearch
                            allUsers={allUsers}
                            selected={selectedUser}
                            onSelect={setSelectedUser}
                            onClear={() => setSelectedUser(null)}
                        />
                    }
                </div>
            </div>

            {/* Monthly Table */}
            {selectedUser && (
                <>
                    <div className={styles.sectionDividerRow}>
                        <div className={styles.sectionDivider}>
                            <span>Monthly usage for {selectedUser.email}</span>
                        </div>
                        {rows.length > 0 && (
                            <Button
                                variant="outline"
                                leftIcon={<Download size={15} />}
                                onClick={exportCsv}
                            >
                                Export CSV
                            </Button>
                        )}
                    </div>

                    {dataError && <div className={styles.errorBox} role="alert">{dataError}</div>}

                    {dataLoading ? (
                        <div className={styles.centered}><Spinner size="lg" /><p>Loading usage data...</p></div>
                    ) : (
                        <div className={styles.tableCard}>
                            <div className={styles.tableWrapper}>
                                {rows.length === 0 ? (
                                    <p className={styles.empty}>No LLM usage found for this user.</p>
                                ) : (
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th><span className={styles.thInner}><CalendarDays size={13} /> Month</span></th>
                                                <th>Total Cost (USD)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {rows.map((row) => (
                                                <tr key={`${row.year}-${row.month}`}>
                                                    <td>{formatMonth(row.month, row.year)}</td>
                                                    <td className={styles.amountPositive}>${row.totalCostUsd.toFixed(4)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot>
                                            <tr>
                                                <td><strong>Total</strong></td>
                                                <td><strong>${totalCost.toFixed(4)}</strong></td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

AdminBillingUserMonthlyPage.displayName = 'AdminBillingUserMonthlyPage';
