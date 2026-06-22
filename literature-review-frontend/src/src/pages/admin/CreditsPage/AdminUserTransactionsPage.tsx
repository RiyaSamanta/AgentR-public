// pages/admin/CreditsPage/AdminUserTransactionsPage.tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Search, X, User, ArrowUpDown, ArrowUp, ArrowDown, Copy, Check, Download } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminCreditsPage.module.css';

interface UserOption {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    aiCreditsBalance: number;
    isVerified: boolean;
}

interface Transaction {
    id: string;
    transactionType: string;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string | null;
    description: string | null;
    adminId: string | null;
    createdAt: string;
}

type SortKey = keyof Pick<Transaction, 'transactionType' | 'amount' | 'balanceBefore' | 'balanceAfter' | 'createdAt'>;
type SortDir = 'asc' | 'desc';

const fullName = (u: UserOption) =>
    [u.firstName, u.lastName].filter(Boolean).join(' ') || null;

const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const getBadgeClass = (type: string, s: Record<string, string>) => {
    switch (type) {
        case 'ADMIN_RECHARGE': return s.badgeGreen;
        case 'SIGNUP_DEFAULT': return s.badgeBlue;
        case 'ADMIN_DEDUCT': return s.badgeRed;
        case 'ADMIN_ADJUSTMENT': return s.badgeOrange;
        default: return s.badgeGray;
    }
};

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

// ─── Copyable Cell ────────────────────────────────────────────────────────────
const CopyableCell: React.FC<{ value: string | null }> = ({ value }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = useCallback(() => {
        if (!value) return;
        navigator.clipboard.writeText(value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        });
    }, [value]);

    if (!value || value === '—') return <span className={styles.dimText}>—</span>;

    return (
        <span
            className={styles.copyableCell}
            title={value}
            onClick={handleCopy}
            role="button"
            aria-label={`Copy: ${value}`}
        >
            <span className={styles.copyableCellText}>{value}</span>
            <span className={styles.copyIcon}>
                {copied ? <Check size={11} /> : <Copy size={11} />}
            </span>
        </span>
    );
};

