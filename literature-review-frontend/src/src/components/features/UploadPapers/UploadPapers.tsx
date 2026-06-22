// components/features/UploadPapers/UploadPapers.tsx
import React, { useState, useRef } from 'react';
import { Upload, X, AlertCircle, Download, FileSpreadsheet, CheckCircle } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { usePapers } from '../../../hooks/usePapers';
import styles from './UploadPapers.module.css';

interface UploadPapersProps {
    projectId: string;
    onSuccess: (count?: number) => void;
    onCancel: () => void;
}

type UploadMode = 'manual' | 'bulk';

export const UploadPapers: React.FC<UploadPapersProps> = ({ projectId, onSuccess, onCancel }) => {
    // const { uploadPapers } = usePapers(projectId); // validation logic moved to service or keep for bulk later
    // Ignoring unused var warning for now by commenting out, or use it if needed for bulk. 
    // Actually, let's just keep the hook call if we plan to use it for bulk later, but to fix lint, I will comment it out fully if not used.
    // For now, removing the unused destructuring to silence lint.
    usePapers(projectId);

    const [mode, setMode] = useState<UploadMode>('manual');
    const [manualData, setManualData] = useState({
        paperTitle: '',
        paperAbstract: '',
        paperDownloadLink: ''
    });
    // Removed direct files state as it's no longer used for manual entry
    const [bulkFile, setBulkFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const bulkInputRef = useRef<HTMLInputElement>(null);

    const handleManualChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setManualData(prev => ({ ...prev, [name]: value }));
    };

    const handleBulkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.name.endsWith('.csv') || file.type === 'text/csv' || file.name.endsWith('.xlsx')) {
                setBulkFile(file);
                setError(null);
            } else {
                setError('Invalid file type. Please upload a CSV or Excel file.');
            }
        }
    };



    const removeBulkFile = () => {
        setBulkFile(null);
    };

    const downloadTemplate = async () => {
        try {
            const { PapersService } = await import('../../../services/papers.service');
            const blob = await PapersService.downloadTemplate();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "bulk_upload_template.csv");
            document.body.appendChild(link);
            link.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(link);
        } catch (err) {
            console.error('Failed to download template', err);
            setError('Failed to download template. Please try again.');
        }
    };

    const [addedCount, setAddedCount] = useState<number>(0);

    const handleUpload = async () => {
        if (mode === 'manual') {
            if (!manualData.paperTitle || !manualData.paperAbstract || !manualData.paperDownloadLink) {
                setError('All fields are required.');
                return;
            }
        }
        if (mode === 'bulk' && !bulkFile) return;

        setIsUploading(true);
        setError(null);

        try {
            if (mode === 'manual') {
                const { PapersService } = await import('../../../services/papers.service');
                const response = await PapersService.createPaper(projectId, manualData);
                setSuccessMessage(response.message || 'Paper added successfully');
                setAddedCount(1); // Manual adds 1

                // Clear form
                setManualData({
                    paperTitle: '',
                    paperAbstract: '',
                    paperDownloadLink: ''
                });
            } else {
                const { PapersService } = await import('../../../services/papers.service');
                if (!bulkFile) throw new Error('No file selected');

                const response = await PapersService.bulkUploadCsv(projectId, bulkFile);
                setSuccessMessage(response.message);
                setAddedCount(response.processedCount || 0);
            }

            // Don't close immediately, let user see message
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Upload failed');
        } finally {
            setIsUploading(false);
        }
    };

    const handleClose = () => {
        onSuccess(addedCount); // Close and refresh with count
    };

    const handleAddMore = () => {
        setSuccessMessage(null);
        setAddedCount(0);
        setManualData({
            paperTitle: '',
            paperAbstract: '',
            paperDownloadLink: ''
        });
        setBulkFile(null);
    };

    if (successMessage) {
        return (
            <div className={styles.container}>
                <div className={styles.successView}>
                    <div className={styles.successIconWrapper}>
                        <CheckCircle size={48} className={styles.successIconMain} />
                    </div>
                    <h3>Paper Added Successfully!</h3>
                    <p className={styles.successMessage}>{successMessage}</p>

                    <div className={styles.successActions}>
                        <Button variant="outline" onClick={handleClose}>
                            Close
                        </Button>
                        <Button variant="primary" onClick={handleAddMore}>
                            Add More
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.tabs}>
                <button
                    className={`${styles.tab} ${mode === 'manual' ? styles.active : ''}`}
                    onClick={() => setMode('manual')}
                    disabled={isUploading}
                >
                    Manual Entry
                </button>
                <button
                    className={`${styles.tab} ${mode === 'bulk' ? styles.active : ''}`}
                    onClick={() => setMode('bulk')}
                    disabled={isUploading}
                >
                    Bulk Import (CSV)
                </button>
            </div>

            {mode === 'manual' ? (
                // Manual Entry Mode
                <div className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="paperTitle">Paper Title *</label>
                        <input
                            type="text"
                            id="paperTitle"
                            name="paperTitle"
                            value={manualData.paperTitle}
                            onChange={handleManualChange}
                            placeholder="e.g. Deep Learning for NLP"
                            className={styles.input}
                            disabled={isUploading}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label htmlFor="paperAbstract">Abstract *</label>
                        <textarea
                            id="paperAbstract"
                            name="paperAbstract"
                            value={manualData.paperAbstract}
                            onChange={handleManualChange}
                            placeholder="Enter paper abstract..."
                            className={styles.textarea}
                            rows={5}
                            disabled={isUploading}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label htmlFor="paperDownloadLink">PDF / Download Link *</label>
                        <input
                            type="url"
                            id="paperDownloadLink"
                            name="paperDownloadLink"
                            value={manualData.paperDownloadLink}
                            onChange={handleManualChange}
                            placeholder="https://arxiv.org/pdf/..."
                            className={styles.input}
                            disabled={isUploading}
                        />
                    </div>
                </div>
            ) : (
                // Bulk Upload Mode
                <>
                    <div className={styles.templateSection}>
                        <div className={styles.templateInfo}>
                            <h4>Step 1: Download Template</h4>
                            <p>Use our CSV template to structure your paper data.</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={downloadTemplate} leftIcon={<Download size={14} />}>
                            Download CSV
                        </Button>
                    </div>

                    <div className={styles.dropzone} onClick={() => bulkInputRef.current?.click()}>
                        {bulkFile ? (
                            <FileSpreadsheet size={32} className={styles.uploadIcon} style={{ color: '#2563eb' }} />
                        ) : (
                            <Upload size={32} className={styles.uploadIcon} />
                        )}
                        <h3>{bulkFile ? 'File Selected' : 'Step 2: Upload CSV'}</h3>
                        <p>{bulkFile ? bulkFile.name : 'Click to upload your filled CSV template'}</p>
                        <input
                            type="file"
                            ref={bulkInputRef}
                            onChange={handleBulkFileChange}
                            accept=".csv, .xlsx"
                            className={styles.hiddenInput}
                        />
                    </div>

                    {bulkFile && (
                        <div className={styles.fileList}>
                            <div className={styles.fileItem}>
                                <FileSpreadsheet size={16} className={styles.fileIcon} />
                                <span className={styles.fileName}>{bulkFile.name}</span>
                                <button onClick={removeBulkFile} className={styles.removeBtn}>
                                    <X size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {successMessage && (
                <div className={styles.success}>
                    <AlertCircle size={16} />
                    <span>{successMessage}</span>
                </div>
            )}

            {error && (
                <div className={styles.error}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            )}

            <div className={styles.actions}>
                <Button variant="outline" onClick={onCancel} isDisabled={isUploading}>
                    Cancel
                </Button>
                {successMessage ? (
                    <Button variant="primary" onClick={handleClose}>
                        Close & Refresh
                    </Button>
                ) : (
                    <Button
                        variant="primary"
                        onClick={handleUpload}
                        isDisabled={(mode === 'manual' ? false : !bulkFile) || isUploading}
                        isLoading={isUploading}
                    >
                        {isUploading ? 'Uploading...' : 'Upload'}
                    </Button>
                )}
            </div>
        </div>
    );
};
