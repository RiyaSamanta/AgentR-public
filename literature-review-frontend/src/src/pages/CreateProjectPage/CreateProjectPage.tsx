// pages/CreateProjectPage/CreateProjectPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Card } from '@components/ui/Card';
import { useProjects } from '../../hooks/useProjects';
import styles from './CreateProjectPage.module.css';

export const CreateProjectPage: React.FC = () => {
    const navigate = useNavigate();
    const { createProject } = useProjects();

    const [name, setName] = useState('');
    const [userIdea, setUserIdea] = useState('');
    const [errors, setErrors] = useState<any>({});
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const validate = () => {
        const newErrors: any = {};
        if (!name.trim()) newErrors.name = 'Project name is required';
        if (!userIdea.trim()) newErrors.userIdea = 'Research idea is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsLoading(true);
        try {
            // Only send name and userIdea (description removed)
            await createProject({ name, description: '', userIdea });
            setShowSuccessModal(true);
        } catch (err) {
            setErrors({ general: err instanceof Error ? err.message : 'Failed to create project' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleModalClose = () => {
        setShowSuccessModal(false);
        navigate('/projects');
    };

    return (
        <div className={styles.page}>
            <Button variant="ghost" leftIcon={<ArrowLeft size={20} />}
                onClick={() => navigate('/projects')}>
                Back to Projects
            </Button>

            <div className={styles.container}>
                <Card className={styles.card}>
                    <div className={styles.header}>
                        <h1>Create New Project</h1>
                        <p>Start analyzing academic papers with AI</p>
                    </div>

                    <form onSubmit={handleSubmit} className={styles.form}>
                        {errors.general && <div className={styles.errorBanner}>{errors.general}</div>}

                        <Input label="Project Name" placeholder="e.g., Machine Learning Survey 2024"
                            value={name} onChange={setName} error={errors.name} required fullWidth />

                        <div className={styles.field}>
                            <label>Your Research Idea <span className={styles.required}>*</span></label>
                            <textarea className={styles.textarea} rows={6}
                                placeholder="Describe your research idea, problem statement, proposed solution, and expected impact..."
                                value={userIdea} onChange={(e) => setUserIdea(e.target.value)} required />
                            {errors.userIdea && <span className={styles.error}>{errors.userIdea}</span>}
                            <span className={styles.helper}>
                                This will be analyzed by AI to extract intent, generate search queries, and evaluate papers.
                            </span>
                        </div>

                        <div className={styles.actions}>
                            <Button type="button" variant="outline" onClick={() => navigate('/projects')}>
                                Cancel
                            </Button>
                            <Button type="submit" isLoading={isLoading}>
                                Create Project
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>

            {/* Success Modal */}
            {showSuccessModal && (
                <div className={styles.modalOverlay} onClick={handleModalClose}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalIcon}>
                            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                                <circle cx="32" cy="32" r="32" fill="#10B981" fillOpacity="0.1" />
                                <path d="M20 32L28 40L44 24" stroke="#10B981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <h2 className={styles.modalTitle}>Project Created Successfully!</h2>
                        <p className={styles.modalMessage}>
                            Your project "<strong>{name}</strong>" has been created and is now being processed by AI.
                        </p>
                        <p className={styles.modalSubtext}>
                            The AI will analyze your research idea to extract intent, generate search queries, and prepare for paper evaluation. This may take a few moments.
                        </p>
                        <div className={styles.modalActions}>
                            <Button onClick={handleModalClose} fullWidth>
                                Go to Projects
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

CreateProjectPage.displayName = 'CreateProjectPage';
