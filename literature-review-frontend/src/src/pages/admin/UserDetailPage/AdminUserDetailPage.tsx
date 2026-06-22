// pages/admin/UserDetailPage/AdminUserDetailPage.tsx
import React, { useEffect, useCallback, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Wallet, X, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { AdminService } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminUserDetailPage.module.css';

interface UserDetail {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    aiCreditsBalance: number;
    createdAt: string;
}

interface WalletTransaction {
    id: string;
    transactionType: 'SIGNUP_DEFAULT' | 'ADMIN_RECHARGE' | 'ADMIN_DEDUCT' | 'ADMIN_ADJUSTMENT';
    amount: number;
    balanceBefore: number;
    balanceAfter: number;
    reason: string | null;
    description: string | null;
    adminId: string | null;
    createdAt: string;
}

const formatDateTime = (iso: string): string => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const getBadgeClass = (type: string): string => {
    switch (type) {
        case 'ADMIN_RECHARGE': return styles.badgeGreen;
        case 'SIGNUP_DEFAULT': return styles.badgeBlue;
        case 'ADMIN_DEDUCT': return styles.badgeRed;
        case 'ADMIN_ADJUSTMENT': return styles.badgeOrange;
        default: return styles.badgeGray;
    }
};

export const AdminUserDetailPage: React.FC = () => {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();

    const [user, setUser] = useState<UserDetail | null>(null);
    const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [activeModal, setActiveModal] = useState<null | 'recharge' | 'deduct'>(null);
    const [modalAmount, setModalAmount] = useState('');
    const [modalReason, setModalReason] = useState('');
    const [modalLoading, setModalLoading] = useState(false);
    const [modalResult, setModalResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const loadData = async () => {
        if (!userId) return;
        setIsLoading(true);
        setError('');
        try {
            const [userData, historyData] = await Promise.all([
                AdminService.getUserCreditsBalance(userId),
                AdminService.getUserWalletHistory(userId),
            ]);
            setUser(userData as UserDetail);
            setTransactions((historyData as WalletTransaction[]) ?? []);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load user data');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [userId]);

    const openModal = (type: 'recharge' | 'deduct') => {
        setActiveModal(type);
        setModalAmount('');
        setModalReason('');
        setModalResult(null);
    };

    const closeModal = useCallback((wasSuccess?: boolean) => {
        setActiveModal(null);
        setModalAmount('');
        setModalReason('');
        setModalResult(null);
        setModalLoading(false);
        if (wasSuccess) loadData();
    }, []);

    useEffect(() => {
        if (!activeModal) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeModal(modalResult?.type === 'success');
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [activeModal, closeModal, modalResult]);

    const handleModalSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!userId || !activeModal) return;

        const amount = parseFloat(modalAmount);
        if (isNaN(amount) || amount <= 0) {
            setModalResult({ type: 'error', message: 'Please enter a valid positive amount.' });
            return;
        }

        setModalLoading(true);
        try {
            if (activeModal === 'recharge') {
                const updatedUser = await AdminService.rechargeUserCredits(userId, amount, modalReason || undefined) as UserDetail & { message?: string };
                setModalResult({
                    type: 'success',
                    message: `Successfully added ${amount} credits to ${user?.email}. New balance: ${updatedUser.aiCreditsBalance}`,
                });
            } else {
                const updatedUser = await AdminService.deductUserCredits(userId, amount, modalReason || undefined) as UserDetail & { message?: string };
                setModalResult({
                    type: 'success',
                    message: `Successfully deducted ${amount} credits from ${user?.email}. New balance: ${updatedUser.aiCreditsBalance}`,
                });
            }
        } catch (err) {
            setModalResult({
                type: 'error',
                message: err instanceof Error ? err.message : `${activeModal === 'recharge' ? 'Recharge' : 'Deduction'} failed. Please try again.`,
            });
        } finally {
            setModalLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className={styles.centered}>
                <Spinner size="lg" />
                <p>Loading user details...</p>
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

    const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || '—';

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <button className={styles.backBtn} onClick={() => navigate('/admin/users')}>
                    <ArrowLeft size={18} />
                    Back to Users
                </button>
                <h1 className={styles.pageTitle}>User Detail</h1>
            </div>

            {/* User Info Card */}
            <div className={styles.infoCard}>
                <div className={styles.infoCardInner}>
                    <div className={styles.infoCardLeft}>
                        <div className={styles.avatarCircle}>
                            <Wallet size={24} />
                        </div>
                        <div className={styles.infoText}>
                            <span className={styles.userEmail}>{user?.email ?? userId}</span>
                            <span className={styles.userName}>{fullName}</span>
                            <span className={styles.creditsLabel}>Credits Balance</span>
                            <span className={styles.creditsValue}>{user?.aiCreditsBalance ?? 0}</span>
                        </div>
                    </div>
                    <div className={styles.infoCardActions}>
                        <Button variant="primary" onClick={() => openModal('recharge')}>
                            Recharge
                        </Button>
                        <Button variant="danger" onClick={() => openModal('deduct')}>
                            Deduct
                        </Button>
                    </div>
                </div>
            </div>

            {/* Recharge / Deduct Modal */}
            {activeModal && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => closeModal(modalResult?.type === 'success')}
                >
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        {modalResult ? (
                            <div className={styles.resultScreen}>
                                <div className={modalResult.type === 'success' ? styles.resultIconSuccess : styles.resultIconError}>
                                    {modalResult.type === 'success'
                                        ? <CheckCircle size={40} strokeWidth={1.5} />
                                        : <XCircle size={40} strokeWidth={1.5} />}
                                </div>
                                <h3 className={styles.resultTitle}>
                                    {modalResult.type === 'success' ? 'All done!' : 'Something went wrong'}
                                </h3>
                                <p className={styles.resultMessage}>{modalResult.message}</p>
                                <div className={styles.resultActions}>
                                    {modalResult.type === 'error' && (
                                        <Button
                                            variant="outline"
                                            leftIcon={<RotateCcw size={15} />}
                                            onClick={() => setModalResult(null)}
                                        >
                                            Try Again
                                        </Button>
                                    )}
                                    <Button
                                        variant="primary"
                                        onClick={() => closeModal(modalResult.type === 'success')}
                                    >
                                        {modalResult.type === 'success' ? 'Close' : 'Dismiss'}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className={styles.modalHeader}>
                                    <h2 className={styles.modalTitle}>
                                        {activeModal === 'recharge' ? 'Add Credits' : 'Deduct Credits'}
                                    </h2>
                                    <button
                                        className={styles.closeBtn}
                                        onClick={() => closeModal(false)}
                                        aria-label="Close"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                                <form className={styles.form} onSubmit={handleModalSubmit}>
                                    <div className={styles.field}>
                                        <label className={styles.label} htmlFor="modal-amount">
                                            Amount
                                        </label>
                                        <input
                                            id="modal-amount"
                                            type="number"
                                            className={styles.input}
                                            placeholder="e.g. 100"
                                            min="0"
                                            step="any"
                                            value={modalAmount}
                                            onChange={(e) => setModalAmount(e.target.value)}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <label className={styles.label} htmlFor="modal-reason">
                                            Reason <span className={styles.optional}>(optional)</span>
                                        </label>
                                        <input
                                            id="modal-reason"
                                            type="text"
                                            className={styles.input}
                                            placeholder={activeModal === 'recharge' ? 'e.g. Manual top-up' : 'e.g. Correction'}
                                            value={modalReason}
                                            onChange={(e) => setModalReason(e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.formActions}>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => closeModal(false)}
                                            isDisabled={modalLoading}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            variant={activeModal === 'recharge' ? 'primary' : 'danger'}
                                            isLoading={modalLoading}
                                            isDisabled={modalLoading}
                                        >
                                            {activeModal === 'recharge' ? 'Add Credits' : 'Deduct Credits'}
                                        </Button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Wallet Transaction History */}
            <div className={styles.historyCard}>
                <h2 className={styles.historyTitle}>Wallet Transaction History</h2>
                {transactions.length === 0 ? (
                    <p className={styles.empty}>No transactions found.</p>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Type</th>
                                    <th>Amount</th>
                                    <th>Before</th>
                                    <th>After</th>
                                    <th>Reason</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx) => (
                                    <tr key={tx.id}>
                                        <td>
                                            <span className={`${styles.typeBadge} ${getBadgeClass(tx.transactionType)}`}>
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
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

AdminUserDetailPage.displayName = 'AdminUserDetailPage';
