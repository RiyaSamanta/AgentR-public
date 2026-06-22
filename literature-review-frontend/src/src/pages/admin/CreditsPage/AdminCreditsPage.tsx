// pages/admin/CreditsPage/AdminCreditsPage.tsx
import React, { useEffect, useCallback, useRef, useState } from 'react';
import {
    PlusCircle, MinusCircle, Search, X, CheckCircle, XCircle, RotateCcw, User,
} from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminCreditsPage.module.css';

interface UserOption {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
}

interface GlobalTransaction {
    id: string;
    transactionType: string;
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string | null;
    description: string | null;
    adminId: string | null;
    createdAt: string;
    user: {
        id: string;
        email: string;
        firstName: string | null;
        lastName: string | null;
    };
}

const formatDateTime = (iso: string): string => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const getBadgeClass = (type: string, s: Record<string, string>): string => {
    switch (type) {
        case 'ADMIN_RECHARGE': return s.badgeGreen;
        case 'SIGNUP_DEFAULT': return s.badgeBlue;
        case 'ADMIN_DEDUCT': return s.badgeRed;
        case 'ADMIN_ADJUSTMENT': return s.badgeOrange;
        default: return s.badgeGray;
    }
};

const fullName = (u: UserOption) =>
    [u.firstName, u.lastName].filter(Boolean).join(' ') || null;

// ─── User Search Dropdown ─────────────────────────────────────────────────────
interface UserSearchProps {
    allUsers: UserOption[];
    selected: UserOption | null;
    onSelect: (u: UserOption) => void;
    onClear: () => void;
    placeholder?: string;
}

