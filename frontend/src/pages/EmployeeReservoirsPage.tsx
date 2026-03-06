import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    CircularProgress,
    Stack,
    Chip,
    LinearProgress,
    alpha,
    Fade,
    Box,
    Button,
    IconButton,
    Tooltip,
} from '@mui/material';
import {
    WaterDrop,
    Visibility,
    Refresh,
    PlayArrow,
} from '@mui/icons-material';
import axios from 'axios';

interface Reservoir {
    id: string;
    nom: string;
    capacite_max: number;
    niveau_actuel: number;
    seuil_min: number;
    seuil_max: number;
    localisation: string;
}

export const EmployeeReservoirsPage: React.FC = () => {
    const navigate = useNavigate();
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        loadReservoirs();
    }, []);

    const loadReservoirs = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:8000/api/reservoirs/admin/${user.admin_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReservoirs(response.data);
        } catch (error) {
            console.error('Error loading reservoirs:', error);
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

    const formatVolume = (volume: number) => {
        return `${volume.toLocaleString()} m³`;
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress size={60} sx={{ color: '#667eea' }} />
            </Box>
        );
    }

    return (
        <Container maxWidth="xl">
            {/* Header */}
            <Fade in timeout={400}>
                <Box sx={{ mb: 4 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Box>
                            <Typography variant="h4" fontWeight={900} gutterBottom sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                                💧 Mes Réservoirs
                            </Typography>
                            <Typography variant="body1" color="text.secondary" fontWeight={600}>
                                {reservoirs.length} réservoir(s) disponible(s)
                            </Typography>
                        </Box>
                        <Tooltip title="Actualiser">
                            <IconButton
                                onClick={loadReservoirs}
                                sx={{
                                    bgcolor: alpha('#667eea', 0.1),
                                    '&:hover': {
                                        bgcolor: alpha('#667eea', 0.2),
                                        transform: 'rotate(180deg)',
                                    },
                                    transition: 'all 0.5s',
                                }}
                            >
                                <Refresh sx={{ color: '#667eea' }} />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>
            </Fade>

            {/* Reservoirs Grid */}
            <Grid container spacing={3}>
                {reservoirs.map((reservoir, index) => {
                    const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
                    const status = getStatus(reservoir);

                    return (
                        <Grid item xs={12} md={6} lg={4} key={reservoir.id}>
                            <Fade in timeout={600 + index * 100}>
                                <Card
                                    elevation={0}
                                    sx={{
                                        borderRadius: 3,
                                        border: '1px solid #e2e8f0',
                                        background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                                        transition: 'all 0.3s',
                                        '&:hover': {
                                            transform: 'translateY(-8px)',
                                            boxShadow: '0 12px 32px rgba(102, 126, 234, 0.15)',
                                        },
                                    }}
                                >
                                    <CardContent sx={{ p: 3 }}>
                                        {/* Header */}
                                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                                            <Box>
                                                <Typography variant="h6" fontWeight={800} gutterBottom>
                                                    {reservoir.nom}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    📍 {reservoir.localisation}
                                                </Typography>
                                            </Box>
                                            <Chip
                                                label={status.label}
                                                size="small"
                                                sx={{
                                                    bgcolor: status.color,
                                                    color: 'white',
                                                    fontWeight: 700,
                                                }}
                                            />
                                        </Stack>

                                        {/* Progress */}
                                        <Box sx={{ mb: 2 }}>
                                            <Stack direction="row" justifyContent="space-between" mb={1}>
                                                <Typography variant="caption" fontWeight={600}>
                                                    Utilisation
                                                </Typography>
                                                <Typography variant="caption" fontWeight={800} sx={{ color: status.color }}>
                                                    {utilization.toFixed(1)}%
                                                </Typography>
                                            </Stack>
                                            <LinearProgress
                                                variant="determinate"
                                                value={utilization}
                                                sx={{
                                                    height: 8,
                                                    borderRadius: 4,
                                                    bgcolor: alpha(status.color, 0.1),
                                                    '& .MuiLinearProgress-bar': {
                                                        bgcolor: status.color,
                                                        borderRadius: 4,
                                                    },
                                                }}
                                            />
                                        </Box>

                                        {/* Stats */}
                                        <Stack spacing={1} mb={2}>
                                            <Stack direction="row" justifyContent="space-between">
                                                <Typography variant="caption" color="text.secondary">
                                                    Niveau actuel:
                                                </Typography>
                                                <Typography variant="caption" fontWeight={700}>
                                                    {formatVolume(reservoir.niveau_actuel)}
                                                </Typography>
                                            </Stack>
                                            <Stack direction="row" justifyContent="space-between">
                                                <Typography variant="caption" color="text.secondary">
                                                    Capacité max:
                                                </Typography>
                                                <Typography variant="caption" fontWeight={700}>
                                                    {formatVolume(reservoir.capacite_max)}
                                                </Typography>
                                            </Stack>
                                        </Stack>

                                        {/* Action Buttons */}
                                        <Stack direction="row" spacing={1}>
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                startIcon={<Visibility />}
                                                onClick={() => navigate(`/employee/reservoir/${reservoir.id}`)}
                                                sx={{
                                                    py: 1.5,
                                                    borderRadius: 2,
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    fontWeight: 700,
                                                    '&:hover': {
                                                        background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                                                    },
                                                }}
                                            >
                                                Détails
                                            </Button>
                                            <Button
                                                fullWidth
                                                variant="outlined"
                                                startIcon={<PlayArrow />}
                                                onClick={() => navigate(`/employee/reservoir/${reservoir.id}?view=simulation`)}
                                                sx={{
                                                    py: 1.5,
                                                    borderRadius: 2,
                                                    borderColor: '#f093fb',
                                                    borderWidth: 2,
                                                    color: '#f093fb',
                                                    fontWeight: 700,
                                                    '&:hover': {
                                                        borderWidth: 2,
                                                        borderColor: '#f5576c',
                                                        bgcolor: alpha('#f093fb', 0.1),
                                                    },
                                                }}
                                            >
                                                Simulation
                                            </Button>
                                        </Stack>
                                    </CardContent>
                                </Card>
                            </Fade>
                        </Grid>
                    );
                })}
            </Grid>

            {/* Empty State */}
            {reservoirs.length === 0 && (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <WaterDrop sx={{ fontSize: 80, color: '#cbd5e1', mb: 2 }} />
                    <Typography variant="h6" fontWeight={700} color="text.secondary">
                        Aucun réservoir disponible
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Contactez votre administrateur
                    </Typography>
                </Box>
            )}
        </Container>
    );
};
