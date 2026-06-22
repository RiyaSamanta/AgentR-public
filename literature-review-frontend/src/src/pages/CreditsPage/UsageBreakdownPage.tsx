import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@components/ui/Button';
import { Spinner } from '@components/ui/Spinner';
import { ArrowLeft } from 'lucide-react';
import { LlmUsageService, type MyUsageCreditsResponse } from '../../services/llmUsage.service';
import { UsageBreakdown } from './components/UsageBreakdown';
import styles from './CreditsPage.module.css';

export const UsageBreakdownPage: React.FC = () => {
    const navigate = useNavigate();
    const [usage, setUsage] = useState<MyUsageCreditsResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchUsage = async () => {
            try {
                setIsLoading(true);
                const data = await LlmUsageService.getMyUsageCredits();
                setUsage(data);
            } catch (error) {
                console.error('Failed to fetch usage data', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUsage();
    }, []);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                    <Button variant="ghost" onClick={() => navigate('/credits')}>
                        <ArrowLeft size={20} />
                    </Button>
                    <h1>Usage Breakdown</h1>
                </div>
            </div>

            {isLoading ? (
                <div className={styles.loading}>
                    <Spinner size="lg" />
                </div>
            ) : (
                usage && <UsageBreakdown usage={usage} />
            )}
        </div>
    );
};
