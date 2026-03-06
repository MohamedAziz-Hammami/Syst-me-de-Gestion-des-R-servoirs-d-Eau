import React, { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Grid,
    Paper,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Stack,
    IconButton,
    Tooltip,
    alpha,
    Fade,
    TextField,
    MenuItem,
    CircularProgress,
} from '@mui/material';
import {
    Download,
    Print,
    FilterList,
    TrendingUp,
    TrendingDown,
    Assessment,
    CalendarToday,
    WaterDrop,
} from '@mui/icons-material';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';
import { formatVolume, formatPercentage } from '../utils/formatters';

export const ReportsPage: React.FC = () => {
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState<string>('all');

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

    const getStatus = (reservoir: Reservoir) => {
        const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
        const maxPct = (reservoir.seuil_max / reservoir.capacite_max) * 100;
        const minPct = (reservoir.seuil_min / reservoir.capacite_max) * 100;

        if (utilization >= maxPct) return { label: 'Critique', color: '#ef4444' };
        if (utilization <= minPct) return { label: 'Alerte', color: '#f59e0b' };
        return { label: 'Normal', color: '#10b981' };
    };

    const filteredReservoirs = reservoirs.filter(r => {
        if (filterStatus === 'all') return true;
        const status = getStatus(r);
        return status.label.toLowerCase() === filterStatus;
    });

    const handleExport = () => {
        const csvContent = [
            ['Nom', 'Capacité Max (m³)', 'Niveau Actuel (m³)', 'Utilisation (%)', 'Statut', 'Dernière Mise à Jour'],
            ...filteredReservoirs.map(r => [
                r.nom,
                r.capacite_max,
                r.niveau_actuel,
                ((r.niveau_actuel / r.capacite_max) * 100).toFixed(2),
                getStatus(r).label,
                new Date(r.derniere_mise_a_jour).toLocaleString('fr-FR')
            ])
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `rapport_reservoirs_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    const handlePrint = () => {
        window.print();
    };

    const totalCapacity = reservoirs.reduce((sum, r) => sum + r.capacite_max, 0);
    const totalCurrent = reservoirs.reduce((sum, r) => sum + r.niveau_actuel, 0);
    const avgUtilization = totalCapacity > 0 ? (totalCurrent / totalCapacity) * 100 : 0;

    const criticalCount = reservoirs.filter(r => getStatus(r).label === 'Critique').length;
    const warningCount = reservoirs.filter(r => getStatus(r).label === 'Alerte').length;
    const normalCount = reservoirs.filter(r => getStatus(r).label === 'Normal').length;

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
                    <Box sx={{ mb: 4 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                            <Box>
                                <Typography variant="h3" fontWeight={900} gutterBottom sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}>
                                    📊 Rapports
                                </Typography>
                                <Typography variant="body1" color="text.secondary" fontWeight={600}>
                                    Rapports détaillés et exportables de tous vos réservoirs
                                </Typography>
                            </Box>
                            <Stack direction="row" spacing={2}>
                                <Tooltip title="Exporter en CSV">
                                    <Button
                                        variant="contained"
                                        startIcon={<Download />}
                                        onClick={handleExport}
                                        sx={{
                                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                            fontWeight: 700,
                                            boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)',
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                                                boxShadow: '0 6px 20px rgba(16, 185, 129, 0.35)',
                                            },
                                        }}
                                    >
                                        Exporter
                                    </Button>
                                </Tooltip>
                                <Tooltip title="Imprimer">
                                    <IconButton
                                        onClick={handlePrint}
                                        sx={{
                                            bgcolor: alpha('#667eea', 0.1),
                                            '&:hover': { bgcolor: alpha('#667eea', 0.2) },
                                        }}
                                    >
                                        <Print sx={{ color: '#667eea' }} />
                                    </IconButton>
                                </Tooltip>
                            </Stack>
                        </Stack>

                        {/* Summary Cards */}
                        <Grid container spacing={3} mb={3}>
                            <Grid item xs={12} md={3}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        color: 'white',
                                        boxShadow: '0 8px 24px rgba(102, 126, 234, 0.25)',
                                    }}
                                >
                                    <Stack direction="row" alignItems="center" spacing={2}>
                                        <Box
                                            sx={{
                                                width: 56,
                                                height: 56,
                                                borderRadius: 2,
                                                bgcolor: 'rgba(255,255,255,0.2)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <WaterDrop sx={{ fontSize: 32 }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h4" fontWeight={900}>
                                                {reservoirs.length}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                                Total Réservoirs
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        color: 'white',
                                        boxShadow: '0 8px 24px rgba(16, 185, 129, 0.25)',
                                    }}
                                >
                                    <Stack direction="row" alignItems="center" spacing={2}>
                                        <Box
                                            sx={{
                                                width: 56,
                                                height: 56,
                                                borderRadius: 2,
                                                bgcolor: 'rgba(255,255,255,0.2)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <TrendingUp sx={{ fontSize: 32 }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h4" fontWeight={900}>
                                                {normalCount}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                                Normaux
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                                        color: 'white',
                                        boxShadow: '0 8px 24px rgba(245, 158, 11, 0.25)',
                                    }}
                                >
                                    <Stack direction="row" alignItems="center" spacing={2}>
                                        <Box
                                            sx={{
                                                width: 56,
                                                height: 56,
                                                borderRadius: 2,
                                                bgcolor: 'rgba(255,255,255,0.2)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Assessment sx={{ fontSize: 32 }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h4" fontWeight={900}>
                                                {warningCount}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                                Alertes
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: 3,
                                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                        color: 'white',
                                        boxShadow: '0 8px 24px rgba(239, 68, 68, 0.25)',
                                    }}
                                >
                                    <Stack direction="row" alignItems="center" spacing={2}>
                                        <Box
                                            sx={{
                                                width: 56,
                                                height: 56,
                                                borderRadius: 2,
                                                bgcolor: 'rgba(255,255,255,0.2)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <TrendingDown sx={{ fontSize: 32 }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h4" fontWeight={900}>
                                                {criticalCount}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.9 }}>
                                                Critiques
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Paper>
                            </Grid>
                        </Grid>
                    </Box>
                </Fade>

                {/* Filters */}
                <Fade in timeout={600}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            mb: 3,
                            borderRadius: 3,
                            border: '1px solid #e2e8f0',
                            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={2}>
                            <FilterList sx={{ color: '#667eea' }} />
                            <Typography variant="subtitle1" fontWeight={700}>
                                Filtrer par statut:
                            </Typography>
                            <TextField
                                select
                                size="small"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                sx={{ minWidth: 200 }}
                            >
                                <MenuItem value="all">Tous</MenuItem>
                                <MenuItem value="normal">Normal</MenuItem>
                                <MenuItem value="alerte">Alerte</MenuItem>
                                <MenuItem value="critique">Critique</MenuItem>
                            </TextField>
                            <Chip
                                label={`${filteredReservoirs.length} résultat(s)`}
                                sx={{
                                    bgcolor: alpha('#667eea', 0.1),
                                    color: '#667eea',
                                    fontWeight: 700,
                                }}
                            />
                        </Stack>
                    </Paper>
                </Fade>

                {/* Data Table */}
                <Fade in timeout={800}>
                    <TableContainer
                        component={Paper}
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
                        }}
                    >
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: alpha('#667eea', 0.05) }}>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Réservoir</TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Capacité Max</TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Niveau Actuel</TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Utilisation</TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Seuil Min</TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Seuil Max</TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Statut</TableCell>
                                    <TableCell sx={{ fontWeight: 800, fontSize: 14 }}>Dernière MAJ</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredReservoirs.map((reservoir, index) => {
                                    const status = getStatus(reservoir);
                                    const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;

                                    return (
                                        <TableRow
                                            key={reservoir.id}
                                            sx={{
                                                '&:hover': {
                                                    bgcolor: alpha('#667eea', 0.03),
                                                },
                                                transition: 'all 0.2s',
                                            }}
                                        >
                                            <TableCell sx={{ fontWeight: 700 }}>{reservoir.nom}</TableCell>
                                            <TableCell>{formatVolume(reservoir.capacite_max)}</TableCell>
                                            <TableCell>{formatVolume(reservoir.niveau_actuel)}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={formatPercentage(utilization)}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: alpha(status.color, 0.1),
                                                        color: status.color,
                                                        fontWeight: 700,
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>{formatVolume(reservoir.seuil_min)}</TableCell>
                                            <TableCell>{formatVolume(reservoir.seuil_max)}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={status.label}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: status.color,
                                                        color: 'white',
                                                        fontWeight: 700,
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontSize: 12 }}>
                                                {new Date(reservoir.derniere_mise_a_jour).toLocaleString('fr-FR')}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Fade>
            </Container>
        </DashboardLayout>
    );
};
