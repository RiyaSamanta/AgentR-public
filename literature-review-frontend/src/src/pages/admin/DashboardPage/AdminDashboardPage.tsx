// pages/admin/DashboardPage/AdminDashboardPage.tsx
import React, { useEffect, useState } from 'react';
import { Users, DollarSign, Activity, TrendingUp, BarChart2, PieChart as PieIcon } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend,
} from 'recharts';
import { AdminService } from '../../../services/admin.service';
import { Spinner } from '@components/ui/Spinner';
import styles from './AdminDashboardPage.module.css';

// ── Types ──────────────────────────────────────────────────────────────────────
interface MonthlyTrendRow { label: string; month: number; year: number; totalCostUsd: number; totalCalls: number; }
interface Top5User { userId: string; email: string; firstName: string | null; lastName: string | null; totalCostUsd: number; }
interface StageRow { stage: string; totalCostUsd: number; }
interface DashboardData {
    totalActiveUsers: number;
    currentMonth: { label: string; totalCostUsd: number; totalCalls: number };
    monthlyTrend: MonthlyTrendRow[];
    top5Users: Top5User[];
    stageBreakdown: StageRow[];
}

// ── Palette ────────────────────────────────────────────────────────────────────
const PRIMARY   = '#c8a84b';
const SECONDARY = '#4b8bc8';
const STAGE_COLORS: Record<string, string> = {
    score:   '#c8a84b',
    intent:  '#4b8bc8',
    queries: '#4bc87e',
};

