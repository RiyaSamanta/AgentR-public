// pages/PaperDetailPage/PaperDetailPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, FileText, ExternalLink, RefreshCw } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { Spinner } from '@components/ui/Spinner';
import { PapersService, type Paper } from '../../services/papers.service';
import { ProjectsService } from '../../services/projects.service';
import styles from './PaperDetailPage.module.css';

export const PaperDetailPage: React.FC = () => {
    const { id, paperId } = useParams<{ id: string; paperId: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const projectNameFromState = location.state?.projectName;
    const paperLinkFromState = location.state?.paperLink;
    const [paper, setPaper] = useState<Paper | null>(null);
    const [projectName, setProjectName] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    useEffect(() => {
        if (projectNameFromState) {
            setProjectName(projectNameFromState);
        } else if (id) {
            // Fallback: Fetch project if not in state
            ProjectsService.getProjectById(id)
                .then(project => setProjectName(project.name))
                .catch(err => console.error('Failed to fetch project name', err));
        }

        if (!paperId) return;
        fetchPaper();
    }, [paperId, id, projectNameFromState]);

    const fetchPaper = async () => {
        try {
            setIsLoading(true);
            const data = await PapersService.getPaperById(paperId!);
            setPaper(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load paper');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopyText = async (text: string | null | undefined, fieldName: string) => {
        if (!text) return;
        try {
            let textToCopy = text;

            // Try to parse as JSON array and format as numbered list
            try {
                const parsed = JSON.parse(text);
                if (Array.isArray(parsed)) {
                    textToCopy = parsed.map((item, index) => `${index + 1}. ${item}`).join('\n');
                }
            } catch {
                // Not JSON, use original text
            }

            await navigator.clipboard.writeText(textToCopy);
            setCopiedField(fieldName);
            setTimeout(() => setCopiedField(null), 2000);
        } catch (err) {
            console.error('Failed to copy text', err);
        }
    };

    if (isLoading) {
        return (
            <div className={styles.loading}>
                <Spinner size="lg" />
                <p>Loading paper details...</p>
            </div>
        );
    }

    if (error || !paper) {
        return (
            <div className={styles.error}>
                <h2>Error</h2>
                <p>{error || 'Paper not found'}</p>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
            </div>
        );
    }

    // Helper to parse and format content
    const formatContent = (content: string): React.ReactNode => {
        // Try to parse as JSON array
        try {
            const parsed = JSON.parse(content);
            if (Array.isArray(parsed)) {
                return (
                    <div className={styles.listContainer}>
                        {parsed.map((item, index) => (
                            <div key={index} className={styles.listItem}>
                                <span className={styles.serialNumber}>{index + 1}</span>
                                <span className={styles.listItemText}>{item}</span>
                            </div>
                        ))}
                    </div>
                );
            }
        } catch {
            // Not JSON, return as plain text
        }
        return <p className={styles.content}>{content}</p>;
    };

    // Helper to render a copyable section
    const renderSection = (title: string, content: string | null | undefined, fieldKey: string, icon?: React.ReactNode) => {
        if (!content) return null;

        const handleCopy = () => {
            let textToCopy = `${title}\n\n`;

            // Try to parse as JSON array and format as numbered list
            try {
                const parsed = JSON.parse(content);
                if (Array.isArray(parsed)) {
                    textToCopy += parsed.map((item, index) => `${index + 1}. ${item}`).join('\n');
                } else {
                    textToCopy += content;
                }
            } catch {
                // Not JSON, use original text
                textToCopy += content;
            }

            handleCopyText(textToCopy, fieldKey);
        };

        return (
            <Card className={styles.sectionCard}>
                <div className={styles.cardHeader}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {icon}
                        <h3>{title}</h3>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopy}
                        className={styles.copyBtn}
                        aria-label="Copy to clipboard"
                    >
                        {copiedField === fieldKey ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        )}
                    </Button>
                </div>
                {formatContent(content)}
            </Card>
        );
    };

    return (
        <div className={styles.page}>
            <Button variant="ghost" leftIcon={<ArrowLeft size={20} />}
                onClick={() => navigate(`/projects/${id}/papers`)}>
                Back to Papers
            </Button>

            <div className={styles.header}>
                <h1 className={styles.paperTitle}>{paper.title || 'Untitled Paper'}</h1>
                <div className={styles.projectName}>
                    {projectName || paper.project?.name || 'Unknown Project'}
                </div>
                <div className={styles.timestamps}>
                    {(paper.url || paperLinkFromState) && (
                        <>
                            <a
                                href={paper.url || paperLinkFromState}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-primary)', textDecoration: 'none' }}
                            >
                                View Paper <ExternalLink size={12} />
                            </a>
                            <span>•</span>
                        </>
                    )}
                    <span><strong>Updated:</strong> {paper.updatedAt ? new Date(paper.updatedAt).toLocaleString() : new Date(paper.createdAt).toLocaleString()}</span>
                    <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<RefreshCw size={14} />}
                        onClick={() => fetchPaper()}
                        title="Refresh paper data"
                    >
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Row 1: Scores & Metrics (Grid of Small Cards) */}

            <div className={styles.metricsGrid}>
                {/* Scores */}
                <Card className={styles.metricCard}>
                    <div className={styles.metricCardLabel}>Semantic Similarity</div>
                    <div className={styles.metricCardValue}>{paper.semanticSimilarity?.toFixed(2) ?? '-'}</div>
                </Card>

                <Card className={styles.metricCard}>
                    <div className={styles.metricCardLabel}>C1 Score</div>
                    <div className={styles.metricCardValue}>{paper.c1Score ?? '-'}</div>
                    <div className={styles.metricCardSubtext}>Competitor</div>
                </Card>

                <Card className={styles.metricCard}>
                    <div className={styles.metricCardLabel}>C2 Score</div>
                    <div className={styles.metricCardValue}>{paper.c2Score ?? '-'}</div>
                    <div className={styles.metricCardSubtext}>Supporting</div>
                </Card>

                {paper.c2ContributionType && (
                    <Card className={styles.metricCard}>
                        <div className={styles.metricCardLabel}>Contribution Type</div>
                        <div className={styles.metricCardValue} style={{ fontSize: '1rem', textTransform: 'capitalize' }}>
                            {paper.c2ContributionType}
                        </div>
                    </Card>
                )}

                {/* Overlap Scores */}
                <Card className={`${styles.metricCard} ${paper.problemOverlap === 'high' ? styles.metricCardHigh :
                    paper.problemOverlap === 'medium' ? styles.metricCardMedium :
                        paper.problemOverlap === 'low' ? styles.metricCardLow : ''
                    }`}>
                    <div className={styles.metricCardLabel}>Problem Overlap</div>
                    <div className={styles.metricCardValue} style={{ textTransform: 'capitalize' }}>
                        {paper.problemOverlap || '-'}
                    </div>
                </Card>

                <Card className={`${styles.metricCard} ${paper.methodOverlap === 'high' ? styles.metricCardHigh :
                    paper.methodOverlap === 'medium' ? styles.metricCardMedium :
                        paper.methodOverlap === 'low' ? styles.metricCardLow : ''
                    }`}>
                    <div className={styles.metricCardLabel}>Method Overlap</div>
                    <div className={styles.metricCardValue} style={{ textTransform: 'capitalize' }}>
                        {paper.methodOverlap || '-'}
                    </div>
                </Card>

                <Card className={`${styles.metricCard} ${paper.domainOverlap === 'high' ? styles.metricCardHigh :
                    paper.domainOverlap === 'medium' ? styles.metricCardMedium :
                        paper.domainOverlap === 'low' ? styles.metricCardLow : ''
                    }`}>
                    <div className={styles.metricCardLabel}>Domain Overlap</div>
                    <div className={styles.metricCardValue} style={{ textTransform: 'capitalize' }}>
                        {paper.domainOverlap || '-'}
                    </div>
                </Card>

                <Card className={`${styles.metricCard} ${paper.constraintOverlap === 'high' ? styles.metricCardHigh :
                    paper.constraintOverlap === 'medium' ? styles.metricCardMedium :
                        paper.constraintOverlap === 'low' ? styles.metricCardLow : ''
                    }`}>
                    <div className={styles.metricCardLabel}>Constraint Overlap</div>
                    <div className={styles.metricCardValue} style={{ textTransform: 'capitalize' }}>
                        {paper.constraintOverlap || '-'}
                    </div>
                </Card>
            </div>


            {/* Row 2: Abstract (Full Width) */}
            <div className={styles.abstractRow}>
                {renderSection('Abstract', paper.abstract, 'abstract', <FileText size={20} />)}
            </div>

            {/* Row 3: C1 and C2 Analysis (Two Columns) */}
            <div className={styles.analysisRow}>
                <div className={styles.analysisColumn}>
                    {paper.c1Justification ? (
                        <>
                            {renderSection('C1 Justification', paper.c1Justification, 'c1Justification')}
                            {renderSection('C1 Strengths', paper.c1Strengths, 'c1Strengths')}
                            {renderSection('C1 Weaknesses', paper.c1Weaknesses, 'c1Weaknesses')}
                        </>
                    ) : (
                        <Card className={styles.sectionCard}>
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No C1 analysis available</p>
                        </Card>
                    )}
                </div>

                <div className={styles.analysisColumn}>
                    {paper.c2Justification ? (
                        <>
                            {renderSection('C2 Justification', paper.c2Justification, 'c2Justification')}
                            {paper.c2RelevanceAreas && renderSection('C2 Relevance Areas', paper.c2RelevanceAreas, 'c2RelevanceAreas')}
                            {renderSection('C2 Strengths', paper.c2Strengths, 'c2Strengths')}
                            {renderSection('C2 Weaknesses', paper.c2Weaknesses, 'c2Weaknesses')}
                        </>
                    ) : (
                        <Card className={styles.sectionCard}>
                            <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>No C2 analysis available</p>
                        </Card>
                    )}
                </div>
            </div>

            {/* Research Analysis (Full Width) */}
            <div className={styles.researchRow}>
                {renderSection("Candidate Paper's Advantage", paper.candidateAdvantage, 'candidateAdvantage')}
                {renderSection("Research Gaps", paper.researchGaps, 'researchGaps')}
                {renderSection("Your Novelty", paper.userNovelty, 'userNovelty')}
            </div>
        </div>
    );
};
