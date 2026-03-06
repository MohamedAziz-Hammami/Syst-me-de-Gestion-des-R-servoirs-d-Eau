import React, { useState, useEffect } from 'react';
import {
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Stack,
    Box,
    Chip,
    alpha,
    Fade,
    Button,
    TextField,
    MenuItem,
} from '@mui/material';
import {
    Warning,
    Phone,
    Email,
    LocationOn,
    ReportProblem,
} from '@mui/icons-material';
import axios from 'axios';

interface Reservoir {
    id: string;
    nom: string;
    niveau_actuel: number;
    capacite_max: number;
    seuil_min: number;
    seuil_max: number;
}

export const EmployeeEmergencyPage: React.FC = () => {
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [selectedReservoir, setSelectedReservoir] = useState('');
    const [emergencyType, setEmergencyType] = useState('');
    const [description, setDescription] = useState('');

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        loadReservoirs();
    }, []);

    const loadReservoirs = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`http://localhost:8000/api/reservoirs/admin/${user.admin_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReservoirs(response.data);
        } catch (error) {
            console.error('Error loading reservoirs:', error);
        }
    };

    const getCriticalReservoirs = () => {
        return reservoirs.filter(r => {
            const utilization = (r.niveau_actuel / r.capacite_max) * 100;
            const maxPct = (r.seuil_max / r.capacite_max) * 100;
            const minPct = (r.seuil_min / r.capacite_max) * 100;
            return utilization >= maxPct || utilization <= minPct;
        });
    };

    const handleSubmitEmergency = () => {
        // In a real app, this would send to backend
        alert('Urgence signalée! L\'administrateur sera notifié immédiatement.');
        setSelectedReservoir('');
        setEmergencyType('');
        setDescription('');
    };

    const criticalReservoirs = getCriticalReservoirs();

    return (
        <Container maxWidth="xl">
            {/* Header */}
            <Fade in timeout={400}>
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" fontWeight={900} gutterBottom sx={{
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                        🚨 Urgence Technique
                    </Typography>
                    <Typography variant="body1" color="text.secondary" fontWeight={600}>
                        Signaler une urgence ou consulter les contacts d'urgence
                    </Typography>
                </Box>
            </Fade>

            <Grid container spacing={4}>
                {/* Critical Alerts */}
                <Grid item xs={12} lg={6}>
                    <Fade in timeout={600}>
                        <Card
                            elevation={0}
                            sx={{
                                borderRadius: 3,
                                border: '2px solid #fee2e2',
                                background: 'linear-gradient(135deg, #ffffff 0%, #fef2f2 100%)',
                            }}
                        >
                            <CardContent sx={{ p: 3 }}>
                                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                    <Box
                                        sx={{
                                            width: 56,
                                            height: 56,
                                            borderRadius: 2,
                                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <Warning sx={{ fontSize: 32, color: 'white' }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight={800}>
                                            Alertes Critiques
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {criticalReservoirs.length} réservoir(s) en situation critique
                                        </Typography>
                                    </Box>
                                </Stack>

                                {criticalReservoirs.length > 0 ? (
                                    <Stack spacing={2}>
                                        {criticalReservoirs.map(reservoir => {
                                            const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
                                            const maxPct = (reservoir.seuil_max / reservoir.capacite_max) * 100;
                                            const isCritical = utilization >= maxPct;

                                            return (
                                                <Box
                                                    key={reservoir.id}
                                                    sx={{
                                                        p: 2,
                                                        borderRadius: 2,
                                                        bgcolor: alpha(isCritical ? '#ef4444' : '#f59e0b', 0.1),
                                                        border: `1px solid ${alpha(isCritical ? '#ef4444' : '#f59e0b', 0.2)}`,
                                                    }}
                                                >
                                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                        <Box>
                                                            <Typography variant="subtitle2" fontWeight={700}>
                                                                {reservoir.nom}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                Utilisation: {utilization.toFixed(1)}%
                                                            </Typography>
                                                        </Box>
                                                        <Chip
                                                            label={isCritical ? 'CRITIQUE' : 'ALERTE'}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: isCritical ? '#ef4444' : '#f59e0b',
                                                                color: 'white',
                                                                fontWeight: 700,
                                                            }}
                                                        />
                                                    </Stack>
                                                </Box>
                                            );
                                        })}
                                    </Stack>
                                ) : (
                                    <Box sx={{ textAlign: 'center', py: 4 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            ✅ Aucune alerte critique
                                        </Typography>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Fade>
                </Grid>

                {/* Report Emergency */}
                <Grid item xs={12} lg={6}>
                    <Fade in timeout={700}>
                        <Card
                            elevation={0}
                            sx={{
                                borderRadius: 3,
                                border: '1px solid #e2e8f0',
                                background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                            }}
                        >
                            <CardContent sx={{ p: 3 }}>
                                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                    <Box
                                        sx={{
                                            width: 56,
                                            height: 56,
                                            borderRadius: 2,
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <ReportProblem sx={{ fontSize: 32, color: 'white' }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight={800}>
                                            Signaler une Urgence
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Remplissez le formulaire ci-dessous
                                        </Typography>
                                    </Box>
                                </Stack>

                                <Stack spacing={2}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Réservoir concerné"
                                        value={selectedReservoir}
                                        onChange={(e) => setSelectedReservoir(e.target.value)}
                                    >
                                        {reservoirs.map(r => (
                                            <MenuItem key={r.id} value={r.id}>{r.nom}</MenuItem>
                                        ))}
                                    </TextField>

                                    <TextField
                                        select
                                        fullWidth
                                        label="Type d'urgence"
                                        value={emergencyType}
                                        onChange={(e) => setEmergencyType(e.target.value)}
                                    >
                                        <MenuItem value="fuite">Fuite détectée</MenuItem>
                                        <MenuItem value="panne">Panne technique</MenuItem>
                                        <MenuItem value="surcharge">Surcharge</MenuItem>
                                        <MenuItem value="contamination">Contamination</MenuItem>
                                        <MenuItem value="autre">Autre</MenuItem>
                                    </TextField>

                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={4}
                                        label="Description"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Décrivez l'urgence en détail..."
                                    />

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        size="large"
                                        disabled={!selectedReservoir || !emergencyType || !description}
                                        onClick={handleSubmitEmergency}
                                        sx={{
                                            py: 1.5,
                                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                            fontWeight: 700,
                                            '&:hover': {
                                                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                                            },
                                        }}
                                    >
                                        🚨 Signaler l'Urgence
                                    </Button>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Fade>
                </Grid>

                {/* Emergency Contacts */}
                <Grid item xs={12}>
                    <Fade in timeout={800}>
                        <Card
                            elevation={0}
                            sx={{
                                borderRadius: 3,
                                border: '1px solid #e2e8f0',
                                background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
                            }}
                        >
                            <CardContent sx={{ p: 3 }}>
                                <Typography variant="h6" fontWeight={800} gutterBottom>
                                    📞 Contacts d'Urgence
                                </Typography>
                                <Grid container spacing={3} mt={1}>
                                    <Grid item xs={12} md={4}>
                                        <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha('#667eea', 0.05) }}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Phone sx={{ color: '#667eea', fontSize: 32 }} />
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Service Technique
                                                    </Typography>
                                                    <Typography variant="h6" fontWeight={700}>
                                                        +216 XX XXX XXX
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha('#10b981', 0.05) }}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Email sx={{ color: '#10b981', fontSize: 32 }} />
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Email Urgence
                                                    </Typography>
                                                    <Typography variant="subtitle2" fontWeight={700}>
                                                        urgence@waterguard.tn
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha('#f59e0b', 0.05) }}>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <LocationOn sx={{ color: '#f59e0b', fontSize: 32 }} />
                                                <Box>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Adresse
                                                    </Typography>
                                                    <Typography variant="subtitle2" fontWeight={700}>
                                                        Centre Technique Principal
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    </Fade>
                </Grid>
            </Grid>
        </Container>
    );
};
