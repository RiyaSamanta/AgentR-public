import React, { useMemo, useState } from 'react';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Accordion } from '@components/ui/Accordion';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import type { MyUsageCreditsResponse, PaperUsage } from '../../../services/llmUsage.service';
import styles from './Components.module.css';

interface UsageBreakdownProps {
    usage: MyUsageCreditsResponse;
}

interface EnhancedPaperUsage extends PaperUsage {
    projectName: string;
}

export const UsageBreakdown: React.FC<UsageBreakdownProps> = ({ usage }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10); // Projects per page
    const [paperPages, setPaperPages] = useState<Record<string, number>>({}); // Track current page for each project's papers
    const paperPageSize = 5; // Papers per page within accordion

    // 1. Prepare Data & Helpers
    const projectInfoMap = useMemo(() => {
        return usage.projectUsedCredits.reduce((acc, p) => {
            acc[p.projectId] = { name: p.projectName, cost: p.totalCostCredits };
            return acc;
        }, {} as Record<string, { name: string; cost: number }>);
    }, [usage]);

    // 2. Filter & Group
    const filteredGroups = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();

        // Start with all projects from the usage response
        let relevantProjects = usage.projectUsedCredits;

        if (query) {
            relevantProjects = relevantProjects.filter(project => {
                // Match Project Name
                if (project.projectName.toLowerCase().includes(query)) return true;

                // Or Match any Paper Title within this project
                const hasMatchingPaper = usage.paperUsedCredits.some(p =>
                    p.projectId === project.projectId &&
                    p.paperTitle.toLowerCase().includes(query)
                );
                return hasMatchingPaper;
            });
        }

        // Sort by cost (desc)
        // Create a shallow copy before sorting to avoid mutating props
        const sortedProjects = [...relevantProjects].sort((a, b) => b.totalCostCredits - a.totalCostCredits);

        // Group papers by project for easy access
        const papersByProject: Record<string, EnhancedPaperUsage[]> = {};
        usage.paperUsedCredits.forEach(p => {
            // Apply search filter to papers as well if needed, or just show all if project matches?
            // Better UX: Show all papers if project matches, or only matching papers if searching for paper?
            // Let's show all papers for the project, but maybe highlight the match?
            // Simple approach: Show all papers for the matched project.

            // Actually, if I search for "Paper X", I probably only want to see "Paper X" in the list?
            // Let's filter papers too if there is a query.

            const matchesQuery = !query ||
                p.paperTitle.toLowerCase().includes(query) ||
                projectInfoMap[p.projectId]?.name.toLowerCase().includes(query); // If project matches, show paper

            if (matchesQuery) {
                if (!papersByProject[p.projectId]) papersByProject[p.projectId] = [];
                papersByProject[p.projectId].push({
                    ...p,
                    projectName: projectInfoMap[p.projectId]?.name || 'Unknown'
                });
            }
        });

        return {
            projectIds: sortedProjects.map(p => p.projectId),
            groups: papersByProject
        };
    }, [usage, searchQuery, projectInfoMap]);

    // 3. Pagination
    const totalPages = Math.ceil(filteredGroups.projectIds.length / pageSize);
    const paginatedProjectIds = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredGroups.projectIds.slice(start, start + pageSize);
    }, [filteredGroups, currentPage, pageSize]);

    // Reset page on search
    useMemo(() => {
        if (currentPage !== 1) setCurrentPage(1);
    }, [searchQuery]);

    return (
        <div className={styles.breakdownContainer}>
            <Card>
                <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 'var(--space-2)' }}>
                        Total Usage
                    </h3>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                        {usage.totalUsedCredits.toFixed(4)}
                        <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontWeight: 'normal', marginLeft: 'var(--space-2)' }}>credits</span>
                    </div>
                </div>
            </Card>

            <Card className={styles.tableCard}>
                <div className={styles.controlsHeader}>
                    <h3>Usage Breakdown</h3>
                    <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
                        <div className={styles.pageSizeControl}>
                            <select
                                value={pageSize}
                                onChange={(e) => setPageSize(Number(e.target.value))}
                                className={styles.pageSizeSelect}
                                style={{ marginRight: 'var(--space-2)' }}
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>entries</span>
                        </div>
                        <div className={styles.searchWrapper}>
                            <Input
                                placeholder="Search projects or papers..."
                                leftIcon={<Search size={16} />}
                                value={searchQuery}
                                onChange={(val) => setSearchQuery(val)}
                                className={styles.searchInput}
                            />
                        </div>
                    </div>
                </div>

                <div className={styles.accordionList}>
                    {paginatedProjectIds.map(projectId => {
                        const projectData = usage.projectUsedCredits.find(p => p.projectId === projectId);
                        const project = projectInfoMap[projectId];
                        const papers = filteredGroups.groups[projectId] || []; // Guard against undefined

                        return (
                            <Accordion
                                key={projectId}
                                title={
                                    <div className={styles.accordionTitle}>
                                        <span
                                            className={styles.projectTitle}
                                            style={{
                                                textDecoration: projectData?.isDeleted ? 'line-through' : 'none',
                                                opacity: projectData?.isDeleted ? 0.6 : 1
                                            }}
                                        >
                                            {project?.name || 'Unknown'}
                                        </span>
                                        <span className={styles.projectTotalCost}>{project?.cost.toFixed(4)} credits</span>
                                    </div>
                                }
                            >
                                {/* Show Project Subtasks (Intent/Query) */}
                                {usage.projectSubtaskUsedCredits
                                    .filter(subtask => subtask.projectId === projectId)
                                    .map(subtask => (
                                        <div key={`subtask-${projectId}`} style={{ marginBottom: 'var(--space-4)' }}>
                                            <h4 style={{
                                                fontSize: 'var(--text-sm)',
                                                fontWeight: 600,
                                                marginBottom: 'var(--space-2)',
                                                color: 'var(--text-secondary)'
                                            }}>
                                                Project Stages
                                            </h4>
                                            <table className={styles.innerTable}>
                                                <thead>
                                                    <tr>
                                                        <th>Stage</th>
                                                        <th style={{ textAlign: 'right' }}>Cost</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {subtask.stages.map(stage => (
                                                        <tr key={stage.stage}>
                                                            <td
                                                                style={{
                                                                    textTransform: 'capitalize',
                                                                    textDecoration: subtask.isDeleted ? 'line-through' : 'none',
                                                                    opacity: subtask.isDeleted ? 0.6 : 1
                                                                }}
                                                            >
                                                                {stage.stage}
                                                            </td>
                                                            <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                                                                {stage.totalCostCredits.toFixed(4)}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ))}

                                {/* Show Papers */}
                                {papers.length > 0 ? (
                                    <div>
                                        <h4 style={{
                                            fontSize: 'var(--text-sm)',
                                            fontWeight: 600,
                                            marginBottom: 'var(--space-2)',
                                            color: 'var(--text-secondary)'
                                        }}>
                                            Papers ({papers.length})
                                        </h4>
                                        {(() => {
                                            const currentPaperPage = paperPages[projectId] || 1;
                                            const totalPaperPages = Math.ceil(papers.length / paperPageSize);
                                            const startIdx = (currentPaperPage - 1) * paperPageSize;
                                            const paginatedPapers = papers.slice(startIdx, startIdx + paperPageSize);

                                            return (
                                                <>
                                                    <table className={styles.innerTable}>
                                                        <thead>
                                                            <tr>
                                                                <th>Paper Title</th>
                                                                <th style={{ textAlign: 'right' }}>Cost</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {paginatedPapers.map(paper => (
                                                                <tr key={paper.paperId}>
                                                                    <td
                                                                        style={{
                                                                            textDecoration: paper.isDeleted ? 'line-through' : 'none',
                                                                            opacity: paper.isDeleted ? 0.6 : 1
                                                                        }}
                                                                    >
                                                                        {paper.paperTitle}
                                                                    </td>
                                                                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>
                                                                        {paper.totalCostCredits.toFixed(4)}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                    {totalPaperPages > 1 && (
                                                        <div style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'center',
                                                            marginTop: 'var(--space-3)',
                                                            padding: '0 var(--space-2)'
                                                        }}>
                                                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                                                                Showing {startIdx + 1}-{Math.min(startIdx + paperPageSize, papers.length)} of {papers.length}
                                                            </span>
                                                            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={currentPaperPage === 1}
                                                                    onClick={() => setPaperPages(prev => ({ ...prev, [projectId]: currentPaperPage - 1 }))}
                                                                    leftIcon={<ChevronLeft size={14} />}
                                                                >
                                                                    Prev
                                                                </Button>
                                                                <span style={{ fontSize: 'var(--text-sm)', padding: '0 var(--space-2)', display: 'flex', alignItems: 'center' }}>
                                                                    {currentPaperPage} / {totalPaperPages}
                                                                </span>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    disabled={currentPaperPage === totalPaperPages}
                                                                    onClick={() => setPaperPages(prev => ({ ...prev, [projectId]: currentPaperPage + 1 }))}
                                                                    rightIcon={<ChevronRight size={14} />}
                                                                >
                                                                    Next
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            );
                                        })()}
                                    </div>
                                ) : null}

                                {/* Show empty state only if no subtasks and no papers */}
                                {papers.length === 0 && !usage.projectSubtaskUsedCredits.some(s => s.projectId === projectId) && (
                                    <div style={{ padding: 'var(--space-4)', color: 'var(--text-tertiary)', fontStyle: 'italic', fontSize: 'var(--text-sm)' }}>
                                        No usage recorded for this project.
                                    </div>
                                )}
                            </Accordion>
                        );
                    })}

                    {paginatedProjectIds.length === 0 && (
                        <div className={styles.emptyState}>
                            No projects found matching "{searchQuery}"
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className={styles.pagination}>
                        <div className={styles.paginationInfo}>
                            Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredGroups.projectIds.length)} of {filteredGroups.projectIds.length} projects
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
                            <span className={styles.pageIndicator}>
                                Page {currentPage} of {totalPages}
                            </span>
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
        </div>
    );
};