const UserSearch: React.FC<UserSearchProps> = ({ allUsers, selected, onSelect, onClear, placeholder = 'Search by email or name…' }) => {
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
              const name = fullName(u)?.toLowerCase() ?? '';
              return u.email.toLowerCase().includes(q) || name.includes(q);
          }).slice(0, 8)
        : [];

    if (selected) {
        return (
            <div className={styles.selectedUser}>
                <div className={styles.selectedAvatar}><User size={16} /></div>
                <div className={styles.selectedInfo}>
                    <span className={styles.selectedEmail}>{selected.email}</span>
                    {fullName(selected) && (
                        <span className={styles.selectedName}>{fullName(selected)}</span>
                    )}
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
                    placeholder={placeholder}
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
                    onFocus={() => setOpen(true)}
                />
            </div>
            {open && filtered.length > 0 && (
                <ul className={styles.dropdown}>
                    {filtered.map((u) => (
                        <li
                            key={u.id}
                            className={styles.dropdownItem}
                            onMouseDown={() => {
                                onSelect(u);
                                setQuery('');
                                setOpen(false);
                            }}
                        >
                            <span className={styles.dropdownEmail}>{u.email}</span>
                            {fullName(u) && (
                                <span className={styles.dropdownName}>{fullName(u)}</span>
                            )}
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

// ─── Main Page ────────────────────────────────────────────────────────────────
export const AdminCreditsPage: React.FC = () => {
    const [allUsers, setAllUsers] = useState<UserOption[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);

    // Recharge form
    const [rechargeUser, setRechargeUser] = useState<UserOption | null>(null);
    const [rechargeAmount, setRechargeAmount] = useState('');
    const [rechargeReason, setRechargeReason] = useState('');

    // Deduct form
    const [deductUser, setDeductUser] = useState<UserOption | null>(null);
    const [deductAmount, setDeductAmount] = useState('');
    const [deductReason, setDeductReason] = useState('');

    // Confirmation modal
    const [confirmAction, setConfirmAction] = useState<{
        type: 'recharge' | 'deduct';
        user: UserOption;
        amount: number;
        reason: string;
    } | null>(null);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [confirmResult, setConfirmResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    // Global history
    const [transactions, setTransactions] = useState<GlobalTransaction[]>([]);
    const [txLoading, setTxLoading] = useState(true);
    const [txError, setTxError] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [limit, setLimit] = useState('50');

    const loadUsers = async () => {
        setUsersLoading(true);
        try {
            const data = await AdminService.getAllUsersBilling() as any;
            const users: UserOption[] = (data?.users ?? []).map((r: any) => ({
                id: r.user.id,
                email: r.user.email,
                firstName: r.user.firstName,
                lastName: r.user.lastName,
            }));
            setAllUsers(users);
        } catch {
            // silently fail — search still works if empty
        } finally {
            setUsersLoading(false);
        }
    };

    const loadHistory = useCallback(async (params?: { limit?: number; startDate?: string; endDate?: string }) => {
        setTxLoading(true);
        setTxError('');
        try {
            const data = await AdminService.getGlobalWalletHistory(params);
            setTransactions((data as GlobalTransaction[]) ?? []);
        } catch (err) {
            setTxError(err instanceof Error ? err.message : 'Failed to load transaction history');
        } finally {
            setTxLoading(false);
        }
    }, []);

    useEffect(() => {
        loadUsers();
        loadHistory({ limit: 50 });
    }, []);

    // Escape key for confirm modal
    useEffect(() => {
        if (!confirmAction) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !confirmLoading) closeConfirm();
        };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [confirmAction, confirmLoading]);

    const openConfirm = (type: 'recharge' | 'deduct') => {
        const user = type === 'recharge' ? rechargeUser : deductUser;
        const rawAmount = type === 'recharge' ? rechargeAmount : deductAmount;
        const reason = type === 'recharge' ? rechargeReason : deductReason;
        if (!user) return;
        const amount = parseFloat(rawAmount);
        if (isNaN(amount) || amount <= 0) return;
        setConfirmResult(null);
        setConfirmAction({ type, user, amount, reason });
    };

    const closeConfirm = () => {
        if (confirmLoading) return;
        const wasSuccess = confirmResult?.type === 'success';
        setConfirmAction(null);
        setConfirmResult(null);
        setConfirmLoading(false);
        if (wasSuccess) {
            // Reset the relevant form and reload history
            if (confirmAction?.type === 'recharge') {
                setRechargeUser(null);
                setRechargeAmount('');
                setRechargeReason('');
            } else {
                setDeductUser(null);
                setDeductAmount('');
                setDeductReason('');
            }
            loadHistory({ limit: parseInt(limit) || 50, startDate: startDate || undefined, endDate: endDate || undefined });
        }
    };

    const handleConfirm = async () => {
        if (!confirmAction) return;
        setConfirmLoading(true);
        try {
            if (confirmAction.type === 'recharge') {
                const res = await AdminService.rechargeUserCredits(
                    confirmAction.user.id,
                    confirmAction.amount,
                    confirmAction.reason || undefined
                ) as any;
                const newBalance = res?.aiCreditsBalance ?? res?.data?.aiCreditsBalance;
                setConfirmResult({
                    type: 'success',
                    message: `Successfully added ${confirmAction.amount} credits to ${confirmAction.user.email}.${newBalance !== undefined ? ` New balance: ${newBalance}` : ''}`,
                });
            } else {
                const res = await AdminService.deductUserCredits(
                    confirmAction.user.id,
                    confirmAction.amount,
                    confirmAction.reason || undefined
                ) as any;
                const newBalance = res?.aiCreditsBalance ?? res?.data?.aiCreditsBalance;
                setConfirmResult({
                    type: 'success',
                    message: `Successfully deducted ${confirmAction.amount} credits from ${confirmAction.user.email}.${newBalance !== undefined ? ` New balance: ${newBalance}` : ''}`,
                });
            }
        } catch (err) {
            setConfirmResult({
                type: 'error',
                message: err instanceof Error ? err.message : 'Operation failed. Please try again.',
            });
        } finally {
            setConfirmLoading(false);
        }
    };

    const rechargeValid = !!rechargeUser && parseFloat(rechargeAmount) > 0;
    const deductValid = !!deductUser && parseFloat(deductAmount) > 0;

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Credits Management</h1>
                    <p className={styles.pageSubtitle}>Recharge or deduct AI Credits for any user</p>
                </div>
            </div>

            {/* ── Action Cards ── */}
            <div className={styles.actionsGrid}>
                {/* Recharge Card */}
                <div className={styles.actionCard}>
                    <div className={styles.actionCardHeader}>
                        <div className={`${styles.actionIcon} ${styles.actionIconGreen}`}>
                            <PlusCircle size={20} />
                        </div>
                        <div>
                            <h2 className={styles.actionTitle}>Recharge Credits</h2>
                            <p className={styles.actionSubtitle}>Add credits to a user's balance</p>
                        </div>
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>Search User</label>
                        {usersLoading
                            ? <div className={styles.searchLoading}><Spinner size="sm" /></div>
                            : <UserSearch
                                allUsers={allUsers}
                                selected={rechargeUser}
                                onSelect={setRechargeUser}
                                onClear={() => setRechargeUser(null)}
                            />
                        }
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>Amount</label>
                        <input
                            type="number"
                            className={styles.input}
                            placeholder="e.g. 500"
                            min="0"
                            step="any"
                            value={rechargeAmount}
                            onChange={(e) => setRechargeAmount(e.target.value)}
                        />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>
                            Reason <span className={styles.optional}>(optional)</span>
                        </label>
                        <input
                            type="text"
                            className={styles.input}
                            placeholder="e.g. Manual top-up"
                            value={rechargeReason}
                            onChange={(e) => setRechargeReason(e.target.value)}
                        />
                    </div>

                    <Button
                        variant="primary"
                        leftIcon={<PlusCircle size={16} />}
                        onClick={() => openConfirm('recharge')}
                        isDisabled={!rechargeValid}
                        fullWidth
                    >
                        Recharge Credits
                    </Button>
                </div>

                {/* Deduct Card */}
                <div className={styles.actionCard}>
                    <div className={styles.actionCardHeader}>
                        <div className={`${styles.actionIcon} ${styles.actionIconRed}`}>
                            <MinusCircle size={20} />
                        </div>
                        <div>
                            <h2 className={styles.actionTitle}>Deduct Credits</h2>
                            <p className={styles.actionSubtitle}>Remove credits from a user's balance</p>
                        </div>
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>Search User</label>
                        {usersLoading
                            ? <div className={styles.searchLoading}><Spinner size="sm" /></div>
                            : <UserSearch
                                allUsers={allUsers}
                                selected={deductUser}
                                onSelect={setDeductUser}
                                onClear={() => setDeductUser(null)}
                            />
                        }
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>Amount</label>
                        <input
                            type="number"
                            className={styles.input}
                            placeholder="e.g. 100"
                            min="0"
                            step="any"
                            value={deductAmount}
                            onChange={(e) => setDeductAmount(e.target.value)}
                        />
                    </div>

                    <div className={styles.field}>
                        <label className={styles.label}>
                            Reason <span className={styles.optional}>(optional)</span>
                        </label>
                        <input
                            type="text"
                            className={styles.input}
                            placeholder="e.g. Correction"
                            value={deductReason}
                            onChange={(e) => setDeductReason(e.target.value)}
                        />
                    </div>

                    <Button
                        variant="danger"
                        leftIcon={<MinusCircle size={16} />}
                        onClick={() => openConfirm('deduct')}
                        isDisabled={!deductValid}
                        fullWidth
                    >
                        Deduct Credits
                    </Button>
                </div>
            </div>

            {/* ── Confirmation Modal ── */}
            {confirmAction && (
                <div className={styles.modalOverlay} onClick={() => !confirmLoading && closeConfirm()}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        {confirmResult ? (
                            <div className={styles.resultScreen}>
                                <div className={confirmResult.type === 'success' ? styles.resultIconSuccess : styles.resultIconError}>
                                    {confirmResult.type === 'success'
                                        ? <CheckCircle size={40} strokeWidth={1.5} />
                                        : <XCircle size={40} strokeWidth={1.5} />}
                                </div>
                                <h3 className={styles.resultTitle}>
                                    {confirmResult.type === 'success' ? 'Done!' : 'Something went wrong'}
                                </h3>
                                <p className={styles.resultMessage}>{confirmResult.message}</p>
                                <div className={styles.resultActions}>
                                    {confirmResult.type === 'error' && (
                                        <Button variant="outline" leftIcon={<RotateCcw size={15} />} onClick={() => setConfirmResult(null)}>
                                            Try Again
                                        </Button>
                                    )}
                                    <Button variant="primary" onClick={closeConfirm}>
                                        {confirmResult.type === 'success' ? 'Close' : 'Dismiss'}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className={styles.confirmHeader}>
                                    <div className={confirmAction.type === 'recharge' ? styles.confirmIconGreen : styles.confirmIconRed}>
                                        {confirmAction.type === 'recharge'
                                            ? <PlusCircle size={28} strokeWidth={1.5} />
                                            : <MinusCircle size={28} strokeWidth={1.5} />}
                                    </div>
                                    <h3 className={styles.confirmTitle}>
                                        Confirm {confirmAction.type === 'recharge' ? 'Recharge' : 'Deduction'}
                                    </h3>
                                </div>

                                <p className={styles.confirmDesc}>
                                    You are about to {confirmAction.type === 'recharge' ? 'add' : 'deduct'}:
                                </p>

                                <div className={styles.confirmDetail}>
                                    <div className={styles.confirmRow}>
                                        <span className={styles.confirmRowLabel}>User</span>
                                        <div className={styles.confirmRowValue}>
                                            <span className={styles.confirmEmail}>{confirmAction.user.email}</span>
                                            {fullName(confirmAction.user) && (
                                                <span className={styles.confirmName}>{fullName(confirmAction.user)}</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className={styles.confirmRow}>
                                        <span className={styles.confirmRowLabel}>Amount</span>
                                        <span className={`${styles.confirmRowValue} ${confirmAction.type === 'recharge' ? styles.confirmAmountGreen : styles.confirmAmountRed}`}>
                                            {confirmAction.type === 'recharge' ? '+' : '-'}{confirmAction.amount} credits
                                        </span>
                                    </div>
                                    {confirmAction.reason && (
                                        <div className={styles.confirmRow}>
                                            <span className={styles.confirmRowLabel}>Reason</span>
                                            <span className={styles.confirmRowValue}>{confirmAction.reason}</span>
                                        </div>
                                    )}
                                </div>

                                <div className={styles.confirmActions}>
                                    <Button variant="outline" onClick={closeConfirm} isDisabled={confirmLoading}>
                                        Cancel
                                    </Button>
                                    <Button
                                        variant={confirmAction.type === 'recharge' ? 'primary' : 'danger'}
                                        onClick={handleConfirm}
                                        isLoading={confirmLoading}
                                        isDisabled={confirmLoading}
                                    >
                                        {confirmAction.type === 'recharge' ? 'Yes, Recharge' : 'Yes, Deduct'}
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* ── Global History ── */}
            <div className={styles.sectionDivider}>
                <span>Transaction History</span>
            </div>

            <div className={styles.filterBar}>
                <div className={styles.filterField}>
                    <label className={styles.filterLabel}>Start Date</label>
                    <input type="date" className={styles.filterInput} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className={styles.filterField}>
                    <label className={styles.filterLabel}>End Date</label>
                    <input type="date" className={styles.filterInput} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
                <div className={styles.filterField}>
                    <label className={styles.filterLabel}>Limit</label>
                    <input type="number" className={styles.filterInput} value={limit} min="1" max="500" onChange={(e) => setLimit(e.target.value)} />
                </div>
                <Button variant="primary" onClick={() => loadHistory({ limit: parseInt(limit) || 50, startDate: startDate || undefined, endDate: endDate || undefined })} isDisabled={txLoading}>
                    Apply Filters
                </Button>
            </div>

            {txError && <div className={styles.errorBox} role="alert">{txError}</div>}

            {txLoading ? (
                <div className={styles.centered}><Spinner size="lg" /><p>Loading transactions...</p></div>
            ) : (
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        {transactions.length === 0 ? (
                            <p className={styles.empty}>No transactions found.</p>
                        ) : (
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Before</th>
                                        <th>After</th>
                                        <th>Reason</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((tx) => {
                                        const name = [tx.user.firstName, tx.user.lastName].filter(Boolean).join(' ');
                                        return (
                                            <tr key={tx.id}>
                                                <td>
                                                    <div className={styles.userCell}>
                                                        <span className={styles.userEmail}>{tx.user.email}</span>
                                                        {name && <span className={styles.userName}>{name}</span>}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`${styles.typeBadge} ${getBadgeClass(tx.transactionType, styles)}`}>
                                                        {tx.transactionType.replace(/_/g, ' ')}
                                                    </span>
                                                </td>
                                                <td className={tx.amount > 0 ? styles.amountPositive : tx.amount < 0 ? styles.amountNegative : undefined}>
                                                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount === 0 ? '0' : tx.amount}
                                                </td>
                                                <td>{tx.balanceBefore}</td>
                                                <td>{tx.balanceAfter}</td>
                                                <td className={styles.reasonCell}>{tx.reason ?? '—'}</td>
                                                <td className={styles.dateCell}>{formatDateTime(tx.createdAt)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

AdminCreditsPage.displayName = 'AdminCreditsPage';
