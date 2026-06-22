
// pages/ProjectDetailPage/ProjectDetailPage.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, FileText, Target, Zap, Copy, Check, Lightbulb, RefreshCw } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { Spinner } from '@components/ui/Spinner';
import { ProjectsService, type Project } from '../../services/projects.service';
// Removed PaperList and UploadPapers imports
import styles from './ProjectDetailPage.module.css';
import { usePolling } from '../../hooks/usePolling';

export const ProjectDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    // Removed isUploadModalOpen state
    const [isCopied, setIsCopied] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    useEffect(() => {
        if (!id) return;
        fetchProject();
    }, [id]);

    const fetchProject = async (showLoading = true) => {
        try {
            if (showLoading) setIsLoading(true);
            const data = await ProjectsService.getProjectById(id!);
            setProject(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load project');
        } finally {
            if (showLoading) setIsLoading(false);
        }
    };

    const handleCopyId = async () => {
        if (!project?.id) return;
        try {
            await navigator.clipboard.writeText(project.id);
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy ID', err);
        }
    };

    const handleCopyText = async (text: string, fieldName: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(fieldName);
            setTimeout(() => setCopiedField(null), 2000);
        } catch (err) {
            console.error('Failed to copy text', err);
        }
    };

    // Poll for status updates if processing
    usePolling(
        () => fetchProject(false),
        project?.status === 'PROCESSING' || project?.status === 'PENDING'
    );

    if (isLoading && !project) {
        return (
            <div className={styles.loading}>
                <Spinner size="lg" />
                <p>Loading project details...</p>
            </div>
        );
    }

    if (error || !project) {
        return (
            <div className={styles.error}>
                <h2>Error Loading Project</h2>
                <p>{error || 'Project not found'}</p>
                <Button onClick={() => navigate('/projects')}>Back to Projects</Button>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Button variant="ghost" leftIcon={<ArrowLeft size={20} />}
                    onClick={() => navigate('/projects')}>
                    Back to Projects
                </Button>
            </div>

            <div className={styles.header}>
                <div>
                    <div className={styles.titleRow}>
                        <h1>{project.name}</h1>
                        <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<RefreshCw size={20} />}
                            onClick={() => fetchProject()}
                            title="Refresh project data"
                        >
                            Refresh
                        </Button>
                    </div>
                    <p className={styles.description}>{project.description}</p>
                </div>

            </div >

            <div className={styles.grid}>
                {/* Main Content - Left Column */}
                <div className={styles.mainContent}>


                    {/* 2. AI Evaluations */}
                    <Card className={styles.sectionCard}>
                        <div className={styles.cardHeader}>
                            <Target className={styles.icon} size={24} />
                            <h3>AI Evaluations</h3>
                        </div>

                        <div className={styles.evaluationsList}>
                            {/* a. Problem Statement */}
                            {project.problemStatement && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Problem Statement</h4>
                                        <button
                                            onClick={() => handleCopyText(project.problemStatement!, 'problemStatement')}
                                            className={styles.ctcBtn}
                                            style={{ color: copiedField === 'problemStatement' ? '#22c55e' : undefined }}
                                        >
                                            {copiedField === 'problemStatement' ? <Check size={14} /> : <Copy size={14} />}
                                        </button>
                                    </div>
                                    <p>{project.problemStatement}</p>
                                </div>
                            )}

                            {/* b. Methodologies */}
                            {project.methodologies && project.methodologies.length > 0 && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Methodologies</h4>
                                    </div>
                                    <ul className={styles.tagList}>
                                        {project.methodologies.map((method, idx) => (
                                            <li key={idx} className={styles.tag}>
                                                {method}
                                                <button
                                                    onClick={() => handleCopyText(method, `methodology-${idx}`)}
                                                    className={styles.tagCopyBtn}
                                                    style={{ color: copiedField === `methodology-${idx}` ? '#22c55e' : undefined }}
                                                    title="Copy"
                                                >
                                                    {copiedField === `methodology-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* c. Application Domains */}
                            {project.applicationDomains && project.applicationDomains.length > 0 && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Application Domains</h4>
                                    </div>
                                    <ul className={styles.tagList}>
                                        {project.applicationDomains.map((domain, idx) => (
                                            <li key={idx} className={styles.tag}>
                                                {domain}
                                                <button
                                                    onClick={() => handleCopyText(domain, `domain-${idx}`)}
                                                    className={styles.tagCopyBtn}
                                                    style={{ color: copiedField === `domain-${idx}` ? '#22c55e' : undefined }}
                                                    title="Copy"
                                                >
                                                    {copiedField === `domain-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* d. Constraints */}
                            {project.constraints && project.constraints.length > 0 && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Constraints</h4>
                                    </div>
                                    <ul className={styles.tagList}>
                                        {project.constraints.map((constraint, idx) => (
                                            <li key={idx} className={styles.tag}>
                                                {constraint}
                                                <button
                                                    onClick={() => handleCopyText(constraint, `constraint-${idx}`)}
                                                    className={styles.tagCopyBtn}
                                                    style={{ color: copiedField === `constraint-${idx}` ? '#22c55e' : undefined }}
                                                    title="Copy"
                                                >
                                                    {copiedField === `constraint-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* e. Contribution Types */}
                            {project.contributionTypes && project.contributionTypes.length > 0 && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Contribution Types</h4>
                                    </div>
                                    <ul className={styles.tagList}>
                                        {project.contributionTypes.map((type, idx) => (
                                            <li key={idx} className={styles.tag}>
                                                {type}
                                                <button
                                                    onClick={() => handleCopyText(type, `contribution-${idx}`)}
                                                    className={styles.tagCopyBtn}
                                                    style={{ color: copiedField === `contribution-${idx}` ? '#22c55e' : undefined }}
                                                    title="Copy"
                                                >
                                                    {copiedField === `contribution-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* f. Keyword Seeds */}
                            {project.keywordsSeed && project.keywordsSeed.length > 0 && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Keyword Seeds</h4>
                                    </div>
                                    <ul className={styles.tagList}>
                                        {project.keywordsSeed.map((keyword, idx) => (
                                            <li key={idx} className={styles.tag}>
                                                {keyword}
                                                <button
                                                    onClick={() => handleCopyText(keyword, `keyword-${idx}`)}
                                                    className={styles.tagCopyBtn}
                                                    style={{ color: copiedField === `keyword-${idx}` ? '#22c55e' : undefined }}
                                                    title="Copy"
                                                >
                                                    {copiedField === `keyword-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* h. Expanded Keywords */}
                            {project.expandedKeywords && project.expandedKeywords.length > 0 && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Expanded Keywords</h4>
                                    </div>
                                    <ul className={styles.tagList}>
                                        {project.expandedKeywords.map((keyword, idx) => (
                                            <li key={idx} className={styles.tag}>
                                                {keyword}
                                                <button
                                                    onClick={() => handleCopyText(keyword, `exp-keyword-${idx}`)}
                                                    className={styles.tagCopyBtn}
                                                    style={{ color: copiedField === `exp-keyword-${idx}` ? '#22c55e' : undefined }}
                                                    title="Copy"
                                                >
                                                    {copiedField === `exp-keyword-${idx}` ? <Check size={12} /> : <Copy size={12} />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* g. Boolean Query */}
                            {project.booleanQuery && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Boolean Query</h4>
                                        <button
                                            onClick={() => handleCopyText(project.booleanQuery!, 'booleanQuery')}
                                            className={styles.ctcBtn}
                                            style={{ color: copiedField === 'booleanQuery' ? '#22c55e' : undefined }}
                                        >
                                            {copiedField === 'booleanQuery' ? <Check size={14} /> : <Copy size={14} />}
                                        </button>
                                    </div>
                                    <code className={styles.codeBlock}>{project.booleanQuery}</code>
                                </div>
                            )}

                            {/* h. Search Queries */}
                            {project.searchQueries && project.searchQueries.length > 0 && (
                                <div className={styles.evaluationItem}>
                                    <div className={styles.evaluationHeader}>
                                        <h4>Search Queries</h4>
                                    </div>
                                    <div className={styles.queryListContainer}>
                                        {project.searchQueries.map((query: string, index: number) => (
                                            <div key={index} className={styles.queryItem}>
                                                <span className={styles.queryNumber}>{index + 1}</span>
                                                <code className={styles.queryText}>{query}</code>
                                                <a
                                                    href={`https://scholar.google.com/scholar?q=${encodeURIComponent(query)}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={styles.querySearchBtn}
                                                    title="Search on Google Scholar"
                                                >
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#4285F4"/>
                                                        <path d="M2 17l10 5 10-5" stroke="#34A853" strokeWidth="2" strokeLinecap="round"/>
                                                        <path d="M2 12l10 5 10-5" stroke="#FBBC04" strokeWidth="2" strokeLinecap="round"/>
                                                    </svg>
                                                </a>
                                                <a
                                                    href={`https://www.semanticscholar.org/search?q=${encodeURIComponent(query)}&sort=Relevance`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={styles.querySearchBtn}
                                                    title="Search on Semantic Scholar"
                                                >
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                        <path d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9z" fill="#1857B6"/>
                                                        <path d="M8 10.5c0-2.2 1.8-4 4-4s4 1.8 4 4c0 1.5-.8 2.8-2 3.5v1.5h-4v-1.5c-1.2-.7-2-2-2-3.5z" fill="white"/>
                                                        <rect x="10" y="16.5" width="4" height="1.5" rx="0.5" fill="white"/>
                                                    </svg>
                                                </a>
                                                <button
                                                    onClick={() => handleCopyText(query, `query-${index}`)}
                                                    className={styles.queryCopyBtn}
                                                    style={{
                                                        backgroundColor: copiedField === `query-${index}` ? '#22c55e' : undefined
                                                    }}
                                                    title="Copy this query"
                                                >
                                                    {copiedField === `query-${index}` ? <Check size={16} /> : <Copy size={16} />}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Card>

                    {/* Papers Section Removed - moved to sidebar */}
                </div>

                {/* Sidebar - Right Column */}
                {/* Sidebar - Right Column */}
                <div className={styles.sidebar}>
                    <Card className={styles.statsCard}>
                        <div style={{ marginTop: '0' }}>
                            <Button
                                fullWidth
                                variant="primary"
                                leftIcon={<FileText size={16} />}
                                onClick={() => navigate(`/projects/${id}/papers`)}
                            >
                                Paper Management
                            </Button>
                        </div>
                    </Card>

                    <Card className={styles.statsCard}>
                        <div className={styles.cardHeader}>
                            <Lightbulb className={styles.icon} size={20} />
                            <h3>Research Idea</h3>
                            <button
                                onClick={() => handleCopyText(project.userIdea, 'userIdea')}
                                style={{
                                    background: 'var(--color-gray-100)',
                                    border: '1px solid var(--color-gray-200)',
                                    borderRadius: '6px',
                                    padding: '4px',
                                    cursor: 'pointer',
                                    color: copiedField === 'userIdea' ? '#22c55e' : 'var(--text-secondary)',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginLeft: 'auto'
                                }}
                                title="Copy to clipboard"
                            >
                                {copiedField === 'userIdea' ? <Check size={16} /> : <Copy size={16} />}
                            </button>
                        </div>
                        <p className={styles.content} style={{ fontSize: '0.875rem' }}>{project.userIdea}</p>
                    </Card>

                    <Card className={styles.statsCard}>
                        <h3>Project Stats</h3>

                        <div className={styles.statRow}>
                            <div className={styles.statIcon}>
                                <Target size={16} />
                            </div>
                            <div className={styles.statInfo}>
                                <label>Project ID</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span style={{ fontSize: '1rem', fontFamily: 'monospace', fontWeight: 600 }}>{project.id}</span>
                                    <button
                                        onClick={handleCopyId}
                                        style={{
                                            background: 'var(--color-gray-100)',
                                            border: '1px solid var(--color-gray-200)',
                                            borderRadius: '6px',
                                            padding: '4px',
                                            cursor: 'pointer',
                                            color: isCopied ? '#22c55e' : 'var(--text-secondary)',
                                            transition: 'all 0.2s',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                        title="Copy ID"
                                    >
                                        {isCopied ? <Check size={18} /> : <Copy size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className={styles.statRow}>
                            <div className={styles.statIcon}>
                                <Clock size={16} />
                            </div>
                            <div className={styles.statInfo}>
                                <label>Created At</label>
                                <span style={{ textTransform: 'none' }}>{new Date(project.createdAt).toLocaleString()}</span>
                            </div>
                        </div>

                        <div className={styles.statRow}>
                            <div className={styles.statIcon}>
                                <Clock size={16} />
                            </div>
                            <div className={styles.statInfo}>
                                <label>Updated At</label>
                                <span style={{ textTransform: 'none' }}>{new Date(project.updatedAt).toLocaleString()}</span>
                            </div>
                        </div>

                        <div className={styles.statRow}>
                            <div className={styles.statIcon}>
                                <Zap size={16} />
                            </div>
                            <div className={styles.statInfo}>
                                <label>Intent Status</label>
                                <span>{project.intentProcessedStatus}</span>
                            </div>
                        </div>

                        <div className={styles.statRow}>
                            <div className={styles.statIcon}>
                                <Zap size={16} />
                            </div>
                            <div className={styles.statInfo}>
                                <label>Search Query Status</label>
                                <span>{project.searchQueryProcessedStatus}</span>
                            </div>
                        </div>

                        <div className={styles.statRow}>
                            <div className={styles.statIcon}>
                                <FileText size={16} />
                            </div>
                            <div className={styles.statInfo}>
                                <label>Papers</label>
                                <span>{project.paperCount || 0}</span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Removed Upload Modal */}
        </div >
    );
};

ProjectDetailPage.displayName = 'ProjectDetailPage';

