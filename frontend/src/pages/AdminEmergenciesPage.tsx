import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Stack,
    Chip,
    CircularProgress,
    Alert,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    IconButton,
    Divider,
    Container,
    alpha,
} from '@mui/material';
import {
    Error as ErrorIcon,
    Warning as WarningIcon,
    ReportProblem as ReportIcon,
    Info as InfoIcon,
    Close,
    AccessTime,
    Person,
    WaterDrop,
    FilterList,
} from '@mui/icons-material';
import axios from 'axios';
import { DashboardLayout } from '../components/layout/DashboardLayout';

interface Urgence {
    id: string;
    user_id: string;
    user_name: string;
    user_email: string;
    reservoir_id: string;
    reservoir_name: string;
    urgence_type: 'critique' | 'haute' | 'moyenne' | 'basse';
    titre: string;
    description: string;
    status: 'en_attente' | 'en_cours' | 'resolu';
    created_at: string;
    updated_at: string;
    resolved_at?: string;
    resolved_by?: string;
}

const API_BASE_URL = 'http://localhost:8000';

const urgencyConfig = {
    critique: {
        color: '#dc2626',
        icon: <ErrorIcon sx={{ fontSize: 22 }} />,
        label: 'Critique',
        bg: '#fef2f2',
        gradient: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
    },
    haute: {
        color: '#ea580c',
        icon: <WarningIcon sx={{ fontSize: 22 }} />,
        label: 'Haute',
        bg: '#fff7ed',
        gradient: 'linear-gradient(135deg, #ea580c 0%, #c2410c 100%)',
    },
    moyenne: {
        color: '#f59e0b',
        icon: <ReportIcon sx={{ fontSize: 22 }} />,
        label: 'Moyenne',
        bg: '#fffbeb',
        gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    },
    basse: {
        color: '#10b981',
        icon: <InfoIcon sx={{ fontSize: 22 }} />,
        label: 'Basse',
        bg: '#f0fdf4',
        gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    },
};

const statusConfig = {
    en_attente: { color: '#f59e0b', label: 'En Attente', bg: '#fffbeb' },
    en_cours: { color: '#3b82f6', label: 'En Cours', bg: '#eff6ff' },
    resolu: { color: '#10b981', label: 'Résolu', bg: '#f0fdf4' },
};

