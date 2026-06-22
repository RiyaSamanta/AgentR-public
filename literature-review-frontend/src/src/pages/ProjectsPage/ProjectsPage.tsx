// pages/ProjectsPage/ProjectsPage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, LayoutGrid, List as ListIcon, Download, Trash2, FileText, Coins, Clock, RefreshCw } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Spinner } from '@components/ui/Spinner';
import { Modal } from '@components/ui/Modal';
import { ProjectCard } from '../../components/features/ProjectCard';
import { useProjects } from '../../hooks/useProjects';
import { ProjectsService } from '../../services/projects.service';
import styles from './ProjectsPage.module.css';
import cardStyles from '../../components/features/ProjectCard/ProjectCard.module.css'; // Import card styles for shared status badges

export const ProjectsPage: React.FC = () => {
    const navigate = useNavigate();
    const { projects, isLoading, error, fetchProjects, deleteProject, exportProject } = useProjects();
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

    // Delete Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const filteredProjects = projects.filter((project) =>
        (project.name || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Initial Delete Click - Opens Modal
    const handleDeleteClick = (id: string) => {
        setProjectToDelete(id);
        setDeleteModalOpen(true);
    };

    // Confirmed Delete Action
    const handleConfirmDelete = async () => {
        if (!projectToDelete) return;

        setIsDeleting(true);
        try {
            await deleteProject(projectToDelete);
            setDeleteModalOpen(false);
            setProjectToDelete(null);
        } catch (err) {
            alert('Failed to delete project');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleExport = async (id: string, name: string) => {
        try {
            await exportProject(id, name);
        } catch (err) {
            alert('Failed to export project');
        }
    };

    const handleRetryIntent = async (projectId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await ProjectsService.reprocessIntent(projectId);
            await fetchProjects();
        } catch (error) {
            console.error('Failed to retry intent:', error);
            alert('Failed to retry intent analysis');
        }
    };

    const handleRetryQuery = async (projectId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await ProjectsService.reprocessSearchQueries(projectId);
            await fetchProjects();
        } catch (error) {
            console.error('Failed to retry query:', error);
            alert('Failed to retry query generation');
        }
    };

    const canRetry = (status: string | undefined) => {
        const s = status || 'NOT_INITIATED';
        return ['NOT_INITIATED', 'FAILED_INSUFFICIENT_CREDITS', 'FAILED_OTHER'].includes(s);
    };

    // Helper for Status Badge (reusing Card styles)
    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'EVALUATED': return cardStyles.statusCompleted;
            case 'UNDER_PROCESSING':
            case 'RE_INITIATED': return cardStyles.statusProcessing;
            case 'NOT_INITIATED': return cardStyles.statusPending;
            case 'FAILED_INSUFFICIENT_CREDITS': return cardStyles.statusFailedCredits;
            case 'FAILED_OTHER': return cardStyles.statusFailed;
            default: return '';
        }
    };



    // No mapping - display raw backend status
    const displayStatus = (backendStatus: string): string => {
        return backendStatus || 'NOT_INITIATED';
    };

    const projectToDeleteName = projects.find(p => p.id === projectToDelete)?.name;

    if (error) {
        return (
            <div className={styles.error}>
                <h2>Error Loading Projects</h2>
                <p>{error}</p>
                <Button onClick={() => fetchProjects()}>Try Again</Button>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1>My Research Projects</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                        <p style={{ margin: 0 }}>Manage and analyze your academic papers with AI</p>
                        <Button
                            variant="ghost"
                            size="sm"
                            leftIcon={<RefreshCw size={14} />}
                            onClick={() => fetchProjects()}
                            title="Refresh projects list"
                        >
                            Refresh
                        </Button>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>

                    <Button variant="primary" size="lg" leftIcon={<Plus size={20} />}
                        onClick={() => navigate('/projects/new')}>
                        New Project
                    </Button>
                </div>
            </div>

            <div className={styles.controls}>
                <div style={{ flex: 1 }}>
                    <Input type="search" placeholder="Search projects..." value={searchQuery}
                        onChange={setSearchQuery} leftIcon={<Search size={20} />} fullWidth />
                </div>

                <div className={styles.viewToggle}>
                    <button
                        className={`${styles.toggleBtn} ${viewMode === 'grid' ? styles.toggleBtnActive : ''}`}
                        onClick={() => setViewMode('grid')}
                        title="Grid View"
                    >
                        <LayoutGrid size={20} />
                    </button>
                    <button
                        className={`${styles.toggleBtn} ${viewMode === 'list' ? styles.toggleBtnActive : ''}`}
                        onClick={() => setViewMode('list')}
                        title="List View"
                    >
                        <ListIcon size={20} />
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div className={styles.loading}>
                    <Spinner size="lg" />
                    <p>Loading projects...</p>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className={styles.empty}>
                    <h2>{searchQuery ? 'No projects found' : 'No projects yet'}</h2>
                    <p>{searchQuery ? 'Try adjusting your search' : 'Create your first project to get started'}</p>
                    {!searchQuery && (
                        <Button variant="primary" leftIcon={<Plus size={20} />}
                            onClick={() => navigate('/projects/new')}>
                            Create Project
                        </Button>
                    )}
                </div>
            ) : viewMode === 'grid' ? (
                <div className={styles.grid}>
                    {filteredProjects.map((project) => (
                        <ProjectCard key={project.id} project={project}
                            onDelete={handleDeleteClick} onExport={handleExport} onRefresh={fetchProjects} />
                    ))}
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Project Name</th>
                                <th>Intent Status</th>
                                <th>Query Status</th>
                                <th>Papers</th>
                                <th>Credits</th>
                                <th>Last Updated</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProjects.map((project) => (
                                <tr key={project.id}>
                                    <td>
                                        <div
                                            className={styles.projectName}
                                            onClick={() => navigate(`/projects/${project.id}`)}
                                        >
                                            {project.name}
                                        </div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            {project.description?.substring(0, 50)}{project.description?.length > 50 ? '...' : ''}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`${cardStyles.status} ${getStatusStyle(displayStatus(project.intentProcessedStatus || 'NOT_INITIATED'))}`}>
                                            {displayStatus(project.intentProcessedStatus || 'NOT_INITIATED')}
                                        </span>
                                        {canRetry(project.intentProcessedStatus) && (
                                            <button
                                                className={styles.actionBtn}
                                                onClick={(e) => handleRetryIntent(project.id, e)}
                                                title="Retry Intent Analysis"
                                                style={{ marginLeft: '8px' }}
                                            >
                                                <RefreshCw size={14} />
                                            </button>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`${cardStyles.status} ${getStatusStyle(displayStatus(project.searchQueryProcessedStatus || 'NOT_INITIATED'))}`}>
                                            {displayStatus(project.searchQueryProcessedStatus || 'NOT_INITIATED')}
                                        </span>
                                        {canRetry(project.searchQueryProcessedStatus) && project.intentProcessedStatus === 'EVALUATED' && (
                                            <button
                                                className={styles.actionBtn}
                                                onClick={(e) => handleRetryQuery(project.id, e)}
                                                title="Retry Query Generation"
                                                style={{ marginLeft: '8px' }}
                                            >
                                                <RefreshCw size={14} />
                                            </button>
                                        )}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <FileText size={16} className={cardStyles.icon} />
                                            {project.paperCount || 0}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Coins size={16} className={cardStyles.icon} />
                                            {project.creditsUsed || 0}
                                        </div>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <Clock size={16} className={cardStyles.icon} />
                                            {new Date(project.updatedAt).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.tableActions}>
                                            <button
                                                className={styles.actionBtn}
                                                onClick={() => handleExport(project.id, project.name)}
                                                title="Export"
                                            >
                                                <Download size={18} />
                                            </button>
                                            <button
                                                className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                                onClick={() => handleDeleteClick(project.id)}
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                title="Delete Project"
            >
                <div>
                    <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                        Are you sure you want to delete <strong>{projectToDeleteName}</strong>?
                        This action will <strong>permanently delete</strong> the project and all associated papers.
                        This cannot be undone.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                        <Button variant="outline" onClick={() => setDeleteModalOpen(false)} disabled={isDeleting}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleConfirmDelete} isLoading={isDeleting} disabled={isDeleting}>
                            Delete Project
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

ProjectsPage.displayName = 'ProjectsPage';
