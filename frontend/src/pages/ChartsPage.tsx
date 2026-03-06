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
    Button,
    ToggleButtonGroup,
    ToggleButton,
    Chip,
    Divider,
} from '@mui/material';
import {
    Refresh,
    ViewModule,
    ViewList,
    ArrowBack,
    Download,
    Fullscreen,
    CompareArrows,
} from '@mui/icons-material';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { WaterLevelChart } from '../components/WaterLevelChart';
import { FlowChart } from '../components/FlowChart';
import { StatisticsChart } from '../components/StatisticsChart';
import { GRADIENTS, STATUS_COLORS } from '../constants/colors';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';
import { formatVolume, formatPercentage } from '../utils/formatters';

export const ChartsPage: React.FC = () => {
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [selectedReservoir, setSelectedReservoir] = useState<Reservoir | null>(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [compareMode, setCompareMode] = useState(false);
    const [selectedForCompare, setSelectedForCompare] = useState<Reservoir[]>([]);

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

    const getReservoirStatus = (reservoir: Reservoir) => {
        const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
        const minThreshold = (reservoir.seuil_min / reservoir.capacite_max) * 100;
        const maxThreshold = (reservoir.seuil_max / reservoir.capacite_max) * 100;

        return {
            utilization,
            status: utilization >= maxThreshold ? 'critical' : utilization <= minThreshold ? 'warning' : 'normal',
        };
    };

    const handleExportCharts = () => {
        // Export functionality - could generate PDF or images
        alert('Export des graphiques en cours de développement...');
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

    // Individual Reservoir Charts View
    if (selectedReservoir) {
        const stats = getReservoirStatus(selectedReservoir);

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
                    <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                        <Box>
                            <Typography variant="h4" fontWeight={800} gutterBottom>
                                📈 Graphiques - {selectedReservoir.nom}
                            </Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                <Chip
                                    label={stats.status === 'critical' ? 'Critique' : stats.status === 'warning' ? 'Alerte' : 'Normal'}
                                    color={stats.status === 'critical' ? 'error' : stats.status === 'warning' ? 'warning' : 'success'}
                                />
                                <Chip
                                    label={`${formatPercentage(stats.utilization)} rempli`}
                                    variant="outlined"
                                />
                            </Stack>
                        </Box>
                        <Stack direction="row" spacing={2}>
                            <Tooltip title="Exporter les graphiques">
                                <IconButton onClick={handleExportCharts}>
                                    <Download />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Plein écran">
                                <IconButton>
                                    <Fullscreen />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Box>

                    {/* Charts */}
                    <Grid container spacing={3}>
                        <Grid item xs={12}>
                            <WaterLevelChart reservoir={selectedReservoir} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FlowChart reservoir={selectedReservoir} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <StatisticsChart reservoir={selectedReservoir} />
                        </Grid>
                    </Grid>

                    {/* Chart Info */}
                    <Paper elevation={0} sx={{ p: 3, mt: 3, borderRadius: 3, background: GRADIENTS.primary }}>
                        <Typography variant="h6" fontWeight={700} sx={{ color: 'white', mb: 2 }}>
                            💡 Analyse des Graphiques
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={4}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                                    <strong>Niveau d'Eau:</strong> Visualise l'évolution du niveau au fil du temps
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                                    <strong>Flux:</strong> Compare les entrées et sorties d'eau
                                </Typography>
                            </Grid>
                            <Grid item xs={12} md={4}>
                                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                                    <strong>Statistiques:</strong> Montre les variations de volume
                                </Typography>
                            </Grid>
                        </Grid>
                    </Paper>
                </Box>
            </DashboardLayout>
        );
    }

    // Overview of ALL Reservoirs Charts
    return (
        <DashboardLayout>
            <Box sx={{ p: 4 }}>
                {/* Header */}
                <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                    <Box>
                        <Typography variant="h4" fontWeight={800} gutterBottom>
                            📈 Graphiques & Visualisations
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Vue d'ensemble des graphiques - Cliquez sur un réservoir pour voir ses graphiques détaillés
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
                            <ToggleButton value="list">
                                <ViewList />
                            </ToggleButton>
                        </ToggleButtonGroup>
                        <Tooltip title="Mode comparaison">
                            <IconButton
                                onClick={() => setCompareMode(!compareMode)}
                                color={compareMode ? 'primary' : 'default'}
                            >
                                <CompareArrows />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Actualiser">
                            <IconButton onClick={loadData}>
                                <Refresh />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>

                {/* Compare Mode Info */}
                {compareMode && (
                    <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, background: GRADIENTS.info }}>
                        <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                            🔄 Mode Comparaison: Sélectionnez jusqu'à 3 réservoirs pour comparer leurs graphiques
                            {selectedForCompare.length > 0 && ` (${selectedForCompare.length} sélectionné(s))`}
                        </Typography>
                    </Paper>
                )}

                {/* Quick Stats */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, background: GRADIENTS.primary }}>
                            <Typography variant="h3" fontWeight={800} sx={{ color: 'white' }}>
                                {reservoirs.length}
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                                Réservoirs Surveillés
                            </Typography>
                        </Paper>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, background: GRADIENTS.success }}>
                            <Typography variant="h3" fontWeight={800} sx={{ color: 'white' }}>
                                {reservoirs.length * 3}
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                                Graphiques Disponibles
                            </Typography>
                        </Paper>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, background: GRADIENTS.purple }}>
                            <Typography variant="h3" fontWeight={800} sx={{ color: 'white' }}>
                                24/7
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                                Monitoring en Temps Réel
                            </Typography>
                        </Paper>
                    </Grid>
                </Grid>

                {/* Reservoirs Grid/List */}
                {reservoirs.length === 0 ? (
                    <Paper elevation={0} sx={{ p: 8, textAlign: 'center', borderRadius: 3 }}>
                        <Typography variant="h5" fontWeight={700} gutterBottom>
                            📊 Aucun réservoir disponible
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Créez un réservoir pour visualiser les graphiques
                        </Typography>
                    </Paper>
                ) : viewMode === 'grid' ? (
                    <Grid container spacing={3}>
                        {reservoirs.map((reservoir) => {
                            const stats = getReservoirStatus(reservoir);
                            const isSelected = selectedForCompare.some(r => r.id === reservoir.id);

                            return (
                                <Grid item xs={12} sm={6} lg={4} key={reservoir.id}>
                                    <Card
                                        elevation={0}
                                        onClick={() => {
                                            if (compareMode) {
                                                if (isSelected) {
                                                    setSelectedForCompare(selectedForCompare.filter(r => r.id !== reservoir.id));
                                                } else if (selectedForCompare.length < 3) {
                                                    setSelectedForCompare([...selectedForCompare, reservoir]);
                                                }
                                            } else {
                                                setSelectedReservoir(reservoir);
                                            }
                                        }}
                                        sx={{
                                            cursor: 'pointer',
                                            border: '2px solid',
                                            borderColor: isSelected ? 'primary.main' :
                                                stats.status === 'critical' ? STATUS_COLORS.error.main + '40' :
                                                    stats.status === 'warning' ? STATUS_COLORS.warning.main + '40' :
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
                                                <Box>
                                                    <Typography variant="h6" fontWeight={700}>
                                                        💧 {reservoir.nom}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {formatVolume(reservoir.niveau_actuel)} / {formatVolume(reservoir.capacite_max)}
                                                    </Typography>
                                                </Box>
                                                <Chip
                                                    label={formatPercentage(stats.utilization)}
                                                    color={stats.status === 'critical' ? 'error' : stats.status === 'warning' ? 'warning' : 'success'}
                                                    size="small"
                                                />
                                            </Stack>

                                            <Divider sx={{ my: 2 }} />

                                            <Stack spacing={1}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Box sx={{
                                                        width: 8,
                                                        height: 8,
                                                        borderRadius: '50%',
                                                        bgcolor: STATUS_COLORS.info.main
                                                    }} />
                                                    <Typography variant="body2">Niveau d'Eau</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Box sx={{
                                                        width: 8,
                                                        height: 8,
                                                        borderRadius: '50%',
                                                        bgcolor: STATUS_COLORS.success.main
                                                    }} />
                                                    <Typography variant="body2">Flux Entrant/Sortant</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Box sx={{
                                                        width: 8,
                                                        height: 8,
                                                        borderRadius: '50%',
                                                        bgcolor: STATUS_COLORS.warning.main
                                                    }} />
                                                    <Typography variant="body2">Statistiques Volume</Typography>
                                                </Box>
                                            </Stack>

                                            {isSelected && (
                                                <Chip
                                                    label="Sélectionné pour comparaison"
                                                    color="primary"
                                                    size="small"
                                                    sx={{ mt: 2 }}
                                                />
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>
                            );
                        })}
                    </Grid>
                ) : (
                    <Stack spacing={2}>
                        {reservoirs.map((reservoir) => {
                            const stats = getReservoirStatus(reservoir);
                            const isSelected = selectedForCompare.some(r => r.id === reservoir.id);

                            return (
                                <Paper
                                    key={reservoir.id}
                                    elevation={0}
                                    onClick={() => {
                                        if (compareMode) {
                                            if (isSelected) {
                                                setSelectedForCompare(selectedForCompare.filter(r => r.id !== reservoir.id));
                                            } else if (selectedForCompare.length < 3) {
                                                setSelectedForCompare([...selectedForCompare, reservoir]);
                                            }
                                        } else {
                                            setSelectedReservoir(reservoir);
                                        }
                                    }}
                                    sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        border: '2px solid',
                                        borderColor: isSelected ? 'primary.main' :
                                            stats.status === 'critical' ? STATUS_COLORS.error.main + '40' :
                                                stats.status === 'warning' ? STATUS_COLORS.warning.main + '40' :
                                                    STATUS_COLORS.success.main + '40',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                                        },
                                    }}
                                >
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid item xs={12} md={3}>
                                            <Typography variant="h6" fontWeight={700}>
                                                💧 {reservoir.nom}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant="caption" color="text.secondary">Niveau</Typography>
                                            <Typography variant="body1" fontWeight={600}>
                                                {formatVolume(reservoir.niveau_actuel)}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={3}>
                                            <Typography variant="caption" color="text.secondary">Capacité</Typography>
                                            <Typography variant="body1" fontWeight={600}>
                                                {formatVolume(reservoir.capacite_max)}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={3}>
                                            <Chip
                                                label={`${formatPercentage(stats.utilization)} - ${stats.status === 'critical' ? 'Critique' : stats.status === 'warning' ? 'Alerte' : 'Normal'}`}
                                                color={stats.status === 'critical' ? 'error' : stats.status === 'warning' ? 'warning' : 'success'}
                                            />
                                        </Grid>
                                    </Grid>
                                </Paper>
                            );
                        })}
                    </Stack>
                )}

                {/* Comparison View */}
                {compareMode && selectedForCompare.length > 0 && (
                    <Paper elevation={0} sx={{ p: 3, mt: 4, borderRadius: 3 }}>
                        <Typography variant="h6" fontWeight={700} gutterBottom>
                            🔄 Comparaison des Réservoirs Sélectionnés
                        </Typography>
                        <Grid container spacing={3} sx={{ mt: 2 }}>
                            {selectedForCompare.map((reservoir) => (
                                <Grid item xs={12} md={4} key={reservoir.id}>
                                    <WaterLevelChart reservoir={reservoir} />
                                </Grid>
                            ))}
                        </Grid>
                    </Paper>
                )}
            </Box>
        </DashboardLayout>
    );
};
