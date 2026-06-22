// components/features/PaperList/PaperList.tsx
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ExternalLink, ArrowUp, ArrowDown, Check, ChevronLeft, ChevronRight, ChevronsUpDown, RefreshCw } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { usePapers } from '../../../hooks/usePapers';
import { PapersService, type Paper } from '../../../services/papers.service';
import styles from './PaperList.module.css';
import { usePolling } from '../../../hooks/usePolling';

import { Modal } from '@components/ui/Modal';

interface PaperListProps {
    projectId: string;
    projectName?: string;
    onUpdate?: () => void;
}

export const PaperList: React.FC<PaperListProps> = ({ projectId, projectName, onUpdate }) => {
    const { papers, isLoading, error, fetchPapers, deletePaper } = usePapers(projectId);

    // State
    const [sortConfig, setSortConfig] = useState<{ key: keyof Paper | null; direction: 'asc' | 'desc' }>({
        key: 'createdAt',
        direction: 'desc'
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [paperToDelete, setPaperToDelete] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Initial Fetch
    useEffect(() => {
        fetchPapers();
    }, [fetchPapers]);

    // Poll for status updates
    // Poll for status updates
    const hasProcessing = papers.some(p => p.status === 'processing' || p.status === 'pending');
    usePolling(
        () => fetchPapers(true),
        hasProcessing
    );

    // Handlers
    const handleDeleteClick = (paperId: string) => {
        setPaperToDelete(paperId);
    };

    const handleConfirmDelete = async () => {
        if (!paperToDelete) return;
        try {
            await deletePaper(paperToDelete);
            setPaperToDelete(null);
            setSuccessMessage('Paper deleted successfully');
            if (onUpdate) onUpdate();
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err) {
            alert('Failed to delete paper');
        }
    };

    const handleReInitClick = async (paperId: string) => {
        try {
            await PapersService.reprocessPaper(paperId);
            setSuccessMessage('Paper re-initiated successfully');
            setTimeout(() => setSuccessMessage(null), 3000);
            fetchPapers(true); // Silent refresh
        } catch (err) {
            alert('Failed to re-initiate paper');
        }
    };

    const handleSort = (key: keyof Paper) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // Derived State
    const sortedPapers = useMemo(() => {
        if (!sortConfig.key) return papers;

        return [...papers].sort((a, b) => {
            const aValue = a[sortConfig.key!];
            const bValue = b[sortConfig.key!];

            if (aValue === bValue) return 0;
            if (aValue === undefined || aValue === null) return 1;
            if (bValue === undefined || bValue === null) return -1;

            const comparison = aValue < bValue ? -1 : 1;
            return sortConfig.direction === 'asc' ? comparison : -comparison;
        });
    }, [papers, sortConfig]);

    const totalPages = Math.ceil(sortedPapers.length / pageSize);
    const paginatedPapers = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return sortedPapers.slice(start, start + pageSize);
    }, [sortedPapers, currentPage, pageSize]);

    // Reset page on filter change
    useEffect(() => {
        setCurrentPage(1);
    }, [pageSize, sortConfig]);

    // Render Helpers
    const renderSortIcon = (key: keyof Paper) => {
        if (sortConfig.key === key) {
            return sortConfig.direction === 'asc' ? <ArrowUp size={14} className={styles.activeSortIcon} /> : <ArrowDown size={14} className={styles.activeSortIcon} />;
        }
        return <ChevronsUpDown size={14} className={styles.inactiveSortIcon} />;
    };

    if (isLoading) {
        return (
            <div className={styles.loading}>
                <Spinner size="md" />
                <p>Loading papers...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.error}>
                <p>{error}</p>
                <Button size="sm" onClick={() => fetchPapers()}>Retry</Button>
            </div>
        );
    }

    return (
        <div className={styles.tableContainer}>
            {successMessage && (
                <div style={{
                    padding: 'var(--space-3) var(--space-4)',
                    backgroundColor: 'var(--color-success-50)',
                    color: 'var(--color-success-700)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 'var(--space-4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)'
                }}>
                    <Check size={16} />
                    {successMessage}
                </div>
            )}
            <div className={styles.tableControls}>
                <div className={styles.pageSizeControl}>
                    <label htmlFor="pageSize">Show</label>
                    <select
                        id="pageSize"
                        value={pageSize}
                        onChange={(e) => setPageSize(Number(e.target.value))}
                        className={styles.pageSizeSelect}
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                    <span>entries</span>
                </div>
            </div>

            <table className={styles.table}>
                <thead>
                    <tr>
                        <th style={{ width: '25%', cursor: 'pointer' }} onClick={() => handleSort('title')}>
                            <div className={styles.headerCell}>
                                TITLE
                                {renderSortIcon('title')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('url')}>
                            <div className={styles.headerCell}>
                                SOURCE
                                {renderSortIcon('url')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('isProcessedByLlm')}>
                            <div className={styles.headerCell}>
                                PROCESSED
                                {renderSortIcon('isProcessedByLlm')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('semanticSimilarity')}>
                            <div className={styles.headerCell}>
                                <div>SEMANTIC<br />SIMILARITY</div>
                                {renderSortIcon('semanticSimilarity')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('c1Score')}>
                            <div className={styles.headerCell}>
                                C1
                                {renderSortIcon('c1Score')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('c2Score')}>
                            <div className={styles.headerCell}>
                                C2
                                {renderSortIcon('c2Score')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('problemOverlap')}>
                            <div className={styles.headerCell}>
                                <div>PROBLEM<br />OVERLAP</div>
                                {renderSortIcon('problemOverlap')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('methodOverlap')}>
                            <div className={styles.headerCell}>
                                <div>METHOD<br />OVERLAP</div>
                                {renderSortIcon('methodOverlap')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('domainOverlap')}>
                            <div className={styles.headerCell}>
                                <div>DOMAIN<br />OVERLAP</div>
                                {renderSortIcon('domainOverlap')}
                            </div>
                        </th>
                        <th style={{ cursor: 'pointer' }} onClick={() => handleSort('constraintOverlap')}>
                            <div className={styles.headerCell}>
                                <div>CONSTRAINT<br />OVERLAP</div>
                                {renderSortIcon('constraintOverlap')}
                            </div>
                        </th>
                        <th>DELETE</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedPapers.map((paper) => (
                        <PaperItem key={paper.id} paper={paper} projectName={projectName} onDelete={() => handleDeleteClick(paper.id)} onRetry={() => handleReInitClick(paper.id)} />
                    ))}
                    {paginatedPapers.length === 0 && (
                        <tr>
                            <td colSpan={11} className={styles.emptyRow}>No papers found.</td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Pagination Controls */}
            {sortedPapers.length > 0 && (
                <div className={styles.pagination}>
                    <div className={styles.paginationInfo}>
                        Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, sortedPapers.length)} of {sortedPapers.length} entries
                    </div>
                    <div className={styles.paginationButtons}>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            <ChevronLeft size={16} />
                        </Button>
                        <span className={styles.pageIndicator}>
                            Page {currentPage} of {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            <ChevronRight size={16} />
                        </Button>
                    </div>
                </div>
            )}

            <Modal
                isOpen={!!paperToDelete}
                onClose={() => setPaperToDelete(null)}
                title="Confirm Delete"
            >
                <div style={{ padding: 'var(--space-4)' }}>
                    <p style={{ marginBottom: 'var(--space-6)', color: 'var(--text-secondary)' }}>
                        Are you sure you want to delete <strong>{papers.find(p => p.id === paperToDelete)?.title || 'this paper'}</strong>? This action cannot be undone.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)' }}>
                        <Button variant="outline" onClick={() => setPaperToDelete(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleConfirmDelete}>
                            Delete Paper
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

const PaperItem: React.FC<{ paper: Paper; projectName?: string; onDelete: () => void; onRetry: (id: string) => void }> = ({ paper, projectName, onDelete, onRetry }) => {
    const navigate = useNavigate();

    const getStatusParams = (status: string) => {
        const normalized = status?.toUpperCase() || 'NOT_INITIATED';

        switch (normalized) {
            case 'EVALUATED':
                return { color: 'var(--color-success-600)', label: 'EVALUATED' };
            case 'UNDER_PROCESSING':
                return { color: 'var(--color-info-600)', label: 'UNDER_PROCESSING' };
            case 'RE_INITIATED':
                return { color: 'var(--color-info-600)', label: 'RE_INITIATED' };
            case 'NOT_INITIATED':
                return { color: 'var(--text-secondary)', label: 'NOT_INITIATED' };
            case 'FAILED_INSUFFICIENT_CREDITS':
                return { color: 'var(--color-error-600)', label: 'FAILED_INSUFFICIENT_CREDITS' };
            case 'FAILED_OTHER':
                return { color: 'var(--color-error-600)', label: 'FAILED_OTHER' };
            default:
                // Return raw status as-is
                return { color: 'var(--text-secondary)', label: status || 'NOT_INITIATED' };
        }
    };

    const statusParams = getStatusParams(paper.status);

    const canRetry = (status: string) => {
        const s = status?.toUpperCase();
        return ['NOT_INITIATED', 'FAILED_INSUFFICIENT_CREDITS', 'FAILED_OTHER'].includes(s);
    };

    return (
        <tr
            className={styles.clickableRow}
            onClick={() => navigate(`/projects/${paper.projectId}/papers/${paper.id}`, { state: { projectName, paperLink: paper.pdfUrl || paper.url } })}
        >
            <td className={styles.titleCell}>
                {paper.title}
                {!paper.title && <span style={{ color: 'var(--text-tertiary)', fontStyle: 'italic' }}>Untitled Paper</span>}
            </td>
            <td>
                {paper.url ? (
                    <a
                        href={paper.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.cellLink}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <ExternalLink size={14} /> Link
                    </a>
                ) : (
                    <span style={{ color: 'var(--text-tertiary)' }}>-</span>
                )}
            </td>
            <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {paper.isProcessedByLlm ?
                        <span style={{ color: 'var(--color-success-600)' }}><Check size={16} /></span> :
                        <span style={{
                            color: statusParams.color,
                            fontSize: 'var(--text-xs)',
                            fontWeight: 'var(--font-medium)'
                        }}>
                            {statusParams.label}
                        </span>
                    }
                    {canRetry(statusParams.label) && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => { e.stopPropagation(); onRetry(paper.id); }}
                            title="Retry Analysis"
                            style={{
                                padding: '4px',
                                height: '24px',
                                width: '24px',
                                minWidth: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginLeft: '8px',
                                color: 'var(--color-primary-600)',
                                background: 'transparent'
                            }}
                        >
                            <RefreshCw size={14} />
                        </Button>
                    )}
                </div>
            </td>
            <td>{paper.semanticSimilarity?.toFixed(2) ?? '-'}</td>
            <td>{paper.c1Score ?? '-'}</td>
            <td>{paper.c2Score ?? '-'}</td>
            <td>{paper.problemOverlap ?? '-'}</td>
            <td>{paper.methodOverlap ?? '-'}</td>
            <td>{paper.domainOverlap ?? '-'}</td>
            <td>{paper.constraintOverlap ?? '-'}</td>

            <td className={styles.actionsCell} onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="sm" onClick={() => onDelete()} className={styles.deleteBtn}>
                    <Trash2 size={16} />
                </Button>
            </td>
        </tr>
    );
};
