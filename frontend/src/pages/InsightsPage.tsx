import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Grid,
    Paper,
    Typography,
    Stack,
    Chip,
    LinearProgress,
    alpha,
    Fade,
    CircularProgress,
    Card,
    CardContent,
} from '@mui/material';
import {
    TrendingUp,
    TrendingDown,
    Lightbulb,
    Warning,
    CheckCircle,
    Analytics,
    AutoAwesome,
    WaterDrop,
    Speed,
    Timeline,
} from '@mui/icons-material';
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';
import { formatVolume, formatPercentage } from '../utils/formatters';

// Professional Tooltip
const ProfessionalTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <Paper
                elevation={8}
                sx={{
                    p: 2,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,1) 100%)',
                    border: '1px solid rgba(102, 126, 234, 0.2)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                }}
            >
                <Typography variant="subtitle2" fontWeight={800} gutterBottom>
                    {label}
                </Typography>
                {payload.map((entry: any, index: number) => (
                    <Typography key={index} variant="caption" display="block" sx={{ color: entry.color, fontWeight: 600 }}>
                        {entry.name}: <strong>{entry.value}</strong>
                    </Typography>
                ))}
            </Paper>
        );
    }
    return null;
};

// Insight Card Component
const InsightCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    type: 'success' | 'warning' | 'info' | 'error';
    delay?: number;
}> = ({ icon, title, description, type, delay = 0 }) => {
    const colors = {
        success: { bg: '#10b981', light: alpha('#10b981', 0.1) },
        warning: { bg: '#f59e0b', light: alpha('#f59e0b', 0.1) },
        info: { bg: '#667eea', light: alpha('#667eea', 0.1) },
        error: { bg: '#ef4444', light: alpha('#ef4444', 0.1) },
    };

    return (
        <Fade in timeout={800 + delay}>
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    borderRadius: 3,
                    border: `2px solid ${colors[type].light}`,
                    background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                    transition: 'all 0.3s',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 8px 24px ${colors[type].light}`,
                    },
                }}
            >
                <Stack direction="row" spacing={2} alignItems="flex-start">
                    <Box
                        sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 2,
                            bgcolor: colors[type].light,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        {React.cloneElement(icon as React.ReactElement, {
                            sx: { color: colors[type].bg, fontSize: 28 },
                        })}
                    </Box>
                    <Box>
                        <Typography variant="subtitle1" fontWeight={800} gutterBottom>
                            {title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {description}
                        </Typography>
                    </Box>
                </Stack>
            </Paper>
        </Fade>
    );
};

export const InsightsPage: React.FC = () => {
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

    // Calculate insights
    const totalCapacity = reservoirs.reduce((sum, r) => sum + r.capacite_max, 0);
    const totalCurrent = reservoirs.reduce((sum, r) => sum + r.niveau_actuel, 0);
    const avgUtilization = totalCapacity > 0 ? (totalCurrent / totalCapacity) * 100 : 0;

    const criticalReservoirs = reservoirs.filter(r => {
        const util = (r.niveau_actuel / r.capacite_max) * 100;
        const maxPct = (r.seuil_max / r.capacite_max) * 100;
        return util >= maxPct;
    });

    const lowReservoirs = reservoirs.filter(r => {
        const util = (r.niveau_actuel / r.capacite_max) * 100;
        const minPct = (r.seuil_min / r.capacite_max) * 100;
        return util <= minPct;
    });

    // Trend data (simulated - in real app would come from historical data)
    const trendData = reservoirs.slice(0, 6).map(r => ({
        name: r.nom,
        'Utilisation Actuelle': parseFloat(((r.niveau_actuel / r.capacite_max) * 100).toFixed(1)),
        'Prédiction 7j': parseFloat(((r.niveau_actuel / r.capacite_max) * 100 - Math.random() * 10).toFixed(1)),
    }));

    // Performance metrics
    const performanceData = reservoirs.map(r => ({
        name: r.nom,
        'Performance': parseFloat(((r.niveau_actuel / r.capacite_max) * 100).toFixed(1)),
    }));

    // AI Insights
    const insights = [
        {
            icon: <TrendingUp />,
            title: 'Tendance Positive',
            description: `${reservoirs.filter(r => (r.niveau_actuel / r.capacite_max) * 100 > 60).length} réservoirs maintiennent un niveau optimal supérieur à 60%.`,
            type: 'success' as const,
        },
        {
            icon: <Warning />,
            title: 'Attention Requise',
            description: lowReservoirs.length > 0
                ? `${lowReservoirs.length} réservoir(s) sous le seuil minimum: ${lowReservoirs.map(r => r.nom).join(', ')}`
                : 'Tous les réservoirs sont au-dessus du seuil minimum.',
            type: lowReservoirs.length > 0 ? 'warning' as const : 'success' as const,
        },
        {
            icon: <AutoAwesome />,
            title: 'Recommandation IA',
            description: avgUtilization > 80
                ? 'Utilisation élevée détectée. Envisagez d\'optimiser la distribution ou d\'augmenter la capacité.'
                : 'Système fonctionnant de manière optimale. Continuez le monitoring régulier.',
            type: 'info' as const,
        },
        {
            icon: criticalReservoirs.length > 0 ? <TrendingDown /> : <CheckCircle />,
            title: criticalReservoirs.length > 0 ? 'Alerte Critique' : 'Système Stable',
            description: criticalReservoirs.length > 0
                ? `${criticalReservoirs.length} réservoir(s) au-dessus du seuil maximum. Action immédiate recommandée.`
                : 'Aucun réservoir en situation critique. Tous les niveaux sont dans les limites acceptables.',
            type: criticalReservoirs.length > 0 ? 'error' as const : 'success' as const,
        },
    ];

    if (loading) {
        return (
            <DashboardLayout>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                    <CircularProgress size={60} sx={{ color: '#667eea' }} />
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
                        <Typography variant="h3" fontWeight={900} gutterBottom sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>
                            💡 Insights & Analytics
                        </Typography>
                        <Typography variant="body1" color="text.secondary" fontWeight={600} sx={{ mb: 2 }}>
                            Analyses intelligentes et prédictions basées sur l'IA
                        </Typography>
                        <Stack direction="row" spacing={1}>
                            <Chip
                                icon={<AutoAwesome sx={{ fontSize: 16 }} />}
                                label="IA Activée"
                                size="small"
                                sx={{
                                    bgcolor: alpha('#667eea', 0.1),
                                    color: '#667eea',
                                    fontWeight: 700,
                                }}
                            />
                            <Chip
                                icon={<Analytics sx={{ fontSize: 16 }} />}
                                label="Analyse en Temps Réel"
                                size="small"
                                sx={{
                                    bgcolor: alpha('#10b981', 0.1),
                                    color: '#10b981',
                                    fontWeight: 700,
                                }}
                            />
                        </Stack>
                    </Box>
                </Fade>

                {/* Key Metrics */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} md={4}>
                        <Fade in timeout={600}>
                            <Card
                                elevation={0}
                                sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: 'white',
                                    borderRadius: 3,
                                    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.25)',
                                }}
                            >
                                <CardContent sx={{ p: 3 }}>
                                    <Stack direction="row" alignItems="center" spacing={2} mb={2}>
                                        <Speed sx={{ fontSize: 40 }} />
                                        <Box>
                                            <Typography variant="h3" fontWeight={900}>
                                                {formatPercentage(avgUtilization)}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                                Utilisation Moyenne
                                            </Typography>
                                        </Box>
                                    </Stack>
                                    <LinearProgress
                                        variant="determinate"
                                        value={avgUtilization}
                                        sx={{
                                            height: 8,
                                            borderRadius: 4,
                                            bgcolor: 'rgba(255,255,255,0.2)',
                                            '& .MuiLinearProgress-bar': {
                                                bgcolor: 'white',
                                                borderRadius: 4,
                                            },
                                        }}
                                    />
                                </CardContent>
                            </Card>
                        </Fade>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Fade in timeout={700}>
                            <Card
                                elevation={0}
                                sx={{
                                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                    color: 'white',
                                    borderRadius: 3,
                                    boxShadow: '0 8px 24px rgba(16, 185, 129, 0.25)',
                                }}
                            >
                                <CardContent sx={{ p: 3 }}>
                                    <Stack direction="row" alignItems="center" spacing={2}>
                                        <WaterDrop sx={{ fontSize: 40 }} />
                                        <Box>
                                            <Typography variant="h3" fontWeight={900}>
                                                {formatVolume(totalCurrent)}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                                Volume Total Actuel
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Fade>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Fade in timeout={800}>
                            <Card
                                elevation={0}
                                sx={{
                                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                    color: 'white',
                                    borderRadius: 3,
                                    boxShadow: '0 8px 24px rgba(245, 158, 11, 0.25)',
                                }}
                            >
                                <CardContent sx={{ p: 3 }}>
                                    <Stack direction="row" alignItems="center" spacing={2}>
                                        <Timeline sx={{ fontSize: 40 }} />
                                        <Box>
                                            <Typography variant="h3" fontWeight={900}>
                                                {reservoirs.length}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                                Réservoirs Surveillés
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Fade>
                    </Grid>
                </Grid>

                {/* AI Insights */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h5" fontWeight={800} gutterBottom sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        mb: 3,
                    }}>
                        🤖 Insights Intelligents
                    </Typography>
                    <Grid container spacing={3}>
                        {insights.map((insight, index) => (
                            <Grid item xs={12} md={6} key={index}>
                                <InsightCard {...insight} delay={index * 100} />
                            </Grid>
                        ))}
                    </Grid>
                </Box>

                {/* Charts */}
                <Grid container spacing={4}>
                    {/* Trend Prediction */}
                    <Grid item xs={12} lg={7}>
                        <Fade in timeout={1000}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 3.5,
                                    borderRadius: 3,
                                    border: '1px solid #e2e8f0',
                                    background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
                                }}
                            >
                                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                    <Box
                                        sx={{
                                            width: 56,
                                            height: 56,
                                            borderRadius: 2.5,
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <TrendingUp sx={{ fontSize: 32, color: 'white' }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight={800} sx={{
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            backgroundClip: 'text',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                        }}>
                                            Prédictions & Tendances
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                            Analyse prédictive sur 7 jours
                                        </Typography>
                                    </Box>
                                </Stack>
                                <ResponsiveContainer width="100%" height={350}>
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="gradCurrent" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#667eea" stopOpacity={0.4} />
                                                <stop offset="100%" stopColor="#764ba2" stopOpacity={0.05} />
                                            </linearGradient>
                                            <linearGradient id="gradPred" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                                                <stop offset="100%" stopColor="#059669" stopOpacity={0.05} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                        <XAxis dataKey="name" tick={{ fontSize: 13, fontWeight: 700 }} />
                                        <YAxis tick={{ fontSize: 13, fontWeight: 700 }} />
                                        <RechartsTooltip content={<ProfessionalTooltip />} />
                                        <Legend wrapperStyle={{ fontWeight: 700 }} />
                                        <Area
                                            type="monotone"
                                            dataKey="Utilisation Actuelle"
                                            stroke="#667eea"
                                            strokeWidth={3}
                                            fill="url(#gradCurrent)"
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="Prédiction 7j"
                                            stroke="#10b981"
                                            strokeWidth={3}
                                            strokeDasharray="5 5"
                                            fill="url(#gradPred)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </Paper>
                        </Fade>
                    </Grid>

                    {/* Performance Score */}
                    <Grid item xs={12} lg={5}>
                        <Fade in timeout={1100}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 3.5,
                                    borderRadius: 3,
                                    border: '1px solid #e2e8f0',
                                    background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
                                }}
                            >
                                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                    <Box
                                        sx={{
                                            width: 56,
                                            height: 56,
                                            borderRadius: 2.5,
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Analytics sx={{ fontSize: 32, color: 'white' }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight={800} sx={{
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            backgroundClip: 'text',
                                            WebkitBackgroundClip: 'text',
                                            WebkitTextFillColor: 'transparent',
                                        }}>
                                            Score de Performance
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                            Évaluation par réservoir
                                        </Typography>
                                    </Box>
                                </Stack>
                                <ResponsiveContainer width="100%" height={350}>
                                    <BarChart data={performanceData} layout="horizontal">
                                        <defs>
                                            <linearGradient id="gradPerf" x1="0" y1="0" x2="1" y2="0">
                                                <stop offset="0%" stopColor="#667eea" stopOpacity={0.9} />
                                                <stop offset="100%" stopColor="#764ba2" stopOpacity={0.9} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                        <XAxis type="number" tick={{ fontSize: 13, fontWeight: 700 }} />
                                        <YAxis type="category" dataKey="name" tick={{ fontSize: 13, fontWeight: 700 }} width={100} />
                                        <RechartsTooltip content={<ProfessionalTooltip />} />
                                        <Bar
                                            dataKey="Performance"
                                            fill="url(#gradPerf)"
                                            radius={[0, 10, 10, 0]}
                                            maxBarSize={40}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </Paper>
                        </Fade>
                    </Grid>
                </Grid>
            </Container>
        </DashboardLayout>
    );
};
