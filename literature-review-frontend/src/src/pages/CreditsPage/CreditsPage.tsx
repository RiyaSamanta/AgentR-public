import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { CreditsService, type CreditBalance } from '../../services/credits.service';
import { LlmUsageService, type MyUsageCreditsResponse, type WalletTransaction } from '../../services/llmUsage.service';
import { Wallet, History, PieChart } from 'lucide-react';
import styles from './CreditsPage.module.css';

export const CreditsPage: React.FC = () => {
    const navigate = useNavigate();
    const [balance, setBalance] = useState<CreditBalance | null>(null);
    const [usage, setUsage] = useState<MyUsageCreditsResponse | null>(null);
    const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setIsLoading(true);
            const [balanceData, usageData, transactionsData] = await Promise.all([
                CreditsService.getMyBalance(),
                LlmUsageService.getMyUsageCredits(),
                LlmUsageService.getWalletTransactionHistory()
            ]);
            setBalance(balanceData);
            setUsage(usageData);
            setTransactions(transactionsData);
        } catch (error) {
            console.error('Failed to fetch credits data', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className={styles.loading}>
                <Spinner size="lg" />
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>Credits & Usage</h1>
                <p className={styles.subtitle}>Track your credit balance, usage across projects and papers, and wallet history.</p>
            </div>

            <div className={styles.summaryContainer}>
                {/* 1. Balance Card */}
                <Card className={styles.summaryCard}>
                    <div className={styles.cardHeader}>
                        <div className={styles.iconWrapper}>
                            <Wallet size={32} color="var(--color-primary-600)" />
                        </div>
                        <h3>Current Balance</h3>
                    </div>
                    <div className={styles.cardContent}>
                        <div className={styles.balanceValue}>
                            {balance?.balance.toFixed(4)}
                        </div>
                        <div className={styles.balanceLabel}>Available Credits</div>
                        <Button
                            variant="primary"
                            size="sm"
                            style={{ marginTop: '1rem' }}
                            onClick={() => navigate('/credits/buy')}
                        >
                            Buy Credits
                        </Button>
                    </div>
                </Card>

                {/* 2. Wallet Card */}
                <Card className={styles.summaryCard}>
                    <div className={styles.cardHeader}>
                        <div className={styles.iconWrapper}>
                            <History size={32} color="var(--color-primary-600)" />
                        </div>
                        <h3>Wallet History</h3>
                    </div>
                    <div className={styles.cardContent}>
                        <div className={styles.summaryText}>
                            {transactions.length} Transactions
                        </div>
                        <div className={styles.subText}>
                            Last activity: {transactions.length > 0 ? new Date(transactions[0].createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                        <Button
                            variant="secondary"
                            className={styles.actionButton}
                            onClick={() => navigate('/credits/wallet')}
                        >
                            View Details
                        </Button>
                    </div>
                </Card>

                {/* 3. Usage Card */}
                <Card className={styles.summaryCard}>
                    <div className={styles.cardHeader}>
                        <div className={styles.iconWrapper}>
                            <PieChart size={32} color="var(--color-primary-600)" />
                        </div>
                        <h3>Usage Breakdown</h3>
                    </div>
                    <div className={styles.cardContent}>
                        <div className={styles.summaryText}>
                            {usage?.totalUsedCredits.toFixed(4)} Used
                        </div>
                        <div className={styles.subText}>
                            Across {usage?.projectUsedCredits.length} Projects
                        </div>
                        <Button
                            variant="secondary"
                            className={styles.actionButton}
                            onClick={() => navigate('/credits/usage')}
                        >
                            View Details
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};