const AdminEmergenciesPage: React.FC = () => {
    const [urgences, setUrgences] = useState<Urgence[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('all');
    const [filterUrgency, setFilterUrgency] = useState<string>('all');
    const [selectedUrgence, setSelectedUrgence] = useState<Urgence | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    useEffect(() => {
        fetchUrgences();
    }, [filterStatus, filterUrgency]);

    const fetchUrgences = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const params: any = {};
            if (filterStatus !== 'all') params.status = filterStatus;
            if (filterUrgency !== 'all') params.urgence_type = filterUrgency;

            const response = await axios.get(`${API_BASE_URL}/api/urgences/admin/employees`, {
                headers: { Authorization: `Bearer ${token}` },
                params,
            });

            setUrgences(response.data);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching urgences:', err);
            setError(err.response?.data?.detail || 'Erreur lors du chargement des urgences');
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (urgence: Urgence) => {
        setSelectedUrgence(urgence);
        setDialogOpen(true);
    };

    const handleUpdateStatus = async (urgenceId: string, newStatus: string) => {
        try {
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            await axios.patch(
                `${API_BASE_URL}/api/urgences/${urgenceId}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchUrgences();
            setDialogOpen(false);
        } catch (err: any) {
            console.error('Error updating status:', err);
            alert('Erreur lors de la mise à jour du statut');
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'À l\'instant';
        if (minutes < 60) return `Il y a ${minutes} min`;
        if (hours < 24) return `Il y a ${hours}h`;
        if (days < 7) return `Il y a ${days}j`;

        return date.toLocaleString('fr-FR', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <DashboardLayout>
            <Container maxWidth="xl" sx={{ py: 4 }}>
                {/* Header Section */}
                <Box sx={{ mb: 5 }}>
                    <Stack direction="row" alignItems="center" spacing={2} mb={1}>
                        <Box
                            sx={{
                                width: 56,
                                height: 56,
                                borderRadius: 3,
                                background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 16px rgba(220, 38, 38, 0.3)',
                            }}
                        >
                            <WarningIcon sx={{ fontSize: 32, color: '#fff' }} />
                        </Box>
                        <Box>
                            <Typography
                                variant="h4"
                                sx={{
                                    fontWeight: 800,
                                    color: '#1e293b',
                                    letterSpacing: '-0.02em',
                                }}
                            >
                                Urgences Techniques
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                                Gérez les urgences signalées par vos employés
                            </Typography>
                        </Box>
                    </Stack>
                </Box>

                {/* Filters */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        mb: 4,
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        background: alpha('#dc2626', 0.02),
                    }}
                >
                    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                        <FilterList sx={{ color: 'text.secondary' }} />
                        <FormControl sx={{ minWidth: 200 }} size="small">
                            <InputLabel>Statut</InputLabel>
                            <Select
                                value={filterStatus}
                                label="Statut"
                                onChange={(e) => setFilterStatus(e.target.value)}
                                sx={{
                                    bgcolor: 'background.paper',
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: 'divider',
                                    },
                                }}
                            >
                                <MenuItem value="all">Tous les statuts</MenuItem>
                                <MenuItem value="en_attente">En Attente</MenuItem>
                                <MenuItem value="en_cours">En Cours</MenuItem>
                                <MenuItem value="resolu">Résolu</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl sx={{ minWidth: 200 }} size="small">
                            <InputLabel>Urgence</InputLabel>
                            <Select
                                value={filterUrgency}
                                label="Urgence"
                                onChange={(e) => setFilterUrgency(e.target.value)}
                                sx={{
                                    bgcolor: 'background.paper',
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: 'divider',
                                    },
                                }}
                            >
                                <MenuItem value="all">Tous les niveaux</MenuItem>
                                <MenuItem value="critique">Critique</MenuItem>
                                <MenuItem value="haute">Haute</MenuItem>
                                <MenuItem value="moyenne">Moyenne</MenuItem>
                                <MenuItem value="basse">Basse</MenuItem>
                            </Select>
                        </FormControl>
                        <Typography variant="body2" color="text.secondary">
                            {urgences.length} {urgences.length > 1 ? 'urgences' : 'urgence'}
                        </Typography>
                    </Stack>
                </Paper>

                {/* Content */}
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
                        <CircularProgress size={48} thickness={4} />
                    </Box>
                ) : error ? (
                    <Alert
                        severity="error"
                        sx={{
                            borderRadius: 3,
                            boxShadow: '0 2px 8px rgba(239, 68, 68, 0.1)',
                        }}
                    >
                        {error}
                    </Alert>
                ) : urgences.length === 0 ? (
                    <Paper
                        elevation={0}
                        sx={{
                            p: 8,
                            textAlign: 'center',
                            borderRadius: 3,
                            border: '2px dashed',
                            borderColor: 'divider',
                            bgcolor: alpha('#dc2626', 0.02),
                        }}
                    >
                        <Typography variant="h6" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                            Aucune urgence trouvée
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Les urgences signalées apparaîtront ici
                        </Typography>
                    </Paper>
                ) : (
                    <Grid container spacing={3}>
                        {urgences.map((urgence) => {
                            const config = urgencyConfig[urgence.urgence_type];
                            return (
                                <Grid item xs={12} md={6} lg={4} key={urgence.id}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            height: '100%',
                                            borderRadius: 4,
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            overflow: 'hidden',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            cursor: 'pointer',
                                            position: 'relative',
                                            '&:hover': {
                                                boxShadow: `0 12px 32px ${alpha(config.color, 0.2)}`,
                                                transform: 'translateY(-8px)',
                                                borderColor: config.color,
                                            },
                                            '&::before': {
                                                content: '""',
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                height: 6,
                                                background: config.gradient,
                                            },
                                        }}
                                        onClick={() => handleViewDetails(urgence)}
                                    >
                                        <Box sx={{ p: 3, pt: 4 }}>
                                            <Stack direction="row" spacing={2} alignItems="flex-start" mb={3}>
                                                <Box
                                                    sx={{
                                                        width: 64,
                                                        height: 64,
                                                        borderRadius: 3,
                                                        background: config.gradient,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        color: '#fff',
                                                        flexShrink: 0,
                                                        boxShadow: `0 8px 20px ${alpha(config.color, 0.35)}`,
                                                    }}
                                                >
                                                    {config.icon}
                                                </Box>
                                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                                    <Stack direction="row" spacing={1} mb={1.5} flexWrap="wrap" gap={0.5}>
                                                        <Chip
                                                            label={config.label}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: config.color,
                                                                color: '#fff',
                                                                fontWeight: 700,
                                                                fontSize: '0.7rem',
                                                                height: 26,
                                                                boxShadow: `0 2px 8px ${alpha(config.color, 0.3)}`,
                                                            }}
                                                        />
                                                        <Chip
                                                            label={statusConfig[urgence.status].label}
                                                            size="small"
                                                            sx={{
                                                                bgcolor: statusConfig[urgence.status].color,
                                                                color: '#fff',
                                                                fontWeight: 600,
                                                                fontSize: '0.7rem',
                                                                height: 26,
                                                            }}
                                                        />
                                                    </Stack>
                                                </Box>
                                            </Stack>

                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    fontWeight: 700,
                                                    mb: 2.5,
                                                    color: '#1e293b',
                                                    lineHeight: 1.3,
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                    minHeight: 48,
                                                }}
                                            >
                                                {urgence.titre}
                                            </Typography>

                                            <Divider sx={{ mb: 2.5 }} />

                                            <Stack spacing={2}>
                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                    <Box
                                                        sx={{
                                                            width: 36,
                                                            height: 36,
                                                            borderRadius: 2,
                                                            bgcolor: alpha(config.color, 0.1),
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <Person sx={{ fontSize: 18, color: config.color }} />
                                                    </Box>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '0.65rem' }}>
                                                            Employé
                                                        </Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }} noWrap>
                                                            {urgence.user_name}
                                                        </Typography>
                                                    </Box>
                                                </Stack>

                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                    <Box
                                                        sx={{
                                                            width: 36,
                                                            height: 36,
                                                            borderRadius: 2,
                                                            bgcolor: alpha(config.color, 0.1),
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <WaterDrop sx={{ fontSize: 18, color: config.color }} />
                                                    </Box>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '0.65rem' }}>
                                                            Réservoir
                                                        </Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }} noWrap>
                                                            {urgence.reservoir_name}
                                                        </Typography>
                                                    </Box>
                                                </Stack>

                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                    <Box
                                                        sx={{
                                                            width: 36,
                                                            height: 36,
                                                            borderRadius: 2,
                                                            bgcolor: alpha(config.color, 0.1),
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        <AccessTime sx={{ fontSize: 18, color: config.color }} />
                                                    </Box>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '0.65rem' }}>
                                                            Signalée
                                                        </Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 700, color: config.color }}>
                                                            {formatDate(urgence.created_at)}
                                                        </Typography>
                                                    </Box>
                                                </Stack>
                                            </Stack>
                                        </Box>
                                    </Paper>
                                </Grid>
                            );
                        })}
                    </Grid>
                )}

                {/* Detail Dialog */}
                <Dialog
                    open={dialogOpen}
                    onClose={() => setDialogOpen(false)}
                    maxWidth="md"
                    fullWidth
                    PaperProps={{
                        sx: {
                            borderRadius: 3,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        },
                    }}
                >
                    {selectedUrgence && (
                        <>
                            <DialogTitle
                                sx={{
                                    background: urgencyConfig[selectedUrgence.urgence_type].gradient,
                                    color: '#fff',
                                    fontWeight: 800,
                                    fontSize: '1.5rem',
                                    py: 3,
                                }}
                            >
                                {selectedUrgence.titre}
                                <IconButton
                                    onClick={() => setDialogOpen(false)}
                                    sx={{
                                        position: 'absolute',
                                        right: 12,
                                        top: 12,
                                        color: '#fff',
                                        bgcolor: alpha('#fff', 0.2),
                                        '&:hover': {
                                            bgcolor: alpha('#fff', 0.3),
                                        },
                                    }}
                                >
                                    <Close />
                                </IconButton>
                            </DialogTitle>
                            <DialogContent sx={{ pt: 4, pb: 3 }}>
                                <Stack spacing={3}>
                                    <Stack direction="row" spacing={2}>
                                        <Chip
                                            icon={urgencyConfig[selectedUrgence.urgence_type].icon}
                                            label={urgencyConfig[selectedUrgence.urgence_type].label}
                                            sx={{
                                                bgcolor: urgencyConfig[selectedUrgence.urgence_type].color,
                                                color: '#fff',
                                                fontWeight: 700,
                                                height: 36,
                                                fontSize: '0.875rem',
                                            }}
                                        />
                                        <Chip
                                            label={statusConfig[selectedUrgence.status].label}
                                            sx={{
                                                bgcolor: statusConfig[selectedUrgence.status].color,
                                                color: '#fff',
                                                fontWeight: 600,
                                                height: 36,
                                                fontSize: '0.875rem',
                                            }}
                                        />
                                    </Stack>

                                    <Box>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                                            Description
                                        </Typography>
                                        <Typography variant="body1" sx={{ mt: 1, lineHeight: 1.7 }}>
                                            {selectedUrgence.description}
                                        </Typography>
                                    </Box>

                                    <Divider />

                                    <Grid container spacing={3}>
                                        <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                                                Employé
                                            </Typography>
                                            <Typography variant="body1" sx={{ mt: 1, fontWeight: 600 }}>
                                                {selectedUrgence.user_name}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {selectedUrgence.user_email}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                                                Réservoir
                                            </Typography>
                                            <Typography variant="body1" sx={{ mt: 1, fontWeight: 600 }}>
                                                {selectedUrgence.reservoir_name}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={6}>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1 }}>
                                                Date de création
                                            </Typography>
                                            <Typography variant="body1" sx={{ mt: 1, fontWeight: 600 }}>
                                                {formatDate(selectedUrgence.created_at)}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </Stack>
                            </DialogContent>
                            <DialogActions sx={{ p: 3, gap: 1, bgcolor: alpha('#000', 0.02) }}>
                                {selectedUrgence.status === 'en_attente' && (
                                    <Button
                                        variant="contained"
                                        size="large"
                                        onClick={() => handleUpdateStatus(selectedUrgence.id, 'en_cours')}
                                        sx={{
                                            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                            fontWeight: 700,
                                            px: 4,
                                        }}
                                    >
                                        Marquer En Cours
                                    </Button>
                                )}
                                {selectedUrgence.status === 'en_cours' && (
                                    <Button
                                        variant="contained"
                                        size="large"
                                        onClick={() => handleUpdateStatus(selectedUrgence.id, 'resolu')}
                                        sx={{
                                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                            fontWeight: 700,
                                            px: 4,
                                        }}
                                    >
                                        Marquer Résolu
                                    </Button>
                                )}
                                <Button
                                    onClick={() => setDialogOpen(false)}
                                    variant="outlined"
                                    size="large"
                                    sx={{ fontWeight: 600 }}
                                >
                                    Fermer
                                </Button>
                            </DialogActions>
                        </>
                    )}
                </Dialog>
            </Container>
        </DashboardLayout>
    );
};

export default AdminEmergenciesPage;
