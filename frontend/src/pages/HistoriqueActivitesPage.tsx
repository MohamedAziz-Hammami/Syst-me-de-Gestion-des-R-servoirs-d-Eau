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
    Avatar,
    Divider,
    Container,
    alpha,
} from '@mui/material';
import {
    Login,
    Logout,
    Visibility,
    Edit,
    Add,
    Delete,
    WaterDrop,
    AccessTime,
    FilterList,
} from '@mui/icons-material';
import axios from 'axios';
import { DashboardLayout } from '../components/layout/DashboardLayout';

interface UserEvent {
    id: string;
    user_id: string;
    user_name?: string;
    user_email?: string;
    event_type: string;
    reservoir_id?: string;
    timestamp: string;
    details: any;
}

const API_BASE_URL = 'http://localhost:8000';

const getEventIcon = (eventType: string) => {
    switch (eventType) {
        case 'login': return <Login sx={{ fontSize: 20 }} />;
        case 'logout': return <Logout sx={{ fontSize: 20 }} />;
        case 'view': return <Visibility sx={{ fontSize: 20 }} />;
        case 'edit': return <Edit sx={{ fontSize: 20 }} />;
        case 'create': return <Add sx={{ fontSize: 20 }} />;
        case 'delete': return <Delete sx={{ fontSize: 20 }} />;
        case 'view_reservoir': return <WaterDrop sx={{ fontSize: 20 }} />;
        case 'add_water': return <Add sx={{ fontSize: 20 }} />;
        case 'remove_water': return <Delete sx={{ fontSize: 20 }} />;
        default: return <Visibility sx={{ fontSize: 20 }} />;
    }
};

const getEventColor = (eventType: string) => {
    switch (eventType) {
        case 'login': return { main: '#667eea', light: '#f0f4ff' };
        case 'logout': return { main: '#64748b', light: '#f8fafc' };
        case 'view': return { main: '#8b5cf6', light: '#faf5ff' };
        case 'view_reservoir': return { main: '#06b6d4', light: '#ecfeff' };
        case 'create': return { main: '#10b981', light: '#f0fdf4' };
        case 'edit': return { main: '#f59e0b', light: '#fffbeb' };
        case 'delete': return { main: '#ef4444', light: '#fef2f2' };
        case 'add_water': return { main: '#10b981', light: '#f0fdf4' };
        case 'remove_water': return { main: '#ef4444', light: '#fef2f2' };
        default: return { main: '#64748b', light: '#f8fafc' };
    }
};

const getEventLabel = (eventType: string) => {
    const labels: Record<string, string> = {
        login: 'Connexion',
        logout: 'Déconnexion',
        view: 'Consultation',
        view_reservoir: 'Vue Réservoir',
        create: 'Création',
        edit: 'Modification',
        delete: 'Suppression',
        add_water: 'Ajout d\'Eau',
        remove_water: 'Retrait d\'Eau',
    };
    return labels[eventType] || eventType;
};