// ─── Sort Icon ────────────────────────────────────────────────────────────────
const SortIcon: React.FC<{ col: SortKey; sortKey: SortKey | null; sortDir: SortDir }> = ({ col, sortKey, sortDir }) => {
    if (sortKey !== col) return <ArrowUpDown size={13} className={styles.sortIconInactive} />;
    return sortDir === 'asc'
        ? <ArrowUp size={13} className={styles.sortIconActive} />
        : <ArrowDown size={13} className={styles.sortIconActive} />;
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export const AdminUserTransactionsPage: React.FC = () => {
    const [allUsers, setAllUsers] = useState<UserOption[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<UserOption | null>(null);

    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [txLoading, setTxLoading] = useState(false);
    const [txError, setTxError] = useState('');

    const [sortKey, setSortKey] = useState<SortKey | null>('createdAt');
    const [sortDir, setSortDir] = useState<SortDir>('desc');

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
            setTransactions([]);
            setTxError('');
            return;
        }
        (async () => {
            setTxLoading(true);
            setTxError('');
            try {
                const data = await AdminService.getUserWalletHistory(selectedUser.id);
                setTransactions((data as Transaction[]) ?? []);
            } catch (err) {
                setTxError(err instanceof Error ? err.message : 'Failed to load transactions');
            } finally {
                setTxLoading(false);
            }
        })();
    }, [selectedUser]);

    const handleSort = (col: SortKey) => {
        if (sortKey === col) {
            setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(col);
            setSortDir('asc');
        }
    };

    const sorted = [...transactions].sort((a, b) => {
        if (!sortKey) return 0;
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        let cmp = 0;
        if (typeof aVal === 'number' && typeof bVal === 'number') {
            cmp = aVal - bVal;
        } else {
            cmp = String(aVal).localeCompare(String(bVal));
        }
        return sortDir === 'asc' ? cmp : -cmp;
    });

    const thProps = (col: SortKey) => ({
        className: `${styles.sortableTh} ${sortKey === col ? styles.sortableThActive : ''}`,
        onClick: () => handleSort(col),
    });

    const exportCsv = () => {
        if (!sorted.length || !selectedUser) return;
        const escape = (v: string | number | null) => {
            const s = v === null || v === undefined ? '' : String(v);
            return `"${s.replace(/"/g, '""')}"`;
        };
        const headers = ['Date', 'Type', 'Amount', 'Balance Before', 'Balance After', 'Reason', 'Description'];
        const rows = sorted.map((tx) => [
            escape(formatDateTime(tx.createdAt)),
            escape(tx.transactionType),
            escape(tx.amount),
            escape(tx.balanceBefore),
            escape(tx.balanceAfter),
            escape(tx.reason),
            escape(tx.description),
        ].join(','));
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions_${selectedUser.email}_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>User Transactions</h1>
                    <p className={styles.pageSubtitle}>View credit transaction history for any user</p>
                </div>
            </div>

            {/* ── User Search Card ── */}
            <div className={styles.singleCardFull}>
                <div className={styles.actionCardHeader}>
                    <div className={`${styles.actionIcon} ${styles.actionIconBlue}`}>
                        <User size={20} />
                    </div>
                    <div>
                        <h2 className={styles.actionTitle}>Select User</h2>
                        <p className={styles.actionSubtitle}>Search for a user to view their transaction history.</p>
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

            {/* ── Transactions Table ── */}
            {selectedUser && (
                <>
                    <div className={styles.sectionDividerRow}>
                        <div className={styles.sectionDivider}>
                            <span>Transactions for {selectedUser.email}</span>
                        </div>
                        {sorted.length > 0 && (
                            <Button
                                variant="outline"
                                leftIcon={<Download size={15} />}
                                onClick={exportCsv}
                            >
                                Export CSV
                            </Button>
                        )}
                    </div>

                    {txError && <div className={styles.errorBox} role="alert">{txError}</div>}

                    {txLoading ? (
                        <div className={styles.centered}><Spinner size="lg" /><p>Loading transactions...</p></div>
                    ) : (
                        <div className={styles.tableCard}>
                            <div className={styles.tableWrapper}>
                                {sorted.length === 0 ? (
                                    <p className={styles.empty}>No transactions found for this user.</p>
                                ) : (
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th {...thProps('createdAt')}>
                                                    <span className={styles.thInner}>
                                                        Date <SortIcon col="createdAt" sortKey={sortKey} sortDir={sortDir} />
                                                    </span>
                                                </th>
                                                <th {...thProps('transactionType')}>
                                                    <span className={styles.thInner}>
                                                        Type <SortIcon col="transactionType" sortKey={sortKey} sortDir={sortDir} />
                                                    </span>
                                                </th>
                                                <th {...thProps('amount')}>
                                                    <span className={styles.thInner}>
                                                        Amount <SortIcon col="amount" sortKey={sortKey} sortDir={sortDir} />
                                                    </span>
                                                </th>
                                                <th {...thProps('balanceBefore')}>
                                                    <span className={styles.thInner}>
                                                        Before <SortIcon col="balanceBefore" sortKey={sortKey} sortDir={sortDir} />
                                                    </span>
                                                </th>
                                                <th {...thProps('balanceAfter')}>
                                                    <span className={styles.thInner}>
                                                        After <SortIcon col="balanceAfter" sortKey={sortKey} sortDir={sortDir} />
                                                    </span>
                                                </th>
                                                <th>Reason</th>
                                                <th>Description</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {sorted.map((tx) => (
                                                <tr key={tx.id}>
                                                    <td className={styles.dateCell}>{formatDateTime(tx.createdAt)}</td>
                                                    <td>
                                                        <span className={`${styles.typeBadge} ${getBadgeClass(tx.transactionType, styles)}`}>
                                                            {tx.transactionType.replace(/_/g, ' ')}
                                                        </span>
                                                    </td>
                                                    <td className={tx.amount > 0 ? styles.amountPositive : tx.amount < 0 ? styles.amountNegative : undefined}>
                                                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                                                    </td>
                                                    <td>{tx.balanceBefore.toLocaleString()}</td>
                                                    <td>{tx.balanceAfter.toLocaleString()}</td>
                                                    <td><CopyableCell value={tx.reason} /></td>
                                                    <td><CopyableCell value={tx.description} /></td>
                                                </tr>
                                            ))}
                                        </tbody>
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

AdminUserTransactionsPage.displayName = 'AdminUserTransactionsPage';
