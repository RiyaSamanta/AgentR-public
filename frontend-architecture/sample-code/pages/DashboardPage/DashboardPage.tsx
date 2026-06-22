// pages/DashboardPage/DashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { Button } from '../../components/ui/Button/Button';
import { Input } from '../../components/ui/Input/Input';
import { Card } from '../../components/ui/Card/Card';
import { ProjectCard } from '../../components/features/ProjectCard/ProjectCard';
import { CreditsBalance } from '../../components/features/CreditsBalance/CreditsBalance';
import { EmptyState } from '../../components/ui/EmptyState/EmptyState';
import { Spinner } from '../../components/ui/Spinner/Spinner';

import { useProjects } from '../../hooks/useProjects';
import { useCredits } from '../../hooks/useCredits';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../contexts/ToastContext';

import styles from './DashboardPage.module.css';

export const DashboardPage: React.FC = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();

    const { projects, isLoading, error, fetchProjects, deleteProject } = useProjects();
    const { balance, refreshBalance } = useCredits();

    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<string>('all');

    const debouncedSearch = useDebounce(searchQuery, 300);

    useEffect(() => {
        fetchProjects();
        refreshBalance();
    }, []);

    // Filter projects based on search and status
    const filteredProjects = projects.filter((project) => {
        const matchesSearch =
            project.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            project.description.toLowerCase().includes(debouncedSearch.toLowerCase());

        const matchesStatus =
            filterStatus === 'all' ||
            project.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const handleCreateProject = () => {
        navigate('/projects/new');
    };

    const handleViewProject = (id: string) => {
        navigate(`/projects/${id}`);
    };

    const handleEditProject = (id: string) => {
        navigate(`/projects/${id}/edit`);
    };

    const handleDeleteProject = async (id: string) => {
        if (!confirm('Are you sure you want to delete this project? This will also delete all associated papers.')) {
            return;
        }

        try {
            await deleteProject(id);
            showToast('Project deleted successfully', 'success');
            fetchProjects(); // Refresh list
        } catch (err) {
            showToast('Failed to delete project', 'error');
        }
    };

    // Calculate stats
    const stats = {
        totalProjects: projects.length,
        activeProjects: projects.filter(p => p.status === 'COMPLETED').length,
        totalPapers: projects.reduce((sum, p) => sum + (p.paperCount || 0), 0),
        creditsUsed: projects.reduce((sum, p) => sum + (p.creditsUsed || 0), 0),
    };

    if (error) {
        return (
            <div className={styles.errorContainer}>
                <Card variant="bordered">
                    <div className={styles.errorContent}>
                        <h2>Error Loading Projects</h2>
                        <p>{error}</p>
                        <Button onClick={() => fetchProjects()}>Try Again</Button>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className={styles.dashboard}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div>
                        <h1>My Research Projects</h1>
                        <p className={styles.subtitle}>
                            Manage and analyze your academic papers with AI
                        </p>
                    </div>
                    <Button
                        variant="primary"
                        size="lg"
                        leftIcon={<Plus size={20} />}
                        onClick={handleCreateProject}
                    >
                        New Project
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <Card variant="bordered">
                    <div className={styles.statCard}>
                        <div className={styles.statLabel}>Total Projects</div>
                        <div className={styles.statValue}>{stats.totalProjects}</div>
                    </div>
                </Card>

                <Card variant="bordered">
                    <div className={styles.statCard}>
                        <div className={styles.statLabel}>Active Projects</div>
                        <div className={styles.statValue}>{stats.activeProjects}</div>
                    </div>
                </Card>

                <Card variant="bordered">
                    <div className={styles.statCard}>
                        <div className={styles.statLabel}>Total Papers</div>
                        <div className={styles.statValue}>{stats.totalPapers}</div>
                    </div>
                </Card>

                <Card variant="bordered">
                    <CreditsBalance balance={balance} creditsUsed={stats.creditsUsed} />
                </Card>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                <Input
                    type="search"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={setSearchQuery}
                    leftIcon={<Search size={20} />}
                    fullWidth
                />

                <div className={styles.filterButtons}>
                    <Button
                        variant={filterStatus === 'all' ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => setFilterStatus('all')}
                    >
                        All
                    </Button>
                    <Button
                        variant={filterStatus === 'COMPLETED' ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => setFilterStatus('COMPLETED')}
                    >
                        Completed
                    </Button>
                    <Button
                        variant={filterStatus === 'PROCESSING' ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => setFilterStatus('PROCESSING')}
                    >
                        Processing
                    </Button>
                    <Button
                        variant={filterStatus === 'FAILED' ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => setFilterStatus('FAILED')}
                    >
                        Failed
                    </Button>
                </div>
            </div>

            {/* Projects List */}
            <div className={styles.projectsSection}>
                {isLoading ? (
                    <div className={styles.loadingContainer}>
                        <Spinner size="lg" />
                        <p>Loading your projects...</p>
                    </div>
                ) : filteredProjects.length === 0 ? (
                    <EmptyState
                        title={searchQuery ? 'No projects found' : 'No projects yet'}
                        description={
                            searchQuery
                                ? 'Try adjusting your search or filters'
                                : 'Create your first research project to get started'
                        }
                        action={
                            !searchQuery && (
                                <Button
                                    variant="primary"
                                    leftIcon={<Plus size={20} />}
                                    onClick={handleCreateProject}
                                >
                                    Create Project
                                </Button>
                            )
                        }
                    />
                ) : (
                    <div className={styles.projectsGrid}>
                        {filteredProjects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onView={handleViewProject}
                                onEdit={handleEditProject}
                                onDelete={handleDeleteProject}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

DashboardPage.displayName = 'DashboardPage';
