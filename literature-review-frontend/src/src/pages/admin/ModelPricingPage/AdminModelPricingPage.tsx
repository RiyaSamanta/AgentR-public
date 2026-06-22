// pages/admin/ModelPricingPage/AdminModelPricingPage.tsx
import React, { useEffect, useCallback, useRef, useState } from 'react';
import { Plus, Pencil, Trash2, X, CheckCircle, XCircle, ChevronDown, RotateCcw, Copy, Check, AlertTriangle } from 'lucide-react';
import { AdminService, type ModelPricing, type ModelPricingCreateData } from '../../../services/admin.service';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminModelPricingPage.module.css';

interface PriceFormState {
    modelName: string;
    provider: string;
    pricingTier: string;
    inputUsdPricePerMillionTokens: string;
    outputUsdPricePerMillionTokens: string;
    cachedInputUsdPricePerMillionTokens: string;
}

const formatDateTime = (iso: string): string => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

const EMPTY_FORM: PriceFormState = {
    modelName: '',
    provider: '',
    pricingTier: '',
    inputUsdPricePerMillionTokens: '',
    outputUsdPricePerMillionTokens: '',
    cachedInputUsdPricePerMillionTokens: '',
};

const CopyCell: React.FC<{ value: string }> = ({ value }) => {
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(value).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    };
    return (
        <div className={styles.copyCell}>
            <span className={styles.emailText}>{value}</span>
            <button className={`${styles.copyBtn} ${copied ? styles.copyBtnDone : ''}`} onClick={copy}>
                {copied ? <Check size={12} /> : <Copy size={12} />}
            </button>
            <span className={styles.tooltip}>{value}</span>
        </div>
    );
};