const HistoriqueActivitesPage: React.FC = () => {
    const [events, setEvents] = useState<UserEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<string>('all');

    useEffect(() => {
        fetchEvents();
    }, [filterType]);

    const fetchEvents = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('access_token') || localStorage.getItem('token');
            const params = filterType !== 'all' ? { event_type: filterType } : {};

            const response = await axios.get(`${API_BASE_URL}/api/user-events/admin/employees`, {
                headers: { Authorization: `Bearer ${token}` },
                params,
            });

            setEvents(response.data);
            setError(null);
        } catch (err: any) {
            console.error('Error fetching events:', err);
            setError(err.response?.data?.detail || 'Erreur lors du chargement des activités');
        } finally {
            setLoading(false);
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

    const formatDetails = (details: any) => {
        if (!details || Object.keys(details).length === 0) return null;

        const items = [];
        if (details.volume) items.push(`${details.volume}L`);
        if (details.debit) items.push(`${details.debit}L/min`);
        if (details.duree) items.push(`${details.duree}min`);

        return items.join(' • ');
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
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 16px rgba(102, 126, 234, 0.3)',
                            }}
                        >
                            <FilterList sx={{ fontSize: 28, color: '#fff' }} />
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
                                Historique des Activités
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                                Suivez toutes les activités de vos employés en temps réel
                            </Typography>
                        </Box>
                    </Stack>
                </Box>

                {/* Filter Section */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        mb: 4,
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        background: alpha('#667eea', 0.02),
                    }}
                >
                    <Stack direction="row" spacing={2} alignItems="center">
                        <FilterList sx={{ color: 'text.secondary' }} />
                        <FormControl sx={{ minWidth: 280 }} size="small">
                            <InputLabel>Type d'activité</InputLabel>
                            <Select
                                value={filterType}
                                label="Type d'activité"
                                onChange={(e) => setFilterType(e.target.value)}
                                sx={{
                                    bgcolor: 'background.paper',
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: 'divider',
                                    },
                                }}
                            >
                                <MenuItem value="all">Toutes les activités</MenuItem>
                                <MenuItem value="login">Connexions</MenuItem>
                                <MenuItem value="logout">Déconnexions</MenuItem>
                                <MenuItem value="view_reservoir">Vues Réservoirs</MenuItem>
                                <MenuItem value="add_water">Ajouts d'Eau</MenuItem>
                                <MenuItem value="remove_water">Retraits d'Eau</MenuItem>
                                <MenuItem value="create">Créations</MenuItem>
                                <MenuItem value="edit">Modifications</MenuItem>
                            </Select>
                        </FormControl>
                        <Typography variant="body2" color="text.secondary">
                            {events.length} {events.length > 1 ? 'activités' : 'activité'}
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
                ) : events.length === 0 ? (
                    <Paper
                        elevation={0}
                        sx={{
                            p: 8,
                            textAlign: 'center',
                            borderRadius: 3,
                            border: '2px dashed',
                            borderColor: 'divider',
                            bgcolor: alpha('#667eea', 0.02),
                        }}
                    >
                        <Typography variant="h6" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                            Aucune activité trouvée
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Les activités de vos employés apparaîtront ici
                        </Typography>
                    </Paper>
                ) : (
                    <Grid container spacing={2.5}>
                        {events.map((event) => {
                            const colors = getEventColor(event.event_type);
                            return (
                                <Grid item xs={12} key={event.id}>
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 3,
                                            borderRadius: 3,
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            bgcolor: 'background.paper',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            '&:hover': {
                                                boxShadow: `0 8px 24px ${alpha(colors.main, 0.15)}`,
                                                transform: 'translateY(-4px)',
                                                borderColor: alpha(colors.main, 0.3),
                                            },
                                            '&::before': {
                                                content: '""',
                                                position: 'absolute',
                                                left: 0,
                                                top: 0,
                                                bottom: 0,
                                                width: 4,
                                                bgcolor: colors.main,
                                            },
                                        }}
                                    >
                                        <Stack direction="row" spacing={3} alignItems="flex-start">
                                            {/* Icon */}
                                            <Box
                                                sx={{
                                                    width: 64,
                                                    height: 64,
                                                    borderRadius: 3,
                                                    bgcolor: colors.light,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    color: colors.main,
                                                    flexShrink: 0,
                                                    boxShadow: `0 4px 12px ${alpha(colors.main, 0.15)}`,
                                                }}
                                            >
                                                {getEventIcon(event.event_type)}
                                            </Box>

                                            {/* Content */}
                                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                                <Stack direction="row" spacing={2} alignItems="center" mb={1.5} flexWrap="wrap">
                                                    <Chip
                                                        label={getEventLabel(event.event_type)}
                                                        size="small"
                                                        sx={{
                                                            bgcolor: colors.main,
                                                            color: '#fff',
                                                            fontWeight: 700,
                                                            fontSize: '0.75rem',
                                                            height: 28,
                                                            boxShadow: `0 2px 8px ${alpha(colors.main, 0.3)}`,
                                                        }}
                                                    />
                                                    <Divider orientation="vertical" flexItem />
                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                        <Avatar
                                                            sx={{
                                                                width: 28,
                                                                height: 28,
                                                                fontSize: '0.875rem',
                                                                bgcolor: colors.main,
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {event.user_name?.charAt(0) || 'U'}
                                                        </Avatar>
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b' }}>
                                                            {event.user_name || event.user_email || 'Utilisateur inconnu'}
                                                        </Typography>
                                                    </Stack>
                                                </Stack>

                                                {formatDetails(event.details) && (
                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{
                                                            mb: 1.5,
                                                            fontWeight: 500,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1,
                                                        }}
                                                    >
                                                        <WaterDrop sx={{ fontSize: 16, color: colors.main }} />
                                                        {formatDetails(event.details)}
                                                    </Typography>
                                                )}

                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <AccessTime sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        sx={{ fontWeight: 600 }}
                                                    >
                                                        {formatDate(event.timestamp)}
                                                    </Typography>
                                                </Stack>
                                            </Box>
                                        </Stack>
                                    </Paper>
                                </Grid>
                            );
                        })}
                    </Grid>
                )}
            </Container>
        </DashboardLayout>
    );
};

export default HistoriqueActivitesPage;