// ── Helpers ────────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
    n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M`
    : n >= 1_000   ? `${(n / 1_000).toFixed(1)}K`
    : String(n);

const shortName = (u: Top5User) =>
    [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email.split('@')[0];

// ── Custom Tooltip ─────────────────────────────────────────────────────────────
const CostTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div className={styles.tooltip}>
            <p className={styles.tooltipLabel}>{label}</p>
            {payload.map((p: any) => (
                <p key={p.dataKey} style={{ color: p.color }}>
                    {p.name}: {p.dataKey.includes('Cost') ? `$${Number(p.value).toFixed(4)}` : fmt(p.value)}
                </p>
            ))}
        </div>
    );
};

const PieTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const { name, value } = payload[0];
    return (
        <div className={styles.tooltip}>
            <p className={styles.tooltipLabel} style={{ textTransform: 'capitalize' }}>{name}</p>
            <p style={{ color: STAGE_COLORS[name] ?? PRIMARY }}>${Number(value).toFixed(4)}</p>
        </div>
    );
};

// ── KPI Card ───────────────────────────────────────────────────────────────────
const KpiCard: React.FC<{ icon: React.ReactNode; label: string; value: string; sub?: string; accent?: boolean }> = ({ icon, label, value, sub, accent }) => (
    <div className={`${styles.kpiCard} ${accent ? styles.kpiCardAccent : ''}`}>
        <div className={styles.kpiIconWrap}>{icon}</div>
        <div className={styles.kpiBody}>
            <span className={styles.kpiLabel}>{label}</span>
            <span className={styles.kpiValue}>{value}</span>
            {sub && <span className={styles.kpiSub}>{sub}</span>}
        </div>
    </div>
);

// ── Chart Card ─────────────────────────────────────────────────────────────────
const ChartCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className={styles.chartCard}>
        <div className={styles.chartHeader}>
            {icon}
            <h2 className={styles.chartTitle}>{title}</h2>
        </div>
        {children}
    </div>
);

// ── Page ───────────────────────────────────────────────────────────────────────
export const AdminDashboardPage: React.FC = () => {
    const [data, setData]       = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState('');

    useEffect(() => {
        (async () => {
            try {
                const res = await AdminService.getDashboardStats();
                setData(res as DashboardData);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load dashboard');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) return (
        <div className={styles.centered}><Spinner size="lg" /><p>Loading dashboard…</p></div>
    );
    if (error) return <div className={styles.errorBox} role="alert">{error}</div>;
    if (!data)  return null;

    const { totalActiveUsers, currentMonth, monthlyTrend, top5Users, stageBreakdown } = data;

    const top5ChartData = top5Users.map((u) => ({
        name: shortName(u),
        totalCostUsd: u.totalCostUsd,
    }));

    const pieData = stageBreakdown.map((s) => ({
        name: s.stage,
        value: s.totalCostUsd,
    }));

    const totalStageCost = stageBreakdown.reduce((s, r) => s + r.totalCostUsd, 0);

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Dashboard</h1>
                <p className={styles.pageSubtitle}>{currentMonth.label} overview — LLM usage &amp; cost analytics</p>
            </div>

            {/* ── KPI Cards ── */}
            <div className={styles.kpiGrid}>
                <KpiCard
                    icon={<Users size={22} />}
                    label="Total Active Users"
                    value={String(totalActiveUsers)}
                    accent
                />
                <KpiCard
                    icon={<DollarSign size={22} />}
                    label="LLM Cost This Month"
                    value={`$${currentMonth.totalCostUsd.toFixed(4)}`}
                    sub={currentMonth.label}
                    accent
                />
                <KpiCard
                    icon={<Activity size={22} />}
                    label="LLM Calls This Month"
                    value={fmt(currentMonth.totalCalls)}
                    sub={currentMonth.label}
                />
            </div>

            {/* ── Trend Charts Row ── */}
            <div className={styles.chartsRow}>
                <ChartCard title="Monthly Cost Trend (Last 3 Months)" icon={<TrendingUp size={16} />}>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={monthlyTrend} margin={{ top: 8, right: 16, left: 0, bottom: 0 }} barSize={36}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-gray-200)" vertical={false} />
                            <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                            <YAxis tickFormatter={(v) => `$${v.toFixed(3)}`} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} width={60} />
                            <Tooltip content={<CostTooltip />} cursor={{ fill: 'rgba(200,168,75,0.07)' }} />
                            <Bar dataKey="totalCostUsd" name="Cost (USD)" fill={PRIMARY} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                <ChartCard title="Monthly LLM Calls Trend (Last 3 Months)" icon={<BarChart2 size={16} />}>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={monthlyTrend} margin={{ top: 8, right: 16, left: 0, bottom: 0 }} barSize={36}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-gray-200)" vertical={false} />
                            <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                            <YAxis tickFormatter={fmt} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} width={40} />
                            <Tooltip content={<CostTooltip />} cursor={{ fill: 'rgba(75,139,200,0.07)' }} />
                            <Bar dataKey="totalCalls" name="Calls" fill={SECONDARY} radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            </div>

            {/* ── Bottom Row: Top 5 + Stage Pie ── */}
            <div className={styles.chartsRow}>
                <ChartCard title="Top 5 Users by LLM Cost — This Month" icon={<TrendingUp size={16} />}>
                    {top5ChartData.length === 0 ? (
                        <p className={styles.empty}>No usage data for this month.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={top5ChartData} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 0 }} barSize={20}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-gray-200)" horizontal={false} />
                                <XAxis type="number" tickFormatter={(v) => `$${v.toFixed(3)}`} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} />
                                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12, fill: 'var(--text-primary)' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CostTooltip />} cursor={{ fill: 'rgba(200,168,75,0.07)' }} />
                                <Bar dataKey="totalCostUsd" name="Cost (USD)" fill={PRIMARY} radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </ChartCard>

                <ChartCard title="LLM Usage by Stage — This Month" icon={<PieIcon size={16} />}>
                    {pieData.length === 0 ? (
                        <p className={styles.empty}>No stage data for this month.</p>
                    ) : (
                        <div className={styles.pieWrap}>
                            <ResponsiveContainer width="100%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={85}
                                        paddingAngle={3}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry) => (
                                            <Cell key={entry.name} fill={STAGE_COLORS[entry.name] ?? '#aaa'} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<PieTooltip />} />
                                    <Legend
                                        formatter={(value) => <span style={{ fontSize: 12, textTransform: 'capitalize', color: 'var(--text-primary)' }}>{value}</span>}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className={styles.pieCenterLabel}>
                                <span className={styles.pieCenterValue}>${totalStageCost.toFixed(4)}</span>
                                <span className={styles.pieCenterSub}>total</span>
                            </div>
                        </div>
                    )}
                </ChartCard>
            </div>
        </div>
    );
};

AdminDashboardPage.displayName = 'AdminDashboardPage';
