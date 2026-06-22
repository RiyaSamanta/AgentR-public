import React, { useMemo, useState } from 'react';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { ArrowUp, ArrowDown, ChevronsUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { WalletTransaction } from '../../../services/llmUsage.service';
import styles from './Components.module.css';

interface TransactionHistoryTableProps {
    transactions: WalletTransaction[];
}

export const TransactionHistoryTable: React.FC<TransactionHistoryTableProps> = ({ transactions }) => {
    // State
    const [sortConfig, setSortConfig] = useState<{ key: keyof WalletTransaction | null; direction: 'asc' | 'desc' }>({
        key: 'createdAt',
        direction: 'desc'
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Handlers
    const handleSort = (key: keyof WalletTransaction) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // Derived State
    const sortedTransactions = useMemo(() => {
        if (!sortConfig.key) return transactions;

        return [...transactions].sort((a, b) => {
            const aValue = a[sortConfig.key!];
            const bValue = b[sortConfig.key!];

            if (aValue === bValue) return 0;
            if (aValue === undefined || aValue === null) return 1;
            if (bValue === undefined || bValue === null) return -1;

            const comparison = aValue < bValue ? -1 : 1;
            return sortConfig.direction === 'asc' ? comparison : -comparison;
        });
    }, [transactions, sortConfig]);

    const totalPages = Math.ceil(sortedTransactions.length / pageSize);
    const paginatedTransactions = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return sortedTransactions.slice(start, start + pageSize);
    }, [sortedTransactions, currentPage, pageSize]);

    // Render Helpers
    const renderSortIcon = (key: keyof WalletTransaction) => {
        if (sortConfig.key === key) {
            return sortConfig.direction === 'asc' ? <ArrowUp size={14} className={styles.activeSortIcon} /> : <ArrowDown size={14} className={styles.activeSortIcon} />;
        }
        return <ChevronsUpDown size={14} className={styles.inactiveSortIcon} />;
    };

    return (
        <Card className={styles.tableCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                <h3>Transaction History</h3>
                <div className={styles.pageSizeControl}>
                    <select
                        id="pageSize"
                        value={pageSize}
                        onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setCurrentPage(1);
                        }}
                        className={styles.pageSizeSelect}
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                </div>
            </div>
            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th onClick={() => handleSort('createdAt')} className={styles.sortableHeader}>
                                <div className={styles.headerCell}>Date {renderSortIcon('createdAt')}</div>
                            </th>
                            <th onClick={() => handleSort('transactionType')} className={styles.sortableHeader}>
                                <div className={styles.headerCell}>Type {renderSortIcon('transactionType')}</div>
                            </th>
                            <th onClick={() => handleSort('description')} className={styles.sortableHeader}>
                                <div className={styles.headerCell}>Description {renderSortIcon('description')}</div>
                            </th>
                            <th onClick={() => handleSort('amount')} className={styles.sortableHeader}>
                                <div className={styles.headerCell}>Amount {renderSortIcon('amount')}</div>
                            </th>
                            <th onClick={() => handleSort('balanceAfter')} className={styles.sortableHeader}>
                                <div className={styles.headerCell}>Balance After {renderSortIcon('balanceAfter')}</div>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedTransactions.map((tx) => (
                            <tr key={tx.id}>
                                <td>{new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString()}</td>
                                <td>
                                    <span className={`${styles.badge} ${tx.amount >= 0 ? styles.badgeSuccess : styles.badgeError}`}>
                                        {tx.transactionType.replace(/_/g, ' ')}
                                    </span>
                                </td>
                                <td>{tx.description}</td>
                                <td className={tx.amount >= 0 ? styles.amountPositive : styles.amountNegative}>
                                    {tx.amount >= 0 ? '+' : ''}{tx.amount.toFixed(4)}
                                </td>
                                <td>{tx.balanceAfter.toFixed(4)}</td>
                            </tr>
                        ))}
                        {paginatedTransactions.length === 0 && (
                            <tr>
                                <td colSpan={5} className={styles.emptyRow}>No transactions found</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className={styles.pagination}>
                    <div className={styles.paginationInfo}>
                        Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, sortedTransactions.length)} of {sortedTransactions.length}
                    </div>
                    <div className={styles.paginationButtons}>
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            leftIcon={<ChevronLeft size={16} />}
                        >
                            Previous
                        </Button>
                        <div className={styles.pageIndicator}>
                            Page {currentPage} of {totalPages}
                        </div>
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            rightIcon={<ChevronRight size={16} />}
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </Card>
    );
};
