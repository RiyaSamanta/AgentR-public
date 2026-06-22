// pages/ProjectPapersPage/ProjectPapersPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Download, RefreshCw } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Card } from '@components/ui/Card';
import { Modal } from '@components/ui/Modal';
import { Spinner } from '@components/ui/Spinner';
import { ProjectsService, type Project } from '../../services/projects.service';
import { PaperList } from '../../components/features/PaperList';
import { UploadPapers } from '../../components/features/UploadPapers';
import styles from './ProjectPapersPage.module.css';

export const ProjectPapersPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<Project | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        if (!id) return;
        fetchProject();
    }, [id]);

    const fetchProject = async () => {
        try {
            const data = await ProjectsService.getProjectById(id!);
            setProject(data);
        } catch (error) {
            console.error('Failed to load project', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleExport = async () => {
        if (!id) return;
        try {
            const blob = await ProjectsService.exportProject(id);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            // Sanitize project name for filename (replace spaces and special chars)
            const sanitizedName = project?.name.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'project';
            a.download = `${sanitizedName}-report.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Failed to export project', error);
            alert('Failed to export project report');
        }
    };

    const handleRefresh = () => {
        // Refresh both project metadata and papers list
        fetchProject();
        setRefreshKey(prev => prev + 1); // Force PaperList to re-mount and fetch fresh data
    };

    if (isLoading) {
        return (
            <div className={styles.loading}>
                <Spinner size="lg" />
            </div>
        );
    }

    if (!project) {
        return (
            <div className={styles.error}>
                <h2>Project Not Found</h2>
                <Button onClick={() => navigate('/projects')}>Back to Projects</Button>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <Button variant="ghost" leftIcon={<ArrowLeft size={20} />}
                    onClick={() => navigate(`/projects/${id}`)}>
                    Back to Project
                </Button>
                <div className={styles.titleRow}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <h1>{project.name} - Papers</h1>
                            <Button
                                variant="ghost"
                                size="sm"
                                leftIcon={<RefreshCw size={20} />}
                                onClick={handleRefresh}
                                title="Refresh papers list"
                            >
                                Refresh
                            </Button>
                        </div>
                        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                            Project ID: <code style={{ fontFamily: 'var(--font-mono)', background: 'var(--bg-secondary)', padding: '2px 4px', borderRadius: '4px' }}>{project.id}</code>
                        </span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <Button variant="outline" leftIcon={<Download size={20} />} onClick={handleExport}>
                            Export Report
                        </Button>
                        <Button leftIcon={<Plus size={20} />} onClick={() => setIsUploadModalOpen(true)}>
                            Add Papers
                        </Button>
                    </div>
                </div>
                {project.description && (
                    <p className={styles.description}>{project.description}</p>
                )}
            </div>

            <Card className={styles.contentCard}>
                <PaperList
                    key={refreshKey}
                    projectId={id!}
                    projectName={project.name}
                    onUpdate={fetchProject}
                />
            </Card>

            <Modal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                title="Upload Research Papers"
            >
                <UploadPapers
                    projectId={id!}
                    onSuccess={(addedCount) => {
                        setIsUploadModalOpen(false);
                        // Optimistically update the paper count
                        if (addedCount && project) {
                            setProject(prev => prev ? ({ ...prev, paperCount: (prev.paperCount || 0) + addedCount }) : null);
                        }

                        // Also fetch fresh data to ensure consistency (e.g. if other fields changed contextually)
                        fetchProject();
                    }}
                    onCancel={() => setIsUploadModalOpen(false)}
                />
            </Modal>
        </div >
    );
};
