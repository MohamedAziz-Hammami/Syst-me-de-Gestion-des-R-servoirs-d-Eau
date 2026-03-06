import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Grid,
    Paper,
    Typography,
    CircularProgress,
    IconButton,
    Tooltip,
    alpha,
    Fade,
    Chip,
    Stack,
} from '@mui/material';
import {
    Refresh,
    WaterDrop,
    TrendingUp,
    Assessment,
    ShowChart,
    BarChart as BarChartIcon,
} from '@mui/icons-material';
import {
    BarChart,
    Bar,
    PieChart,
    Pie,
    LineChart,
    Line,
    AreaChart,
    Area,
    ComposedChart,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer,
    Cell,
} from 'recharts';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatCard } from '../components/shared/StatCard';
import { GRADIENTS } from '../constants/colors';
import { formatVolume, formatPercentage } from '../utils/formatters';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';

// Professional Color Palette
const CHART_COLORS = {
    primary: ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899'],
    success: ['#10b981', '#059669', '#047857'],
    warning: ['#f59e0b', '#d97706', '#b45309'],
    danger: ['#ef4444', '#dc2626', '#b91c1c'],
    info: ['#3b82f6', '#2563eb', '#1d4ed8'],
    gradient: {
        purple: ['#667eea', '#764ba2'],
        blue: ['#4facfe', '#00f2fe'],
        green: ['#43e97b', '#38f9d7'],
        orange: ['#fa709a', '#fee140'],
    }
};

// Custom Professional Tooltip
const ProfessionalTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <Paper
                elevation={8}
                sx={{
                    p: 2.5,
                    borderRadius: 2.5,
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,1) 100%)',
                    border: '1px solid rgba(102, 126, 234, 0.2)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.15), 0 0 0 1px rgba(102, 126, 234, 0.1)',
                    minWidth: 200,
                }}
            >
                <Typography variant="subtitle2" fontWeight={800} gutterBottom sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 1.5,
                }}>
                    {label}
                </Typography>
                {payload.map((entry: any, index: number) => (
                    <Stack key={index} direction="row" justifyContent="space-between" alignItems="center" spacing={2} sx={{ mb: 0.5 }}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: entry.color }} />
                            <Typography variant="caption" fontWeight={600} color="text.secondary">
                                {entry.name}:
                            </Typography>
                        </Stack>
                        <Typography variant="caption" fontWeight={800} sx={{ color: entry.color }}>
                            {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
                        </Typography>
                    </Stack>
                ))}
            </Paper>
        );
    }
    return null;
};

// Chart Container Component
const ChartCard: React.FC<{ title: string; subtitle: string; icon: React.ReactNode; children: React.ReactNode; delay?: number }> = ({
    title,
    subtitle,
    icon,
    children,
    delay = 0
}) => (
    <Fade in timeout={800 + delay}>
        <Paper
            elevation={0}
            sx={{
                p: 3.5,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                border: '1px solid rgba(102, 126, 234, 0.08)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                    boxShadow: '0 16px 48px rgba(102, 126, 234, 0.12)',
                    transform: 'translateY(-8px)',
                    border: '1px solid rgba(102, 126, 234, 0.15)',
                },
            }}
        >
            <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                <Box
                    sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 2.5,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 8px 24px rgba(102, 126, 234, 0.25)',
                    }}
                >
                    {icon}
                </Box>
                <Box flex={1}>
                    <Typography variant="h6" fontWeight={800} sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 0.5,
                    }}>
                        {title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        {subtitle}
                    </Typography>
                </Box>
            </Stack>
            {children}
        </Paper>
    </Fade>
);

