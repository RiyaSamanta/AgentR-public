import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { ArrowLeft } from 'lucide-react';
import { LlmUsageService, type WalletTransaction } from '../../services/llmUsage.service';
import { TransactionHistoryTable } from './components/TransactionHistoryTable';
import styles from './CreditsPage.module.css';

export const WalletHistoryPage: React.FC = () => {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                setIsLoading(true);
                const data = await LlmUsageService.getWalletTransactionHistory();
                setTransactions(data);
            } catch (error) {
                console.error('Failed to fetch wallet history', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchHistory();
    }, []);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                    <Button variant="ghost" onClick={() => navigate('/credits')}>
                        <ArrowLeft size={20} />
                    </Button>
                    <h1>Wallet History</h1>
                </div>
            </div>

            {isLoading ? (
                <div className={styles.loading}>
                    <Spinner size="lg" />
                </div>
            ) : (
                <TransactionHistoryTable transactions={transactions} />
            )}
        </div>
    );
};
