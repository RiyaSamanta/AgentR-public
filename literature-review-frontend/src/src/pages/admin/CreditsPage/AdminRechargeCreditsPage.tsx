// pages/admin/CreditsPage/AdminRechargeCreditsPage.tsx
import React, { useEffect, useRef, useState } from 'react';
import { PlusCircle, Search, X, CheckCircle, XCircle, RotateCcw, User } from 'lucide-react';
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

const fullName = (u: UserOption) =>
    [u.firstName, u.lastName].filter(Boolean).join(' ') || null;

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
export const AdminRechargeCreditsPage: React.FC = () => {
    const [allUsers, setAllUsers] = useState<UserOption[]>([]);
    const [usersLoading, setUsersLoading] = useState(true);

    const [selectedUser, setSelectedUser] = useState<UserOption | null>(null);
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');

    const [confirmAction, setConfirmAction] = useState<{
        user: UserOption;
        amount: number;
        reason: string;
    } | null>(null);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [confirmResult, setConfirmResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const loadUsers = async () => {
        setUsersLoading(true);
        try {
            const users = await AdminService.getActiveUsers();
            setAllUsers(users);
        } catch { /* silently fail */ } finally {
            setUsersLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    useEffect(() => {
        if (!confirmAction) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !confirmLoading) closeConfirm();
        };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [confirmAction, confirmLoading]);

    const openConfirm = () => {
        if (!selectedUser) return;
        const val = parseFloat(amount);
        if (isNaN(val) || val <= 0) return;
        setConfirmResult(null);
        setConfirmAction({ user: selectedUser, amount: val, reason });
    };

    const closeConfirm = () => {
        if (confirmLoading) return;
        const wasSuccess = confirmResult?.type === 'success';
        setConfirmAction(null);
        setConfirmResult(null);
        setConfirmLoading(false);
        if (wasSuccess) {
            setSelectedUser(null);
            setAmount('');
            setReason('');
            loadUsers();
        }
    };

    const handleConfirm = async () => {
        if (!confirmAction) return;
        setConfirmLoading(true);
        try {
            const res = await AdminService.rechargeUserCredits(
                confirmAction.user.id,
                confirmAction.amount,
                confirmAction.reason,
            ) as any;
            const newBalance = res?.aiCreditsBalance ?? res?.data?.aiCreditsBalance;
            setConfirmResult({
                type: 'success',
                message: `Successfully added ${confirmAction.amount} credits to ${confirmAction.user.email}.${newBalance !== undefined ? ` New balance: ${newBalance}` : ''}`,
            });
        } catch (err) {
            setConfirmResult({
                type: 'error',
                message: err instanceof Error ? err.message : 'Operation failed. Please try again.',
            });
        } finally {
            setConfirmLoading(false);
        }
    };

    const isValid = !!selectedUser && parseFloat(amount) > 0 && reason.trim().length > 0;

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Recharge Credits</h1>
                    <p className={styles.pageSubtitle}>Add AI Credits to a user's balance</p>
                </div>
            </div>

            <div className={styles.singleCard}>
                <div className={styles.actionCardHeader}>
                    <div className={`${styles.actionIcon} ${styles.actionIconGreen}`}>
                        <PlusCircle size={20} />
                    </div>
                    <div>
                        <h2 className={styles.actionTitle}>Select User & Amount</h2>
                        <p className={styles.actionSubtitle}>Search for the user, enter the credit amount, and confirm.</p>
                    </div>
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Search User</label>
                    {usersLoading
                        ? <div className={styles.searchLoading}><Spinner size="sm" /></div>
                        : <UserSearch allUsers={allUsers} selected={selectedUser} onSelect={setSelectedUser} onClear={() => setSelectedUser(null)} />
                    }
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Amount <span className={styles.optional}>(credits)</span></label>
                    <input
                        type="number"
                        className={styles.input}
                        placeholder="e.g. 500"
                        min="0"
                        step="any"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                    />
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Reason</label>
                    <input
                        type="text"
                        className={styles.input}
                        placeholder="e.g. Manual top-up, promotional grant"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                    />
                </div>

                <Button
                    variant="primary"
                    leftIcon={<PlusCircle size={16} />}
                    onClick={openConfirm}
                    isDisabled={!isValid}
                    fullWidth
                >
                    Recharge Credits
                </Button>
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
                                    {confirmResult.type === 'success' ? 'Credits Added!' : 'Something went wrong'}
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
                                    <div className={styles.confirmIconGreen}>
                                        <PlusCircle size={28} strokeWidth={1.5} />
                                    </div>
                                    <h3 className={styles.confirmTitle}>Confirm Recharge</h3>
                                </div>

                                <p className={styles.confirmDesc}>You are about to add the following credits:</p>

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
                                        <span className={`${styles.confirmRowValue} ${styles.confirmAmountGreen}`}>
                                            +{confirmAction.amount} credits
                                        </span>
                                    </div>
                                    <div className={styles.confirmRow}>
                                        <span className={styles.confirmRowLabel}>Reason</span>
                                        <span className={styles.confirmRowValue}>{confirmAction.reason}</span>
                                    </div>
                                </div>

                                <div className={styles.confirmActions}>
                                    <Button variant="outline" onClick={closeConfirm} isDisabled={confirmLoading}>
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="primary"
                                        onClick={handleConfirm}
                                        isLoading={confirmLoading}
                                        isDisabled={confirmLoading}
                                    >
                                        Yes, Recharge
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

AdminRechargeCreditsPage.displayName = 'AdminRechargeCreditsPage';