export const OverviewPage: React.FC = () => {
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await reservoirApi.getAll();
            setReservoirs(data);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Calculations
    const totalCapacity = reservoirs.reduce((sum, r) => sum + r.capacite_max, 0);
    const totalCurrent = reservoirs.reduce((sum, r) => sum + r.niveau_actuel, 0);
    const avgUtilization = totalCapacity > 0 ? (totalCurrent / totalCapacity) * 100 : 0;

    const reservoirStats = reservoirs.map(r => {
        const utilization = (r.niveau_actuel / r.capacite_max) * 100;
        const maxPct = (r.seuil_max / r.capacite_max) * 100;
        const minPct = (r.seuil_min / r.capacite_max) * 100;
        const status = utilization >= maxPct ? 'critical' : utilization <= minPct ? 'warning' : 'normal';
        return { ...r, utilization, status };
    });

    const criticalCount = reservoirStats.filter(r => r.status === 'critical').length;
    const warningCount = reservoirStats.filter(r => r.status === 'warning').length;
    const normalCount = reservoirStats.filter(r => r.status === 'normal').length;

    // Chart Data
    const capacityData = reservoirs.map((r, index) => ({
        name: r.nom,
        'Capacité Max': r.capacite_max,
        'Niveau Actuel': r.niveau_actuel,
        'Disponible': r.capacite_max - r.niveau_actuel,
        color: CHART_COLORS.primary[index % CHART_COLORS.primary.length],
    }));

    const statusData = [
        { name: 'Normal', value: normalCount, color: '#10b981' },
        { name: 'Alerte', value: warningCount, color: '#f59e0b' },
        { name: 'Critique', value: criticalCount, color: '#ef4444' },
    ].filter(item => item.value > 0);

    const utilizationData = reservoirs.map(r => ({
        name: r.nom,
        'Utilisation': parseFloat(((r.niveau_actuel / r.capacite_max) * 100).toFixed(1)),
        'Seuil Min': parseFloat(((r.seuil_min / r.capacite_max) * 100).toFixed(1)),
        'Seuil Max': parseFloat(((r.seuil_max / r.capacite_max) * 100).toFixed(1)),
    }));

    const volumeData = reservoirs.map(r => ({
        name: r.nom || 'Sans nom',
        'Volume Actuel': r.niveau_actuel || 0,
        'Capacité Totale': r.capacite_max || 0,
    }));

    if (loading) {
        return (
            <DashboardLayout>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                    <Stack alignItems="center" spacing={3}>
                        <CircularProgress size={64} thickness={4} sx={{ color: '#667eea' }} />
                        <Typography variant="h6" fontWeight={700} sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>
                            Chargement des données...
                        </Typography>
                    </Stack>
                </Box>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <Container maxWidth="xl" sx={{ py: 4 }}>
                {/* Header */}
                <Fade in timeout={400}>
                    <Box sx={{ mb: 5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="h3" fontWeight={900} gutterBottom sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                    letterSpacing: '-0.02em',
                                }}>
                                    📊 Vue d'ensemble
                                </Typography>
                                <Typography variant="body1" color="text.secondary" fontWeight={600} sx={{ mb: 2 }}>
                                    Analyse complète et en temps réel de tous vos réservoirs
                                </Typography>
                                <Stack direction="row" spacing={1}>
                                    <Chip
                                        label={`${reservoirs.length} Réservoirs`}
                                        size="small"
                                        sx={{
                                            bgcolor: alpha('#667eea', 0.1),
                                            color: '#667eea',
                                            fontWeight: 700,
                                        }}
                                    />
                                    <Chip
                                        label={`${formatPercentage(avgUtilization)} Utilisation`}
                                        size="small"
                                        sx={{
                                            bgcolor: alpha('#10b981', 0.1),
                                            color: '#10b981',
                                            fontWeight: 700,
                                        }}
                                    />
                                </Stack>
                            </Box>
                            <Tooltip title="Actualiser les données">
                                <IconButton
                                    onClick={loadData}
                                    sx={{
                                        width: 56,
                                        height: 56,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        color: 'white',
                                        boxShadow: '0 8px 24px rgba(102, 126, 234, 0.25)',
                                        '&:hover': {
                                            background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                                            transform: 'rotate(180deg) scale(1.05)',
                                            boxShadow: '0 12px 32px rgba(102, 126, 234, 0.35)',
                                        },
                                        transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                                    }}
                                >
                                    <Refresh sx={{ fontSize: 28 }} />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Box>
                </Fade>

                {/* Main Stats */}
                <Grid container spacing={3} sx={{ mb: 5 }}>
                    {[
                        { icon: <WaterDrop sx={{ fontSize: 32, color: 'white' }} />, title: "Total Réservoirs", value: reservoirs.length, gradient: GRADIENTS.primary, subtitle: `${normalCount} normaux • ${warningCount} alertes • ${criticalCount} critiques` },
                        { icon: <Assessment sx={{ fontSize: 32, color: 'white' }} />, title: "Capacité Totale", value: formatVolume(totalCapacity), gradient: GRADIENTS.success, subtitle: "Volume maximum disponible" },
                        { icon: <TrendingUp sx={{ fontSize: 32, color: 'white' }} />, title: "Volume Actuel", value: formatVolume(totalCurrent), gradient: GRADIENTS.info, subtitle: `${formatPercentage(avgUtilization)} de la capacité` },
                        { icon: <ShowChart sx={{ fontSize: 32, color: 'white' }} />, title: "Utilisation Moyenne", value: formatPercentage(avgUtilization), gradient: avgUtilization > 80 ? GRADIENTS.warning : GRADIENTS.ocean, subtitle: "Taux d'occupation global" },
                    ].map((stat, index) => (
                        <Grid item xs={12} sm={6} lg={3} key={index}>
                            <Fade in timeout={600 + index * 100}>
                                <div>
                                    <StatCard {...stat} />
                                </div>
                            </Fade>
                        </Grid>
                    ))}
                </Grid>

                {/* Charts Grid */}
                <Grid container spacing={4}>
                    {/* Capacity Comparison - Composed Chart */}
                    <Grid item xs={12} lg={8}>
                        <ChartCard
                            title="Analyse des Capacités"
                            subtitle="Comparaison détaillée par réservoir"
                            icon={<BarChartIcon sx={{ fontSize: 32, color: 'white' }} />}
                            delay={0}
                        >
                            <ResponsiveContainer width="100%" height={350}>
                                <ComposedChart data={capacityData}>
                                    <defs>
                                        <linearGradient id="gradCapacity" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#667eea" stopOpacity={0.9} />
                                            <stop offset="100%" stopColor="#764ba2" stopOpacity={0.6} />
                                        </linearGradient>
                                        <linearGradient id="gradCurrent" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#10b981" stopOpacity={0.9} />
                                            <stop offset="100%" stopColor="#059669" stopOpacity={0.6} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                        axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                        axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                    />
                                    <RechartsTooltip content={<ProfessionalTooltip />} />
                                    <Legend
                                        wrapperStyle={{ fontWeight: 700, fontSize: 14 }}
                                        iconType="circle"
                                    />
                                    <Bar
                                        dataKey="Capacité Max"
                                        fill="url(#gradCapacity)"
                                        radius={[10, 10, 0, 0]}
                                        maxBarSize={60}
                                    />
                                    <Bar
                                        dataKey="Niveau Actuel"
                                        fill="url(#gradCurrent)"
                                        radius={[10, 10, 0, 0]}
                                        maxBarSize={60}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="Disponible"
                                        stroke="#f59e0b"
                                        strokeWidth={3}
                                        dot={{ r: 6, fill: '#f59e0b', strokeWidth: 3, stroke: '#fff' }}
                                    />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </Grid>

                    {/* Status Distribution - Donut Chart */}
                    <Grid item xs={12} lg={4}>
                        <ChartCard
                            title="Distribution des Statuts"
                            subtitle="Répartition par état de fonctionnement"
                            icon={<ShowChart sx={{ fontSize: 32, color: 'white' }} />}
                            delay={100}
                        >
                            <ResponsiveContainer width="100%" height={350}>
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}\n${(percent * 100).toFixed(0)}%`}
                                        outerRadius={110}
                                        innerRadius={70}
                                        fill="#8884d8"
                                        dataKey="value"
                                        paddingAngle={3}
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.color}
                                                stroke="#fff"
                                                strokeWidth={3}
                                            />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip content={<ProfessionalTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </Grid>

                    {/* Utilization Trends - Area + Line Chart */}
                    <Grid item xs={12} lg={7}>
                        <ChartCard
                            title="Taux d'Utilisation"
                            subtitle="Analyse avec seuils critiques"
                            icon={<TrendingUp sx={{ fontSize: 32, color: 'white' }} />}
                            delay={200}
                        >
                            <ResponsiveContainer width="100%" height={350}>
                                <AreaChart data={utilizationData}>
                                    <defs>
                                        <linearGradient id="gradUtil" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#667eea" stopOpacity={0.4} />
                                            <stop offset="100%" stopColor="#764ba2" stopOpacity={0.05} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                        axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                        axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                    />
                                    <RechartsTooltip content={<ProfessionalTooltip />} />
                                    <Legend
                                        wrapperStyle={{ fontWeight: 700, fontSize: 14 }}
                                        iconType="circle"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="Utilisation"
                                        stroke="#667eea"
                                        strokeWidth={4}
                                        fill="url(#gradUtil)"
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="Seuil Min"
                                        stroke="#f59e0b"
                                        strokeWidth={3}
                                        strokeDasharray="8 4"
                                        dot={false}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="Seuil Max"
                                        stroke="#ef4444"
                                        strokeWidth={3}
                                        strokeDasharray="8 4"
                                        dot={false}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </Grid>

                    {/* Volume Comparison - Stacked Bar */}
                    <Grid item xs={12} lg={5}>
                        <ChartCard
                            title="Volumes par Réservoir"
                            subtitle="Actuel vs Capacité totale"
                            icon={<WaterDrop sx={{ fontSize: 32, color: 'white' }} />}
                            delay={300}
                        >
                            {volumeData.length === 0 || volumeData.every(d => d['Capacité Totale'] === 0) ? (
                                <Box sx={{
                                    height: 350,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexDirection: 'column',
                                    gap: 2
                                }}>
                                    <WaterDrop sx={{ fontSize: 64, color: '#cbd5e1' }} />
                                    <Typography variant="h6" color="text.secondary" fontWeight={600}>
                                        Aucune donnée de volume disponible
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Créez un réservoir ou ajoutez de l'eau pour voir les données
                                    </Typography>
                                </Box>
                            ) : (
                                <ResponsiveContainer width="100%" height={350}>
                                    <BarChart data={volumeData}>
                                        <defs>
                                            <linearGradient id="gradVol1" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#667eea" stopOpacity={0.9} />
                                                <stop offset="100%" stopColor="#764ba2" stopOpacity={0.9} />
                                            </linearGradient>
                                            <linearGradient id="gradVol2" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#cbd5e1" stopOpacity={0.6} />
                                                <stop offset="100%" stopColor="#94a3b8" stopOpacity={0.6} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                                        <XAxis
                                            dataKey="name"
                                            tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                            axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                        />
                                        <YAxis
                                            tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                            axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                        />
                                        <RechartsTooltip content={<ProfessionalTooltip />} />
                                        <Legend
                                            wrapperStyle={{ fontWeight: 700, fontSize: 14 }}
                                            iconType="circle"
                                        />
                                        <Bar
                                            dataKey="Capacité Totale"
                                            fill="url(#gradVol2)"
                                            radius={[10, 10, 0, 0]}
                                            maxBarSize={60}
                                        />
                                        <Bar
                                            dataKey="Volume Actuel"
                                            fill="url(#gradVol1)"
                                            radius={[10, 10, 0, 0]}
                                            maxBarSize={60}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </ChartCard>
                    </Grid>

                    {/* Detailed Analysis - Multi-Bar Chart */}
                    <Grid item xs={12}>
                        <ChartCard
                            title="Analyse Détaillée Complète"
                            subtitle="Vue d'ensemble de tous les paramètres par réservoir"
                            icon={<Assessment sx={{ fontSize: 32, color: 'white' }} />}
                            delay={400}
                        >
                            <ResponsiveContainer width="100%" height={400}>
                                <BarChart
                                    data={reservoirs.map(r => ({
                                        name: r.nom,
                                        'Capacité Max': r.capacite_max,
                                        'Niveau Actuel': r.niveau_actuel,
                                        'Seuil Min': r.seuil_min,
                                        'Seuil Max': r.seuil_max,
                                    }))}
                                >
                                    <defs>
                                        <linearGradient id="gradCap" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#cbd5e1" stopOpacity={0.9} />
                                            <stop offset="100%" stopColor="#94a3b8" stopOpacity={0.7} />
                                        </linearGradient>
                                        <linearGradient id="gradNiv" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#667eea" stopOpacity={0.9} />
                                            <stop offset="100%" stopColor="#764ba2" stopOpacity={0.7} />
                                        </linearGradient>
                                        <linearGradient id="gradMin" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.9} />
                                            <stop offset="100%" stopColor="#d97706" stopOpacity={0.7} />
                                        </linearGradient>
                                        <linearGradient id="gradMax" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
                                            <stop offset="100%" stopColor="#dc2626" stopOpacity={0.7} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5} />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                        angle={-30}
                                        textAnchor="end"
                                        height={120}
                                        axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 13, fontWeight: 700, fill: '#64748b' }}
                                        axisLine={{ stroke: '#e5e7eb', strokeWidth: 2 }}
                                    />
                                    <RechartsTooltip content={<ProfessionalTooltip />} />
                                    <Legend
                                        wrapperStyle={{ fontWeight: 700, fontSize: 14 }}
                                        iconType="circle"
                                    />
                                    <Bar dataKey="Capacité Max" fill="url(#gradCap)" radius={[10, 10, 0, 0]} maxBarSize={50} />
                                    <Bar dataKey="Niveau Actuel" fill="url(#gradNiv)" radius={[10, 10, 0, 0]} maxBarSize={50} />
                                    <Bar dataKey="Seuil Min" fill="url(#gradMin)" radius={[10, 10, 0, 0]} maxBarSize={50} />
                                    <Bar dataKey="Seuil Max" fill="url(#gradMax)" radius={[10, 10, 0, 0]} maxBarSize={50} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </Grid>
                </Grid>
            </Container>
        </DashboardLayout>
    );
};
