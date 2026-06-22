// pages/admin/SystemConfigPage/AdminSystemConfigPage.tsx
import React, { useEffect, useCallback, useState } from 'react';
import { Zap, Gift, History, X, CheckCircle, XCircle, RotateCcw, Pencil } from 'lucide-react';
import { AdminService, type SystemConfig } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminSystemConfigPage.module.css';

interface MultiplierHistoryEntry {
    id: string;
    usdToCreditsMultiplier: number;
    description: string | null;
    updatedBy: string | null;
    effectiveFrom: string;
    effectiveTo: string | null;
    isActive: boolean;
}

interface DefaultCreditsHistoryEntry {
    id: string;
    defaultCredits: number;
    description: string | null;
    updatedBy: string | null;
    effectiveFrom: string;
    effectiveTo: string | null;
    isActive: boolean;
}

const formatDateTime = (iso: string): string => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

export const AdminSystemConfigPage: React.FC = () => {
    const [config, setConfig] = useState<SystemConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [multiplierHistory, setMultiplierHistory] = useState<MultiplierHistoryEntry[]>([]);
    const [multiplierHistoryLoading, setMultiplierHistoryLoading] = useState(false);

    const [creditsHistory, setCreditsHistory] = useState<DefaultCreditsHistoryEntry[]>([]);
    const [creditsHistoryLoading, setCreditsHistoryLoading] = useState(false);

    const [activeModal, setActiveModal] = useState<null | 'multiplier' | 'credits'>(null);
    const [modalValue, setModalValue] = useState('');
    const [modalDesc, setModalDesc] = useState('');
    const [modalLoading, setModalLoading] = useState(false);
    const [modalResult, setModalResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const loadConfig = async () => {
        setIsLoading(true);
        setError('');
        try {
            const data = await AdminService.getSystemConfig();
            setConfig(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load system config');
        } finally {
            setIsLoading(false);
        }
    };

    const loadMultiplierHistory = async () => {
        setMultiplierHistoryLoading(true);
        try {
            const data = await AdminService.getCreditsMultiplierHistory();
            setMultiplierHistory((data as MultiplierHistoryEntry[]) ?? []);
        } catch {
            // silently fail — history is secondary
        } finally {
            setMultiplierHistoryLoading(false);
        }
    };

    const loadCreditsHistory = async () => {
        setCreditsHistoryLoading(true);
        try {
            const data = await AdminService.getDefaultCreditsHistory();
            setCreditsHistory((data as DefaultCreditsHistoryEntry[]) ?? []);
        } catch {
            // silently fail
        } finally {
            setCreditsHistoryLoading(false);
        }
    };

    useEffect(() => {
        loadConfig();
        loadMultiplierHistory();
        loadCreditsHistory();
    }, []);

    const openModal = (type: 'multiplier' | 'credits') => {
        setModalResult(null);
        setModalDesc('');
        if (type === 'multiplier') {
            setModalValue(config ? String(config.usdToCreditsMultiplier) : '');
        } else {
            setModalValue(config ? String(config.defaultCreditsForNewUsers) : '');
        }
        setActiveModal(type);
    };

    const closeModal = useCallback((wasSuccess?: boolean) => {
        setActiveModal(null);
        setModalValue('');
        setModalDesc('');
        setModalResult(null);
        setModalLoading(false);
        if (wasSuccess) {
            loadConfig();
            loadMultiplierHistory();
            loadCreditsHistory();
        }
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
        const val = parseFloat(modalValue);
        if (isNaN(val) || val <= 0 || !modalDesc.trim()) return;
        setModalLoading(true);
        try {
            if (activeModal === 'multiplier') {
                await AdminService.updateCreditsMultiplier({
                    multiplier: val,
                    description: modalDesc.trim(),
                });
                setModalResult({
                    type: 'success',
                    message: `Credits multiplier updated to ${val}. 1 USD now equals ${val} AI Credits.`,
                });
            } else {
                await AdminService.updateDefaultCredits({
                    credits: val,
                    description: modalDesc.trim(),
                });
                setModalResult({
                    type: 'success',
                    message: `Default credits updated to ${val}. New users will receive ${val} credits on signup.`,
                });
            }
        } catch (err) {
            setModalResult({
                type: 'error',
                message: err instanceof Error ? err.message : 'Update failed. Please try again.',
            });
        } finally {
            setModalLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className={styles.centered}>
                <Spinner size="lg" />
                <p>Loading system config...</p>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>System Configuration</h1>
                    <p className={styles.pageSubtitle}>Manage global credit multiplier and default credit values</p>
                </div>
            </div>

            {error && (
                <div className={styles.errorBox} role="alert">{error}</div>
            )}

            {/* Shared Modal */}
            {activeModal && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => closeModal(modalResult?.type === 'success')}
                >
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        {modalResult ? (
                            /* ── Result Screen ── */
                            <div className={styles.resultScreen}>
                                <div className={modalResult.type === 'success' ? styles.resultIconSuccess : styles.resultIconError}>
                                    {modalResult.type === 'success'
                                        ? <CheckCircle size={40} strokeWidth={1.5} />
                                        : <XCircle size={40} strokeWidth={1.5} />}
                                </div>
                                <h3 className={styles.resultTitle}>
                                    {modalResult.type === 'success' ? 'Updated!' : 'Something went wrong'}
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
                                    <h2 className={styles.formTitle}>
                                        {activeModal === 'multiplier'
                                            ? 'Update Credits Multiplier'
                                            : 'Update Default Credits'}
                                    </h2>
                                    <button
                                        className={styles.closeBtn}
                                        onClick={() => closeModal(false)}
                                        aria-label="Close"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                                <p className={styles.modalHint}>
                                    {activeModal === 'multiplier'
                                        ? 'Set the conversion rate for USD to AI Credits. For example, a multiplier of 1000 means 1 USD = 1000 credits.'
                                        : 'Set the number of AI Credits granted to every new user upon account registration.'}
                                </p>
                                <form className={styles.form} onSubmit={handleModalSubmit}>
                                    <div className={styles.field}>
                                        <label className={styles.label}>
                                            {activeModal === 'multiplier' ? 'New Multiplier' : 'New Default Credits'}
                                        </label>
                                        <input
                                            type="number"
                                            className={styles.input}
                                            placeholder={activeModal === 'multiplier' ? 'e.g. 1000' : 'e.g. 500'}
                                            min="0"
                                            step="any"
                                            value={modalValue}
                                            onChange={(e) => setModalValue(e.target.value)}
                                            required
                                            autoFocus
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <label className={styles.label}>
                                            Description
                                        </label>
                                        <input
                                            type="text"
                                            className={styles.input}
                                            placeholder="Reason for this change"
                                            value={modalDesc}
                                            onChange={(e) => setModalDesc(e.target.value)}
                                            required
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
                                            variant="primary"
                                            isLoading={modalLoading}
                                            isDisabled={modalLoading}
                                        >
                                            Save Changes
                                        </Button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}

            <div className={styles.sectionsGrid}>
                {/* ── Credits Multiplier Card ── */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div className={styles.sectionIconWrapper}>
                            <Zap size={18} />
                        </div>
                        <div className={styles.sectionHeaderText}>
                            <h2 className={styles.sectionTitle}>Credits Multiplier</h2>
                            <p className={styles.sectionSubtitle}>USD → Credits conversion rate</p>
                        </div>
                        <Button
                            variant="outline"
                            leftIcon={<Pencil size={14} />}
                            onClick={() => openModal('multiplier')}
                        >
                            Update
                        </Button>
                    </div>

                    <div className={styles.currentValue}>
                        <span className={styles.currentLabel}>Current Rate</span>
                        <div className={styles.currentValueRow}>
                            <span className={styles.currentNumber}>
                                {config?.usdToCreditsMultiplier ?? '—'}
                            </span>
                            <span className={styles.currentUnit}>credits / USD</span>
                        </div>
                    </div>

                    {/* History */}
                    <div className={styles.historySection}>
                        <div className={styles.historyHeader}>
                            <History size={14} />
                            <span className={styles.historyLabel}>Change History</span>
                        </div>
                        {multiplierHistoryLoading ? (
                            <div className={styles.historyLoading}><Spinner size="sm" /></div>
                        ) : multiplierHistory.length === 0 ? (
                            <p className={styles.historyEmpty}>No history available.</p>
                        ) : (
                            <div className={styles.historyTableWrapper}>
                                <table className={styles.historyTable}>
                                    <thead>
                                        <tr>
                                            <th>Value</th>
                                            <th>Status</th>
                                            <th>Description</th>
                                            <th>Effective From</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {multiplierHistory.map((entry) => (
                                            <tr key={entry.id}>
                                                <td className={styles.historyValue}>{entry.usdToCreditsMultiplier}</td>
                                                <td>
                                                    {entry.isActive
                                                        ? <span className={styles.activeBadge}>Active</span>
                                                        : <span className={styles.expiredBadge}>Expired</span>}
                                                </td>
                                                <td>{entry.description ?? '—'}</td>
                                                <td className={styles.historyDate}>{formatDateTime(entry.effectiveFrom)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Default Credits Card ── */}
                <div className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <div className={styles.sectionIconWrapper}>
                            <Gift size={18} />
                        </div>
                        <div className={styles.sectionHeaderText}>
                            <h2 className={styles.sectionTitle}>Default Credits</h2>
                            <p className={styles.sectionSubtitle}>Credits granted to new users on registration</p>
                        </div>
                        <Button
                            variant="outline"
                            leftIcon={<Pencil size={14} />}
                            onClick={() => openModal('credits')}
                        >
                            Update
                        </Button>
                    </div>

                    <div className={styles.currentValue}>
                        <span className={styles.currentLabel}>Current Amount</span>
                        <div className={styles.currentValueRow}>
                            <span className={styles.currentNumber}>
                                {config?.defaultCreditsForNewUsers ?? '—'}
                            </span>
                            <span className={styles.currentUnit}>credits / new user</span>
                        </div>
                    </div>

                    {/* History */}
                    <div className={styles.historySection}>
                        <div className={styles.historyHeader}>
                            <History size={14} />
                            <span className={styles.historyLabel}>Change History</span>
                        </div>
                        {creditsHistoryLoading ? (
                            <div className={styles.historyLoading}><Spinner size="sm" /></div>
                        ) : creditsHistory.length === 0 ? (
                            <p className={styles.historyEmpty}>No history available.</p>
                        ) : (
                            <div className={styles.historyTableWrapper}>
                                <table className={styles.historyTable}>
                                    <thead>
                                        <tr>
                                            <th>Value</th>
                                            <th>Status</th>
                                            <th>Description</th>
                                            <th>Effective From</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {creditsHistory.map((entry) => (
                                            <tr key={entry.id}>
                                                <td className={styles.historyValue}>{entry.defaultCredits}</td>
                                                <td>
                                                    {entry.isActive
                                                        ? <span className={styles.activeBadge}>Active</span>
                                                        : <span className={styles.expiredBadge}>Expired</span>}
                                                </td>
                                                <td>{entry.description ?? '—'}</td>
                                                <td className={styles.historyDate}>{formatDateTime(entry.effectiveFrom)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

AdminSystemConfigPage.displayName = 'AdminSystemConfigPage';