export const AdminModelPricingPage: React.FC = () => {
    const [pricing, setPricing] = useState<ModelPricing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<PriceFormState>({ ...EMPTY_FORM });
    const [formError, setFormError] = useState('');
    const [formResult, setFormResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [formLoading, setFormLoading] = useState(false);

    const [deleteTarget, setDeleteTarget] = useState<ModelPricing | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteResult, setDeleteResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const [tierOpen, setTierOpen] = useState(false);
    const tierRef = useRef<HTMLDivElement>(null);

    const TIERS = ['standard', 'batch', 'flex', 'priority'] as const;

    useEffect(() => {
        if (!tierOpen) return;
        const handler = (e: MouseEvent) => {
            if (tierRef.current && !tierRef.current.contains(e.target as Node)) {
                setTierOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [tierOpen]);

    const load = async () => {
        setIsLoading(true);
        setError('');
        try {
            const data = await AdminService.getModelPricing();
            setPricing(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load model pricing');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const openAddForm = () => {
        setEditingId(null);
        setFormData({ ...EMPTY_FORM });
        setFormError('');
        setSuccessMsg('');
        setShowForm(true);
    };

    const openEditForm = (item: ModelPricing) => {
        setEditingId(item.id);
        setFormData({
            modelName: item.modelName,
            provider: item.provider,
            pricingTier: item.pricingTier,
            inputUsdPricePerMillionTokens: item.inputUsdPricePerMillionTokens.toString(),
            outputUsdPricePerMillionTokens: item.outputUsdPricePerMillionTokens.toString(),
            cachedInputUsdPricePerMillionTokens: item.cachedInputUsdPricePerMillionTokens.toString(),
        });
        setFormError('');
        setSuccessMsg('');
        setShowForm(true);
    };

    const closeForm = useCallback((wasSuccess?: boolean) => {
        setShowForm(false);
        setEditingId(null);
        setFormData({ ...EMPTY_FORM });
        setFormError('');
        setFormResult(null);
        if (wasSuccess) load();
    }, []);

    useEffect(() => {
        if (!showForm) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeForm(formResult?.type === 'success'); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [showForm, closeForm]);

    const closeDeleteModal = useCallback((wasSuccess?: boolean) => {
        setDeleteTarget(null);
        setDeleteResult(null);
        setDeleteLoading(false);
        if (wasSuccess) load();
    }, []);

    useEffect(() => {
        if (!deleteTarget) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDeleteModal(deleteResult?.type === 'success'); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [deleteTarget, deleteResult, closeDeleteModal]);

    const handleFormChange = (field: keyof PriceFormState, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError('');
        setFormLoading(true);
        try {
            const payload: ModelPricingCreateData = {
                modelName: formData.modelName,
                provider: formData.provider,
                pricingTier: formData.pricingTier,
                inputUsdPricePerMillionTokens: parseFloat(formData.inputUsdPricePerMillionTokens) || 0,
                outputUsdPricePerMillionTokens: parseFloat(formData.outputUsdPricePerMillionTokens) || 0,
                cachedInputUsdPricePerMillionTokens: parseFloat(formData.cachedInputUsdPricePerMillionTokens) || 0,
            };
            if (editingId) {
                await AdminService.updateModelPricing(editingId, payload);
                setFormResult({ type: 'success', message: 'Pricing entry updated successfully.' });
            } else {
                await AdminService.createModelPricing(payload);
                setFormResult({ type: 'success', message: 'New pricing entry created successfully.' });
            }
        } catch (err) {
            setFormResult({ type: 'error', message: err instanceof Error ? err.message : 'Failed to save pricing. Please try again.' });
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = (item: ModelPricing) => {
        setDeleteTarget(item);
        setDeleteResult(null);
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleteLoading(true);
        try {
            await AdminService.deleteModelPricing(deleteTarget.id);
            setDeleteResult({ type: 'success', message: `"${deleteTarget.modelName}" pricing has been deactivated successfully.` });
        } catch (err) {
            setDeleteResult({ type: 'error', message: err instanceof Error ? err.message : 'Failed to delete pricing. Please try again.' });
        } finally {
            setDeleteLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className={styles.centered}>
                <Spinner size="lg" />
                <p>Loading model pricing...</p>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Model Pricing</h1>
                    <p className={styles.pageSubtitle}>Manage LLM model pricing tiers</p>
                </div>
                <Button variant="primary" leftIcon={<Plus size={18} />} onClick={openAddForm}>
                    Add Pricing
                </Button>
            </div>

            {error && (
                <div className={styles.errorBox} role="alert">{error}</div>
            )}
            {successMsg && !showForm && (
                <div className={styles.successBox} role="status">
                    <CheckCircle size={16} /> {successMsg}
                </div>
            )}

            {/* Modal */}
            {showForm && (
                <div className={styles.modalOverlay} onClick={() => closeForm(formResult?.type === 'success')}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        {formResult ? (
                            /* ── Result Screen ── */
                            <div className={styles.resultScreen}>
                                <div className={formResult.type === 'success' ? styles.resultIconSuccess : styles.resultIconError}>
                                    {formResult.type === 'success'
                                        ? <CheckCircle size={40} strokeWidth={1.5} />
                                        : <XCircle size={40} strokeWidth={1.5} />}
                                </div>
                                <h3 className={styles.resultTitle}>
                                    {formResult.type === 'success' ? 'All done!' : 'Something went wrong'}
                                </h3>
                                <p className={styles.resultMessage}>{formResult.message}</p>
                                <div className={styles.resultActions}>
                                    {formResult.type === 'error' && (
                                        <Button
                                            variant="outline"
                                            leftIcon={<RotateCcw size={15} />}
                                            onClick={() => { setFormResult(null); setFormError(''); }}
                                        >
                                            Try Again
                                        </Button>
                                    )}
                                    <Button variant="primary" onClick={() => closeForm(formResult.type === 'success')}>
                                        {formResult.type === 'success' ? 'Close' : 'Dismiss'}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                        <>
                        <div className={styles.modalHeader}>
                            <h2 className={styles.formTitle}>
                                {editingId ? 'Edit Pricing Entry' : 'Add New Pricing Entry'}
                            </h2>
                            <button className={styles.closeBtn} onClick={() => closeForm(false)} aria-label="Close">
                                <X size={18} />
                            </button>
                        </div>
                        {formError && (
                            <div className={styles.modalErrorBox} role="alert">{formError}</div>
                        )}
                        <form className={styles.form} onSubmit={handleFormSubmit}>
                            {/* Row 1: Model Name + Provider */}
                            <div className={styles.formRow2}>
                                <div className={styles.field}>
                                    <label className={styles.label}>Model Name</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        placeholder="e.g. gpt-4o"
                                        value={formData.modelName}
                                        onChange={(e) => handleFormChange('modelName', e.target.value)}
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.label}>Provider</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        placeholder="e.g. openai"
                                        value={formData.provider}
                                        onChange={(e) => handleFormChange('provider', e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Row 2: Pricing Tier (half width) */}
                            <div className={styles.formRow2}>
                                <div className={styles.field} ref={tierRef}>
                                    <label className={styles.label}>Pricing Tier</label>
                                    <div className={styles.customSelect}>
                                        <button
                                            type="button"
                                            className={`${styles.customSelectTrigger} ${!formData.pricingTier ? styles.placeholder : ''}`}
                                            onClick={() => setTierOpen((o) => !o)}
                                        >
                                            <span>{formData.pricingTier ? formData.pricingTier.charAt(0).toUpperCase() + formData.pricingTier.slice(1) : 'Select tier'}</span>
                                            <ChevronDown size={14} className={`${styles.chevronIcon} ${tierOpen ? styles.chevronOpen : ''}`} />
                                        </button>
                                        {tierOpen && (
                                            <ul className={styles.customSelectList}>
                                                {TIERS.map((tier) => (
                                                    <li
                                                        key={tier}
                                                        className={`${styles.customSelectOption} ${formData.pricingTier === tier ? styles.customSelectOptionActive : ''}`}
                                                        onClick={() => { handleFormChange('pricingTier', tier); setTierOpen(false); }}
                                                    >
                                                        {tier.charAt(0).toUpperCase() + tier.slice(1)}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                    {/* hidden input to satisfy required validation */}
                                    <input type="text" required value={formData.pricingTier} onChange={() => {}} style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 0, height: 0 }} />
                                </div>
                                <div className={styles.field} />
                            </div>

                            {/* Divider */}
                            <div className={styles.divider}>
                                <span>Pricing (USD per 1M tokens)</span>
                            </div>

                            {/* Row 3: Three prices */}
                            <div className={styles.formRow3}>
                                <div className={styles.field}>
                                    <label className={styles.label}>Input</label>
                                    <div className={styles.inputPrefix}>
                                        <span className={styles.prefix}>$</span>
                                        <input
                                            type="number"
                                            className={styles.inputWithPrefix}
                                            placeholder="0.00"
                                            min="0"
                                            step="0.0001"
                                            value={formData.inputUsdPricePerMillionTokens}
                                            onChange={(e) => handleFormChange('inputUsdPricePerMillionTokens', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.label}>Output</label>
                                    <div className={styles.inputPrefix}>
                                        <span className={styles.prefix}>$</span>
                                        <input
                                            type="number"
                                            className={styles.inputWithPrefix}
                                            placeholder="0.00"
                                            min="0"
                                            step="0.0001"
                                            value={formData.outputUsdPricePerMillionTokens}
                                            onChange={(e) => handleFormChange('outputUsdPricePerMillionTokens', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.label}>Cached Input</label>
                                    <div className={styles.inputPrefix}>
                                        <span className={styles.prefix}>$</span>
                                        <input
                                            type="number"
                                            className={styles.inputWithPrefix}
                                            placeholder="0.00"
                                            min="0"
                                            step="0.0001"
                                            value={formData.cachedInputUsdPricePerMillionTokens}
                                            onChange={(e) => handleFormChange('cachedInputUsdPricePerMillionTokens', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className={styles.formActions}>
                                <Button type="button" variant="outline" onClick={closeForm} isDisabled={formLoading}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="primary" isLoading={formLoading} isDisabled={formLoading}>
                                    {editingId ? 'Save Changes' : 'Create Pricing'}
                                </Button>
                            </div>
                        </form>
                        </>
                        )}
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div className={styles.modalOverlay} onClick={() => closeDeleteModal(deleteResult?.type === 'success')}>
                    <div className={`${styles.modal} ${styles.deleteModal}`} onClick={(e) => e.stopPropagation()}>
                        {deleteResult ? (
                            <div className={styles.resultScreen}>
                                <div className={deleteResult.type === 'success' ? styles.resultIconSuccess : styles.resultIconError}>
                                    {deleteResult.type === 'success'
                                        ? <CheckCircle size={40} strokeWidth={1.5} />
                                        : <XCircle size={40} strokeWidth={1.5} />}
                                </div>
                                <h3 className={styles.resultTitle}>
                                    {deleteResult.type === 'success' ? 'Deleted' : 'Something went wrong'}
                                </h3>
                                <p className={styles.resultMessage}>{deleteResult.message}</p>
                                <div className={styles.resultActions}>
                                    {deleteResult.type === 'error' && (
                                        <Button variant="outline" leftIcon={<RotateCcw size={15} />} onClick={() => setDeleteResult(null)}>
                                            Try Again
                                        </Button>
                                    )}
                                    <Button variant="primary" onClick={() => closeDeleteModal(deleteResult.type === 'success')}>
                                        {deleteResult.type === 'success' ? 'Close' : 'Dismiss'}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div className={styles.deleteConfirm}>
                                <div className={styles.deleteModalHeader}>
                                    <div className={styles.deleteWarningIcon}>
                                        <AlertTriangle size={32} strokeWidth={1.5} />
                                    </div>
                                    <button className={styles.closeBtn} onClick={() => closeDeleteModal(false)} aria-label="Close">
                                        <X size={18} />
                                    </button>
                                </div>
                                <h3 className={styles.deleteTitle}>Delete Pricing Entry?</h3>
                                <p className={styles.deleteSubtitle}>
                                    You are about to deactivate the pricing for:
                                </p>
                                <div className={styles.deleteTargetCard}>
                                    <span className={styles.deleteModelName}>{deleteTarget.modelName}</span>
                                    <span className={styles.deleteMeta}>
                                        {deleteTarget.provider} · <span className={styles.tierBadge}>{deleteTarget.pricingTier}</span>
                                    </span>
                                </div>
                                <p className={styles.deleteWarningText}>
                                    This will mark the entry as inactive and it will no longer be used for cost calculations. This action can be reversed by editing the entry.
                                </p>
                                <div className={styles.deleteActions}>
                                    <Button variant="outline" onClick={() => closeDeleteModal(false)} isDisabled={deleteLoading}>
                                        Cancel
                                    </Button>
                                    <Button variant="danger" leftIcon={<Trash2 size={15} />} onClick={confirmDelete} isLoading={deleteLoading} isDisabled={deleteLoading}>
                                        Delete Entry
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Table */}
            {pricing.length === 0 ? (
                <div className={styles.empty}>
                    <p>No pricing entries found. Click "Add Pricing" to create one.</p>
                </div>
            ) : (
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Model Name</th>
                                    <th>Provider</th>
                                    <th>Tier</th>
                                    <th>Input $/M</th>
                                    <th>Output $/M</th>
                                    <th>Cached $/M</th>
                                    <th>Created By</th>
                                    <th>Created At</th>
                                    <th>Last Updated By</th>
                                    <th>Updated At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pricing.map((item) => (
                                    <tr key={item.id}>
                                        <td className={styles.modelNameCell}>{item.modelName}</td>
                                        <td>{item.provider}</td>
                                        <td>
                                            <span className={styles.tierBadge}>{item.pricingTier}</span>
                                        </td>
                                        <td>${item.inputUsdPricePerMillionTokens.toFixed(4)}</td>
                                        <td>${item.outputUsdPricePerMillionTokens.toFixed(4)}</td>
                                        <td>${item.cachedInputUsdPricePerMillionTokens.toFixed(4)}</td>
                                        <td className={styles.auditCell}>
                                            {item.createdByEmail ? <CopyCell value={item.createdByEmail} /> : '—'}
                                        </td>
                                        <td className={styles.auditCell}>
                                            <span className={styles.dateText} title={new Date(item.createdAt).toLocaleString()}>
                                                {formatDateTime(item.createdAt)}
                                            </span>
                                        </td>
                                        <td className={styles.auditCell}>
                                            {item.lastUpdatedByEmail ? <CopyCell value={item.lastUpdatedByEmail} /> : '—'}
                                        </td>
                                        <td className={styles.auditCell}>
                                            <span className={styles.dateText} title={new Date(item.updatedAt).toLocaleString()}>
                                                {formatDateTime(item.updatedAt)}
                                            </span>
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                <button
                                                    className={styles.editBtn}
                                                    onClick={() => openEditForm(item)}
                                                    title="Edit"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    className={styles.deleteBtn}
                                                    onClick={() => handleDelete(item)}
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

AdminModelPricingPage.displayName = 'AdminModelPricingPage';
