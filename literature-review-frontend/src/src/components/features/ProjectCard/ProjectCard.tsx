// components/features/ProjectCard/ProjectCard.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderOpen, FileText, Coins, Clock, MoreVertical, Trash2, Download, RefreshCw } from 'lucide-react';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { ProjectsService, type Project } from '../../../services/projects.service';
import styles from './ProjectCard.module.css';

interface ProjectCardProps {
    project: Project;
    onDelete: (id: string) => void;
    onExport: (id: string, name: string) => void;
    onRefresh: () => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onDelete, onExport, onRefresh }) => {
    const navigate = useNavigate();
    const [showMenu, setShowMenu] = React.useState(false);
    const menuRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowMenu(false);
            }
        };

        if (showMenu) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showMenu]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'EVALUATED': return styles.statusCompleted;
            case 'UNDER_PROCESSING':
            case 'RE_INITIATED': return styles.statusProcessing;
            case 'NOT_INITIATED': return styles.statusPending;
            case 'FAILED_INSUFFICIENT_CREDITS': return styles.statusFailedCredits;
            case 'FAILED_OTHER': return styles.statusFailed;
            default: return '';
        }
    };

    const handleRetryIntent = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await ProjectsService.reprocessIntent(project.id);
            onRefresh();
        } catch (error) {
            console.error('Failed to retry intent:', error);
            alert('Failed to retry intent analysis');
        }
    };

    const handleRetryQuery = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await ProjectsService.reprocessSearchQueries(project.id);
            onRefresh();
        } catch (error) {
            console.error('Failed to retry query:', error);
            alert('Failed to retry query generation');
        }
    };

    const canRetry = (status: string | undefined) => {
        const s = status || 'NOT_INITIATED';
        return ['NOT_INITIATED', 'FAILED_INSUFFICIENT_CREDITS', 'FAILED_OTHER'].includes(s);
    };

    const intentStatus = project.intentProcessedStatus || 'NOT_INITIATED';
    const queryStatus = project.searchQueryProcessedStatus || 'NOT_INITIATED';

    return (
        <Card variant="bordered" isHoverable className={styles.card}>
            <div className={styles.header}>
                <div className={styles.titleRow}>
                    <FolderOpen size={20} className={styles.icon} />
                    <h3 onClick={() => navigate(`/projects/${project.id}`)}>{project.name}</h3>
                </div>
                <div className={styles.actions} ref={menuRef}>
                    <button className={styles.menuBtn} onClick={() => setShowMenu(!showMenu)}>
                        <MoreVertical size={18} />
                    </button>
                    {showMenu && (
                        <div className={styles.menu}>
                            <button onClick={() => onExport(project.id, project.name)}>
                                <Download size={16} /> Export
                            </button>
                            <button onClick={() => onDelete(project.id)} className={styles.deleteBtn}>
                                <Trash2 size={16} /> Delete
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className={styles.statusRow}>
                <div className={styles.statusGroup}>
                    <span className={styles.statusLabel}>Intent:</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span className={`${styles.status} ${getStatusColor(intentStatus)}`}>
                            {intentStatus}
                        </span>
                        {canRetry(intentStatus) && (
                            <button
                                className={styles.menuBtn}
                                onClick={handleRetryIntent}
                                title="Retry Intent Analysis"
                                style={{ width: '20px', height: '20px', padding: 0 }}
                            >
                                <RefreshCw size={12} />
                            </button>
                        )}
                    </div>
                </div>
                <div className={styles.statusGroup}>
                    <span className={styles.statusLabel}>Query:</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <span className={`${styles.status} ${getStatusColor(queryStatus)}`}>
                            {queryStatus}
                        </span>
                        {canRetry(queryStatus) && intentStatus === 'EVALUATED' && (
                            <button
                                className={styles.menuBtn}
                                onClick={handleRetryQuery}
                                title="Retry Query Generation"
                                style={{ width: '20px', height: '20px', padding: 0 }}
                            >
                                <RefreshCw size={12} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <p className={styles.description}>{project.description}</p>

            <div className={styles.stats}>
                <div className={styles.stat}>
                    <FileText size={16} />
                    <span>{project.paperCount || 0} Papers</span>
                </div>
                <div className={styles.stat}>
                    <Coins size={16} />
                    <span>{project.creditsUsed || 0} Credits</span>
                </div>
                <div className={styles.stat}>
                    <Clock size={16} />
                    <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
            </div>

            <Button variant="outline" fullWidth onClick={() => navigate(`/projects/${project.id}`)}>
                View Details
            </Button>
        </Card>
    );
};

ProjectCard.displayName = 'ProjectCard';
