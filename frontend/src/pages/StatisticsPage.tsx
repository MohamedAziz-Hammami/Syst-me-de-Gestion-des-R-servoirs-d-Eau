import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    CircularProgress,
    IconButton,
    Tooltip,
    Card,
    CardContent,
    Stack,
    Divider,
    LinearProgress,
    Chip,
    Button,
    ToggleButtonGroup,
    ToggleButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';
import {
    Refresh,
    TrendingUp,
    TrendingDown,
    WaterDrop,
    Speed,
    Timeline,
    Download,
    ViewModule,
    ViewList,
    ArrowBack,
} from '@mui/icons-material';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { StatCard } from '../components/shared/StatCard';
import { GRADIENTS, STATUS_COLORS } from '../constants/colors';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';
import { formatVolume, formatPercentage } from '../utils/formatters';

export const StatisticsPage: React.FC = () => {
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [selectedReservoir, setSelectedReservoir] = useState<Reservoir | null>(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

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

    // Advanced calculations
    const totalCapacity = reservoirs.reduce((sum, r) => sum + r.capacite_max, 0);
    const totalCurrent = reservoirs.reduce((sum, r) => sum + r.niveau_actuel, 0);
    const avgUtilization = totalCapacity > 0 ? (totalCurrent / totalCapacity) * 100 : 0;

    const reservoirStats = reservoirs.map(r => {
        const utilization = (r.niveau_actuel / r.capacite_max) * 100;
        const minThreshold = (r.seuil_min / r.capacite_max) * 100;
        const maxThreshold = (r.seuil_max / r.capacite_max) * 100;
        const available = r.capacite_max - r.niveau_actuel;
        const efficiency = utilization > 40 && utilization < 85 ? 'optimal' : 'suboptimal';

        return {
            ...r,
            utilization,
            available,
            status: utilization >= maxThreshold ? 'critical' : utilization <= minThreshold ? 'warning' : 'normal',
            efficiency,
            minThreshold,
            maxThreshold,
        };
    });

    const criticalCount = reservoirStats.filter(r => r.status === 'critical').length;
    const warningCount = reservoirStats.filter(r => r.status === 'warning').length;
    const normalCount = reservoirStats.filter(r => r.status === 'normal').length;
    const optimalCount = reservoirStats.filter(r => r.efficiency === 'optimal').length;

    const totalVolumeTrend = reservoirs.length > 0 ?
        (totalCurrent / totalCapacity) > 0.5 ? 'up' : 'down' : 'neutral';

    const averageCapacity = reservoirs.length > 0 ? totalCapacity / reservoirs.length : 0;
    const averageCurrent = reservoirs.length > 0 ? totalCurrent / reservoirs.length : 0;

    const handleExportData = () => {
        const csvContent = [
            ['Nom', 'Capacité Max', 'Niveau Actuel', 'Utilisation %', 'Statut', 'Efficacité'].join(','),
            ...reservoirStats.map(r => [
                r.nom,
                r.capacite_max,
                r.niveau_actuel,
                r.utilization.toFixed(2),
                r.status,
                r.efficiency
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `statistiques_reservoirs_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    if (loading) {
        return (
            <DashboardLayout>
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
                    <CircularProgress size={60} />
                </Box>
            </DashboardLayout>
        );
    }

    // If a reservoir is selected, show its detailed stats
    if (selectedReservoir) {
        const stats = reservoirStats.find(r => r.id === selectedReservoir.id);
        if (!stats) return null;

        return (
            <DashboardLayout>
                <Box sx={{ p: 4 }}>
                    {/* Back Button */}
                    <Button
                        startIcon={<ArrowBack />}
                        onClick={() => setSelectedReservoir(null)}
                        sx={{ mb: 3 }}
                    >
                        Retour à la vue d'ensemble
                    </Button>

                    {/* Header */}
                    <Box sx={{ mb: 4 }}>
                        <Typography variant="h4" fontWeight={800} gutterBottom>
                            📊 Statistiques - {stats.nom}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                            <Chip
                                label={stats.status === 'critical' ? 'Critique' : stats.status === 'warning' ? 'Alerte' : 'Normal'}
                                color={stats.status === 'critical' ? 'error' : stats.status === 'warning' ? 'warning' : 'success'}
                            />
                            <Chip
                                label={stats.efficiency === 'optimal' ? 'Efficacité Optimale' : 'Efficacité Sous-optimale'}
                                variant="outlined"
                            />
                        </Stack>
                    </Box>

                    {/* Detailed Stats */}
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={3}>
                            <StatCard
                                icon={<WaterDrop sx={{ fontSize: 36 }} />}
                                title="Capacité Totale"
                                value={formatVolume(stats.capacite_max)}
                                gradient={GRADIENTS.info}
                                subtitle="Volume maximum"
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <StatCard
                                icon={<TrendingUp sx={{ fontSize: 36 }} />}
                                title="Niveau Actuel"
                                value={formatVolume(stats.niveau_actuel)}
                                gradient={stats.status === 'critical' ? GRADIENTS.error : stats.status === 'warning' ? GRADIENTS.warning : GRADIENTS.success}
                                subtitle={formatPercentage(stats.utilization)}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <StatCard
                                icon={<Speed sx={{ fontSize: 36 }} />}
                                title="Disponible"
                                value={formatVolume(stats.available)}
                                gradient={GRADIENTS.purple}
                                subtitle={`${formatPercentage(100 - stats.utilization)} libre`}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <StatCard
                                icon={<Timeline sx={{ fontSize: 36 }} />}
                                title="Utilisation"
                                value={formatPercentage(stats.utilization)}
                                gradient={stats.efficiency === 'optimal' ? GRADIENTS.success : GRADIENTS.warning}
                                subtitle={stats.efficiency === 'optimal' ? 'Zone optimale' : 'Hors zone optimale'}
                            />
                        </Grid>
                    </Grid>

                    {/* Detailed Information */}
                    <Paper elevation={0} sx={{ p: 3, mt: 3, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom>
                            📋 Informations Détaillées
                        </Typography>
                        <Divider sx={{ my: 2 }} />
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Stack spacing={2}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">Seuil Minimum</Typography>
                                        <Typography variant="h6">{formatVolume(stats.seuil_min)} ({formatPercentage(stats.minThreshold)})</Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">Seuil Maximum</Typography>
                                        <Typography variant="h6">{formatVolume(stats.seuil_max)} ({formatPercentage(stats.maxThreshold)})</Typography>
                                    </Box>
                                </Stack>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Stack spacing={2}>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">Marge de Sécurité (Min)</Typography>
                                        <Typography variant="h6">{formatVolume(stats.niveau_actuel - stats.seuil_min)}</Typography>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="text.secondary">Marge de Sécurité (Max)</Typography>
                                        <Typography variant="h6">{formatVolume(stats.seuil_max - stats.niveau_actuel)}</Typography>
                                    </Box>
                                </Stack>
                            </Grid>
                        </Grid>
                    </Paper>
                </Box>
            </DashboardLayout>
        );
    }

    // Overview of ALL reservoirs
    return (
        <DashboardLayout>
            <Box sx={{ p: 4 }}>
                {/* Header */}
                <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                        <Typography variant="h4" fontWeight={800} gutterBottom>
                            📊 Statistiques Globales
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Vue d'ensemble de tous les réservoirs - Cliquez sur un réservoir pour voir ses détails
                        </Typography>
                    </Box>
                    <Stack direction="row" spacing={2}>
                        <ToggleButtonGroup
                            value={viewMode}
                            exclusive
                            onChange={(_, newMode) => newMode && setViewMode(newMode)}
                            size="small"
                        >
                            <ToggleButton value="grid">
                                <ViewModule />
                            </ToggleButton>
                            <ToggleButton value="table">
                                <ViewList />
                            </ToggleButton>
                        </ToggleButtonGroup>
                        <Tooltip title="Exporter les données">
                            <IconButton onClick={handleExportData}>
                                <Download />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Actualiser">
                            <IconButton onClick={loadData}>
                                <Refresh />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>

                {/* Global Stats */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<WaterDrop sx={{ fontSize: 36 }} />}
                            title="Volume Total"
                            value={formatVolume(totalCurrent)}
                            gradient={GRADIENTS.info}
                            subtitle={`Sur ${formatVolume(totalCapacity)}`}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={totalVolumeTrend === 'up' ? <TrendingUp sx={{ fontSize: 36 }} /> : <TrendingDown sx={{ fontSize: 36 }} />}
                            title="Utilisation Moyenne"
                            value={formatPercentage(avgUtilization)}
                            gradient={avgUtilization > 80 ? GRADIENTS.warning : GRADIENTS.success}
                            subtitle={totalVolumeTrend === 'up' ? 'Tendance hausse' : 'Tendance baisse'}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Speed sx={{ fontSize: 36 }} />}
                            title="Efficacité Système"
                            value={`${optimalCount}/${reservoirs.length}`}
                            gradient={GRADIENTS.purple}
                            subtitle={`${Math.round((optimalCount / (reservoirs.length || 1)) * 100)}% optimal`}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} lg={3}>
                        <StatCard
                            icon={<Timeline sx={{ fontSize: 36 }} />}
                            title="Capacité Moyenne"
                            value={formatVolume(averageCapacity)}
                            gradient={GRADIENTS.ocean}
                            subtitle={`Niveau: ${formatVolume(averageCurrent)}`}
                        />
                    </Grid>
                </Grid>

                {/* Status Summary */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '2px solid', borderColor: STATUS_COLORS.success.main + '40' }}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <Box sx={{
                                    width: 56,
                                    height: 56,
                                    borderRadius: 2,
                                    background: STATUS_COLORS.success.bgLight,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '28px',
                                }}>
                                    ✅
                                </Box>
                                <Box>
                                    <Typography variant="h4" fontWeight={800} color={STATUS_COLORS.success.main}>
                                        {normalCount}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Réservoirs Normaux
                                    </Typography>
                                </Box>
                            </Stack>
                            <LinearProgress
                                variant="determinate"
                                value={reservoirs.length > 0 ? (normalCount / reservoirs.length) * 100 : 0}
                                sx={{
                                    mt: 2,
                                    height: 8,
                                    borderRadius: 4,
                                    bgcolor: STATUS_COLORS.success.bgLight,
                                    '& .MuiLinearProgress-bar': {
                                        bgcolor: STATUS_COLORS.success.main,
                                        borderRadius: 4,
                                    }
                                }}
                            />
                        </Paper>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '2px solid', borderColor: STATUS_COLORS.warning.main + '40' }}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <Box sx={{
                                    width: 56,
                                    height: 56,
                                    borderRadius: 2,
                                    background: STATUS_COLORS.warning.bgLight,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '28px',
                                }}>
                                    ⚠️
                                </Box>
                                <Box>
                                    <Typography variant="h4" fontWeight={800} color={STATUS_COLORS.warning.main}>
                                        {warningCount}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Alertes Actives
                                    </Typography>
                                </Box>
                            </Stack>
                            <LinearProgress
                                variant="determinate"
                                value={reservoirs.length > 0 ? (warningCount / reservoirs.length) * 100 : 0}
                                sx={{
                                    mt: 2,
                                    height: 8,
                                    borderRadius: 4,
                                    bgcolor: STATUS_COLORS.warning.bgLight,
                                    '& .MuiLinearProgress-bar': {
                                        bgcolor: STATUS_COLORS.warning.main,
                                        borderRadius: 4,
                                    }
                                }}
                            />
                        </Paper>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '2px solid', borderColor: STATUS_COLORS.error.main + '40' }}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <Box sx={{
                                    width: 56,
                                    height: 56,
                                    borderRadius: 2,
                                    background: STATUS_COLORS.error.bgLight,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '28px',
                                }}>
                                    🚨
                                </Box>
                                <Box>
                                    <Typography variant="h4" fontWeight={800} color={STATUS_COLORS.error.main}>
                                        {criticalCount}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Situations Critiques
                                    </Typography>
                                </Box>
                            </Stack>
                            <LinearProgress
                                variant="determinate"
                                value={reservoirs.length > 0 ? (criticalCount / reservoirs.length) * 100 : 0}
                                sx={{
                                    mt: 2,
                                    height: 8,
                                    borderRadius: 4,
                                    bgcolor: STATUS_COLORS.error.bgLight,
                                    '& .MuiLinearProgress-bar': {
                                        bgcolor: STATUS_COLORS.error.main,
                                        borderRadius: 4,
                                    }
                                }}
                            />
                        </Paper>
                    </Grid>
                </Grid>

                {/* Reservoirs List/Grid */}
                {viewMode === 'grid' ? (
                    <Grid container spacing={3}>
                        {reservoirStats.map((reservoir) => (
                            <Grid item xs={12} md={6} lg={4} key={reservoir.id}>
                                <Card
                                    elevation={0}
                                    onClick={() => setSelectedReservoir(reservoir)}
                                    sx={{
                                        cursor: 'pointer',
                                        border: '2px solid',
                                        borderColor: reservoir.status === 'critical' ? STATUS_COLORS.error.main + '40' :
                                            reservoir.status === 'warning' ? STATUS_COLORS.warning.main + '40' :
                                                STATUS_COLORS.success.main + '40',
                                        borderRadius: 3,
                                        transition: 'all 0.3s',
                                        '&:hover': {
                                            transform: 'translateY(-8px)',
                                            boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                                        },
                                    }}
                                >
                                    <CardContent>
                                        <Stack direction="row" justifyContent="space-between" alignItems="start" sx={{ mb: 2 }}>
                                            <Typography variant="h6" fontWeight={700}>
                                                {reservoir.nom}
                                            </Typography>
                                            <Chip
                                                label={reservoir.status === 'critical' ? 'Critique' : reservoir.status === 'warning' ? 'Alerte' : 'Normal'}
                                                color={reservoir.status === 'critical' ? 'error' : reservoir.status === 'warning' ? 'warning' : 'success'}
                                                size="small"
                                            />
                                        </Stack>

                                        <Grid container spacing={2} sx={{ mb: 2 }}>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Capacité</Typography>
                                                <Typography variant="body1" fontWeight={600}>{formatVolume(reservoir.capacite_max)}</Typography>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Typography variant="caption" color="text.secondary">Actuel</Typography>
                                                <Typography variant="body1" fontWeight={600}>{formatVolume(reservoir.niveau_actuel)}</Typography>
                                            </Grid>
                                        </Grid>

                                        <Box>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                <Typography variant="caption" fontWeight={600}>Utilisation</Typography>
                                                <Typography variant="caption" fontWeight={700} color={
                                                    reservoir.status === 'critical' ? 'error.main' :
                                                        reservoir.status === 'warning' ? 'warning.main' : 'success.main'
                                                }>
                                                    {formatPercentage(reservoir.utilization)}
                                                </Typography>
                                            </Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={reservoir.utilization}
                                                sx={{
                                                    height: 8,
                                                    borderRadius: 4,
                                                    bgcolor: reservoir.status === 'critical' ? STATUS_COLORS.error.bgLight :
                                                        reservoir.status === 'warning' ? STATUS_COLORS.warning.bgLight :
                                                            STATUS_COLORS.success.bgLight,
                                                    '& .MuiLinearProgress-bar': {
                                                        bgcolor: reservoir.status === 'critical' ? STATUS_COLORS.error.main :
                                                            reservoir.status === 'warning' ? STATUS_COLORS.warning.main :
                                                                STATUS_COLORS.success.main,
                                                        borderRadius: 4,
                                                    }
                                                }}
                                            />
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                ) : (
                    <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 3 }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell><strong>Nom</strong></TableCell>
                                    <TableCell><strong>Capacité</strong></TableCell>
                                    <TableCell><strong>Niveau</strong></TableCell>
                                    <TableCell><strong>Utilisation</strong></TableCell>
                                    <TableCell><strong>Statut</strong></TableCell>
                                    <TableCell><strong>Efficacité</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {reservoirStats.map((reservoir) => (
                                    <TableRow
                                        key={reservoir.id}
                                        onClick={() => setSelectedReservoir(reservoir)}
                                        sx={{
                                            cursor: 'pointer',
                                            '&:hover': { bgcolor: 'rgba(0,0,0,0.02)' },
                                        }}
                                    >
                                        <TableCell sx={{ fontWeight: 600 }}>{reservoir.nom}</TableCell>
                                        <TableCell>{formatVolume(reservoir.capacite_max)}</TableCell>
                                        <TableCell>{formatVolume(reservoir.niveau_actuel)}</TableCell>
                                        <TableCell>{formatPercentage(reservoir.utilization)}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={reservoir.status === 'critical' ? 'Critique' : reservoir.status === 'warning' ? 'Alerte' : 'Normal'}
                                                color={reservoir.status === 'critical' ? 'error' : reservoir.status === 'warning' ? 'warning' : 'success'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={reservoir.efficiency === 'optimal' ? 'Optimal' : 'Sous-optimal'}
                                                variant="outlined"
                                                size="small"
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </Box>
        </DashboardLayout>
    );
};
