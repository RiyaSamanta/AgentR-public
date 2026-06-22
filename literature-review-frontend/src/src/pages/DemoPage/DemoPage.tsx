// pages/DemoPage/DemoPage.tsx
import React, { useState } from 'react';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Card } from '@components/ui/Card';
import { Spinner } from '@components/ui/Spinner';
import { Search, Plus, Trash2 } from 'lucide-react';
import styles from './DemoPage.module.css';

export const DemoPage: React.FC = () => {
    const [inputValue, setInputValue] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (!inputValue) {
            setError('This field is required');
            return;
        }
        setError('');
        // Simulate submission
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1>Component Demo</h1>
                <p>Phase 1 Complete - All atomic components working!</p>
            </div>

            <div className={styles.grid}>
                {/* Buttons Demo */}
                <Card header={<h3>Buttons</h3>}>
                    <div className={styles.section}>
                        <h4>Variants</h4>
                        <div className={styles.row}>
                            <Button variant="primary">Primary</Button>
                            <Button variant="secondary">Secondary</Button>
                            <Button variant="outline">Outline</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Button variant="danger">Danger</Button>
                        </div>

                        <h4>Sizes</h4>
                        <div className={styles.row}>
                            <Button size="sm">Small</Button>
                            <Button size="md">Medium</Button>
                            <Button size="lg">Large</Button>
                        </div>

                        <h4>With Icons</h4>
                        <div className={styles.row}>
                            <Button leftIcon={<Plus size={20} />}>Create</Button>
                            <Button rightIcon={<Search size={20} />} variant="outline">Search</Button>
                            <Button leftIcon={<Trash2 size={20} />} variant="danger">Delete</Button>
                        </div>

                        <h4>States</h4>
                        <div className={styles.row}>
                            <Button isLoading>Loading...</Button>
                            <Button isDisabled>Disabled</Button>
                        </div>
                    </div>
                </Card>

                {/* Inputs Demo */}
                <Card header={<h3>Inputs</h3>}>
                    <div className={styles.section}>
                        <Input
                            label="Email"
                            type="email"
                            placeholder="Enter your email"
                            value={inputValue}
                            onChange={setInputValue}
                            error={error}
                            required
                        />

                        <Input
                            label="Search"
                            type="search"
                            placeholder="Search..."
                            leftIcon={<Search size={20} />}
                        />

                        <Input
                            label="Password"
                            type="password"
                            placeholder="Enter password"
                            helperText="Must be at least 8 characters"
                        />

                        <Button onClick={handleSubmit} fullWidth>
                            Submit
                        </Button>
                    </div>
                </Card>

                {/* Cards Demo */}
                <Card header={<h3>Cards</h3>}>
                    <div className={styles.section}>
                        <Card variant="default">
                            <p>Default Card</p>
                        </Card>

                        <Card variant="bordered">
                            <p>Bordered Card</p>
                        </Card>

                        <Card variant="elevated" isHoverable>
                            <p>Elevated Hoverable Card</p>
                        </Card>
                    </div>
                </Card>

                {/* Spinner Demo */}
                <Card header={<h3>Spinners</h3>}>
                    <div className={styles.section}>
                        <div className={styles.row}>
                            <Spinner size="sm" />
                            <Spinner size="md" />
                            <Spinner size="lg" />
                        </div>
                    </div>
                </Card>
            </div>

            {/* Status */}
            <Card variant="elevated" className={styles.status}>
                <h2>✅ Phase 1 Complete!</h2>
                <ul>
                    <li>✓ Vite + React + TypeScript</li>
                    <li>✓ Design System CSS</li>
                    <li>✓ Atomic Components (Button, Input, Card, Spinner)</li>
                    <li>✓ Layout Components (AppLayout)</li>
                    <li>✓ Routing (React Router)</li>
                </ul>
                <p><strong>Progress:</strong> 100% of Phase 1</p>
            </Card>
        </div>
    );
};

DemoPage.displayName = 'DemoPage';
