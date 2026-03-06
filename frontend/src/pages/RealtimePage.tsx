import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Stack,
    Chip,
    LinearProgress,
    Avatar,
    IconButton,
    Tooltip,
    alpha,
    Badge,
    Card,
    CardContent,
    useTheme,
} from '@mui/material';
import {
    WaterDrop,
    TrendingUp,
    TrendingDown,
    Warning,
    CheckCircle,
    Error,
    Refresh,
    Pause,
    PlayArrow,
    Speed,
    Timeline,
    Notifications,
    Circle,
    Opacity,
    Waves,
    ShowChart,
} from '@mui/icons-material';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';

interface Activity {
    reservoir: string;
    type: 'increase' | 'decrease';
    change: number;
    timestamp: Date;
}

export const RealtimePage: React.FC = () => {
    const theme = useTheme();
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [isPaused, setIsPaused] = useState(false);
    const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
    const [secondsSinceUpdate, setSecondsSinceUpdate] = useState(0);

    useEffect(() => {
        loadData();
        const dataInterval = setInterval(() => {
            if (!isPaused) {
                loadData();
            }
        }, 5000);

        const timerInterval = setInterval(() => {
            setSecondsSinceUpdate(Math.floor((new Date().getTime() - lastUpdate.getTime()) / 1000));
        }, 1000);

        return () => {
            clearInterval(dataInterval);
            clearInterval(timerInterval);
        };
    }, [isPaused, lastUpdate]);

    const loadData = async () => {
        try {
            const data = await reservoirApi.getAll();

            if (reservoirs.length > 0) {
                data.forEach((newRes: Reservoir) => {
                    const oldRes = reservoirs.find(r => r.id === newRes.id);
                    if (oldRes && oldRes.niveau_actuel !== newRes.niveau_actuel) {
                        const change = newRes.niveau_actuel - oldRes.niveau_actuel;
                        addActivity({
                            reservoir: newRes.nom,
                            type: change > 0 ? 'increase' : 'decrease',
                            change: Math.abs(change),
                            timestamp: new Date(),
                        });
                    }
                });
            }

            setReservoirs(data);
            setLastUpdate(new Date());
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    const addActivity = (activity: Activity) => {
        setActivities(prev => [activity, ...prev].slice(0, 15));
    };

    const getStatus = (reservoir: Reservoir) => {
        const pct = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
        const minPct = (reservoir.seuil_min / reservoir.capacite_max) * 100;
        const maxPct = (reservoir.seuil_max / reservoir.capacite_max) * 100;

        if (pct >= maxPct) return { label: 'Critique', color: '#ef4444', icon: <Error />, bgColor: '#fef2f2' };
        if (pct <= minPct) return { label: 'Bas', color: '#f59e0b', icon: <Warning />, bgColor: '#fffbeb' };
        return { label: 'Normal', color: '#10b981', icon: <CheckCircle />, bgColor: '#f0fdf4' };
    };

    const getTrend = (reservoir: Reservoir) => {
        const pct = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
        if (pct > 70) return { icon: <TrendingUp />, color: '#10b981', label: 'Optimal' };
        if (pct < 30) return { icon: <TrendingDown />, color: '#ef4444', label: 'Attention' };
        return { icon: <ShowChart />, color: '#3b82f6', label: 'Stable' };
    };

    const totalCapacity = reservoirs.reduce((sum, r) => sum + r.capacite_max, 0);
    const totalCurrent = reservoirs.reduce((sum, r) => sum + r.niveau_actuel, 0);
    const overallPercentage = totalCapacity > 0 ? (totalCurrent / totalCapacity) * 100 : 0;

    const criticalCount = reservoirs.filter(r => {
        const pct = (r.niveau_actuel / r.capacite_max) * 100;
        const maxPct = (r.seuil_max / r.capacite_max) * 100;
        return pct >= maxPct;
    }).length;

    const warningCount = reservoirs.filter(r => {
        const pct = (r.niveau_actuel / r.capacite_max) * 100;
        const minPct = (r.seuil_min / r.capacite_max) * 100;
        return pct <= minPct;
    }).length;

    const normalCount = reservoirs.length - criticalCount - warningCount;

    return (
        <Box sx={{ p: 3, bgcolor: '#fafbfc', minHeight: '100vh' }}>
            {/* Premium Header */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 3,
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    borderRadius: 3,
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: -100,
                        right: -100,
                        width: 300,
                        height: 300,
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.1)',
                    },
                }}
            >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={2.5} alignItems="center">
                        <Box
                            sx={{
                                width: 64,
                                height: 64,
                                borderRadius: 3,
                                background: 'rgba(255,255,255,0.2)',
                                backdropFilter: 'blur(10px)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '2px solid rgba(255,255,255,0.3)',
                            }}
                        >
                            <Speed sx={{ fontSize: 36 }} />
                        </Box>
                        <Box>
                            <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>
                                Analyse Temps Réel
                            </Typography>
                            <Stack direction="row" spacing={2} alignItems="center" mt={1}>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                    <Badge
                                        variant="dot"
                                        sx={{
                                            '& .MuiBadge-dot': {
                                                backgroundColor: '#fff',
                                                boxShadow: '0 0 0 2px #10b981',
                                                animation: 'pulse 2s infinite',
                                                '@keyframes pulse': {
                                                    '0%, 100%': { opacity: 1, transform: 'scale(1)' },
                                                    '50%': { opacity: 0.6, transform: 'scale(1.2)' },
                                                },
                                            },
                                        }}
                                    >
                                        <Circle sx={{ fontSize: 8, color: 'white' }} />
                                    </Badge>
                                    <Typography variant="body2" fontWeight={600} sx={{ opacity: 0.95 }}>
                                        Mise à jour automatique • {secondsSinceUpdate}s
                                    </Typography>
                                </Stack>
                                <Chip
                                    label="LIVE"
                                    size="small"
                                    sx={{
                                        bgcolor: 'rgba(255,255,255,0.25)',
                                        color: 'white',
                                        fontWeight: 700,
                                        border: '1px solid rgba(255,255,255,0.3)',
                                        fontSize: '0.7rem',
                                    }}
                                />
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction="row" spacing={1.5}>
                        <Tooltip title={isPaused ? "Reprendre les mises à jour" : "Mettre en pause"} arrow>
                            <IconButton
                                onClick={() => setIsPaused(!isPaused)}
                                sx={{
                                    bgcolor: 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    '&:hover': {
                                        bgcolor: 'rgba(255,255,255,0.3)',
                                        transform: 'scale(1.05)',
                                    },
                                    transition: 'all 0.2s',
                                }}
                            >
                                {isPaused ? <PlayArrow /> : <Pause />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Actualiser maintenant" arrow>
                            <IconButton
                                onClick={loadData}
                                sx={{
                                    bgcolor: 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    '&:hover': {
                                        bgcolor: 'rgba(255,255,255,0.3)',
                                        transform: 'rotate(180deg)',
                                    },
                                    transition: 'all 0.3s',
                                }}
                            >
                                <Refresh />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Stack>
            </Paper>

            {/* KPI Cards */}
            <Grid container spacing={3} mb={3}>
                <Grid item xs={12} md={3}>
                    <Card
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            height: '100%',
                        }}
                    >
                        <CardContent>
                            <Stack spacing={2}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 600 }}>
                                        TAUX GLOBAL
                                    </Typography>
                                    <Opacity sx={{ opacity: 0.7 }} />
                                </Stack>
                                <Typography variant="h3" fontWeight={800}>
                                    {overallPercentage.toFixed(1)}%
                                </Typography>
                                <LinearProgress
                                    variant="determinate"
                                    value={overallPercentage}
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
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                    {totalCurrent.toLocaleString()}L / {totalCapacity.toLocaleString()}L
                                </Typography>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={3}>
                    <Card sx={{ height: '100%', bgcolor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                        <CardContent>
                            <Stack spacing={2}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                                        NORMAUX
                                    </Typography>
                                    <CheckCircle sx={{ color: '#10b981' }} />
                                </Stack>
                                <Typography variant="h3" fontWeight={800} color="#10b981">
                                    {normalCount}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Réservoirs en bon état
                                </Typography>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={3}>
                    <Card sx={{ height: '100%', bgcolor: '#fffbeb', border: '1px solid #fde68a' }}>
                        <CardContent>
                            <Stack spacing={2}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                                        AVERTISSEMENTS
                                    </Typography>
                                    <Warning sx={{ color: '#f59e0b' }} />
                                </Stack>
                                <Typography variant="h3" fontWeight={800} color="#f59e0b">
                                    {warningCount}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Nécessitent attention
                                </Typography>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={3}>
                    <Card sx={{ height: '100%', bgcolor: '#fef2f2', border: '1px solid #fecaca' }}>
                        <CardContent>
                            <Stack spacing={2}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                                        CRITIQUES
                                    </Typography>
                                    <Error sx={{ color: '#ef4444' }} />
                                </Stack>
                                <Typography variant="h3" fontWeight={800} color="#ef4444">
                                    {criticalCount}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Action immédiate requise
                                </Typography>
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Grid container spacing={3}>
                {/* Reservoir Cards */}
                <Grid item xs={12} lg={8}>
                    <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0' }}>
                        <Typography variant="h6" fontWeight={700} mb={3} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Waves sx={{ color: '#667eea' }} />
                            État des Réservoirs
                        </Typography>

                        <Stack spacing={2.5}>
                            {reservoirs.map((reservoir) => {
                                const status = getStatus(reservoir);
                                const trend = getTrend(reservoir);
                                const percentage = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;

                                return (
                                    <Paper
                                        key={reservoir.id}
                                        sx={{
                                            p: 3,
                                            bgcolor: status.bgColor,
                                            border: `2px solid ${alpha(status.color, 0.2)}`,
                                            borderLeft: `6px solid ${status.color}`,
                                            borderRadius: 3,
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            '&:hover': {
                                                boxShadow: `0 8px 24px ${alpha(status.color, 0.25)}`,
                                                transform: 'translateY(-4px)',
                                            },
                                        }}
                                    >
                                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar
                                                    sx={{
                                                        width: 48,
                                                        height: 48,
                                                        bgcolor: alpha(status.color, 0.15),
                                                        color: status.color,
                                                        border: `2px solid ${alpha(status.color, 0.3)}`,
                                                    }}
                                                >
                                                    <WaterDrop sx={{ fontSize: 24 }} />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight={700}>
                                                        {reservoir.nom}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                                        Capacité: {reservoir.capacite_max.toLocaleString()}L
                                                    </Typography>
                                                </Box>
                                            </Stack>

                                            <Stack direction="row" spacing={1.5}>
                                                <Chip
                                                    icon={status.icon}
                                                    label={status.label}
                                                    sx={{
                                                        bgcolor: 'white',
                                                        color: status.color,
                                                        fontWeight: 700,
                                                        border: `2px solid ${status.color}`,
                                                        fontSize: '0.8rem',
                                                    }}
                                                />
                                                <Chip
                                                    icon={trend.icon}
                                                    label={trend.label}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: alpha(trend.color, 0.1),
                                                        color: trend.color,
                                                        fontWeight: 600,
                                                        border: `1px solid ${alpha(trend.color, 0.3)}`,
                                                    }}
                                                />
                                            </Stack>
                                        </Stack>

                                        <Box>
                                            <Stack direction="row" justifyContent="space-between" mb={1.5}>
                                                <Typography variant="body2" fontWeight={600} color="text.secondary">
                                                    Niveau Actuel
                                                </Typography>
                                                <Typography variant="h6" fontWeight={700} sx={{ color: status.color }}>
                                                    {reservoir.niveau_actuel.toLocaleString()}L
                                                </Typography>
                                            </Stack>
                                            <Box sx={{ position: 'relative' }}>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={percentage}
                                                    sx={{
                                                        height: 12,
                                                        borderRadius: 6,
                                                        bgcolor: 'white',
                                                        border: `1px solid ${alpha(status.color, 0.2)}`,
                                                        '& .MuiLinearProgress-bar': {
                                                            bgcolor: status.color,
                                                            borderRadius: 6,
                                                            transition: 'transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                                                            boxShadow: `0 0 10px ${alpha(status.color, 0.5)}`,
                                                        },
                                                    }}
                                                />
                                                <Typography
                                                    variant="caption"
                                                    fontWeight={700}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        color: percentage > 50 ? 'white' : status.color,
                                                        fontSize: '0.7rem',
                                                    }}
                                                >
                                                    {percentage.toFixed(1)}%
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Paper>
                                );
                            })}
                        </Stack>
                    </Paper>
                </Grid>

                {/* Activity Feed */}
                <Grid item xs={12} lg={4}>
                    <Paper sx={{ p: 3, borderRadius: 3, border: '1px solid #e2e8f0', height: '100%' }}>
                        <Stack direction="row" spacing={1.5} alignItems="center" mb={3}>
                            <Timeline sx={{ color: '#667eea' }} />
                            <Typography variant="h6" fontWeight={700}>
                                Activité en Direct
                            </Typography>
                        </Stack>

                        <Stack spacing={2}>
                            {activities.length === 0 ? (
                                <Box sx={{ textAlign: 'center', py: 6 }}>
                                    <Notifications sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
                                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                        En attente de changements...
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Les modifications apparaîtront ici
                                    </Typography>
                                </Box>
                            ) : (
                                activities.map((activity, index) => (
                                    <Paper
                                        key={index}
                                        sx={{
                                            p: 2.5,
                                            bgcolor: activity.type === 'increase' ? '#f0fdf4' : '#fef2f2',
                                            border: `2px solid ${activity.type === 'increase' ? '#bbf7d0' : '#fecaca'}`,
                                            borderRadius: 2,
                                            transition: 'all 0.2s',
                                            '&:hover': {
                                                transform: 'translateX(4px)',
                                                boxShadow: `0 4px 12px ${alpha(activity.type === 'increase' ? '#10b981' : '#ef4444', 0.2)}`,
                                            },
                                        }}
                                    >
                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <Avatar
                                                sx={{
                                                    width: 40,
                                                    height: 40,
                                                    bgcolor: activity.type === 'increase' ? '#10b981' : '#ef4444',
                                                }}
                                            >
                                                {activity.type === 'increase' ? <TrendingUp /> : <TrendingDown />}
                                            </Avatar>
                                            <Box flex={1}>
                                                <Typography variant="body2" fontWeight={700}>
                                                    {activity.reservoir}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                                    {activity.type === 'increase' ? '↑ Augmentation' : '↓ Diminution'} de {activity.change.toFixed(0)}L
                                                </Typography>
                                                <Typography variant="caption" display="block" color="text.secondary" sx={{ fontSize: '0.65rem', mt: 0.5 }}>
                                                    {activity.timestamp.toLocaleTimeString('fr-FR')}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Paper>
                                ))
                            )}
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};
