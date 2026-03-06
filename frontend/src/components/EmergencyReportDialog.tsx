import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    Typography,
    Alert,
    CircularProgress,
    Stack,
    Fade,
    Slide,
    Paper,
    IconButton,
    alpha,
    Zoom,
} from '@mui/material';
import {
    Warning as WarningIcon,
    Error as ErrorIcon,
    ReportProblem as ReportIcon,
    Info as InfoIcon,
    CheckCircle,
    Close,
} from '@mui/icons-material';
import { urgenceApi, UrgenceTechniqueCreate } from '../services/api';

interface EmergencyReportDialogProps {
    open: boolean;
    onClose: () => void;
    reservoirId: string;
    reservoirName: string;
    onSuccess?: () => void;
}

const urgencyLevels = [
    {
        value: 'critique',
        label: 'Critique',
        color: '#f44336',
        icon: <ErrorIcon />,
        description: 'Défaillance système - Action immédiate',
    },
    {
        value: 'haute',
        label: 'Haute',
        color: '#ff9800',
        icon: <WarningIcon />,
        description: 'Problème significatif - Haute priorité',
    },
    {
        value: 'moyenne',
        label: 'Moyenne',
        color: '#ffc107',
        icon: <ReportIcon />,
        description: 'Nécessite attention - Priorité moyenne',
    },
    {
        value: 'basse',
        label: 'Basse',
        color: '#4caf50',
        icon: <InfoIcon />,
        description: 'Problème mineur - Basse priorité',
    },
];

const EmergencyReportDialog: React.FC<EmergencyReportDialogProps> = ({
    open,
    onClose,
    reservoirId,
    reservoirName,
    onSuccess,
}) => {
    const [urgenceType, setUrgenceType] = useState<'critique' | 'haute' | 'moyenne' | 'basse'>('moyenne');
    const [titre, setTitre] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async () => {
        if (!titre.trim() || titre.length < 5) {
            setError('Le titre doit contenir au moins 5 caractères');
            return;
        }

        if (!description.trim() || description.length < 10) {
            setError('La description doit contenir au moins 10 caractères');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const urgenceData: UrgenceTechniqueCreate = {
                reservoir_id: reservoirId,
                urgence_type: urgenceType,
                titre: titre.trim(),
                description: description.trim(),
            };

            await urgenceApi.createUrgence(urgenceData);

            setSuccess(true);

            setTimeout(() => {
                setTitre('');
                setDescription('');
                setUrgenceType('moyenne');
                setSuccess(false);
                onSuccess?.();
                onClose();
            }, 2500);
        } catch (err: any) {
            console.error('Error creating urgence:', err);
            setError(err.response?.data?.detail || 'Erreur lors de la création de l\'urgence');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading && !success) {
            setTitre('');
            setDescription('');
            setUrgenceType('moyenne');
            setError(null);
            setSuccess(false);
            onClose();
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            TransitionComponent={Slide}
            TransitionProps={{ direction: 'up' } as any}
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: 'visible',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                }
            }}
        >
            {/* Success Animation Overlay */}
            {success && (
                <Zoom in={success} timeout={500}>
                    <Box sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'rgba(0,0,0,0.5)',
                        backdropFilter: 'blur(8px)',
                        zIndex: 10,
                        borderRadius: 3,
                    }}>
                        <Box sx={{
                            bgcolor: '#fff',
                            borderRadius: 4,
                            p: 5,
                            textAlign: 'center',
                            maxWidth: 400,
                            boxShadow: '0 24px 48px rgba(0,0,0,0.2)',
                        }}>
                            <Box sx={{
                                width: 100,
                                height: 100,
                                margin: '0 auto 24px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, #4caf50 0%, #45a049 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 8px 24px rgba(76,175,80,0.3)',
                                animation: 'successBounce 0.6s ease-out',
                                '@keyframes successBounce': {
                                    '0%': { transform: 'scale(0)' },
                                    '50%': { transform: 'scale(1.1)' },
                                    '100%': { transform: 'scale(1)' },
                                }
                            }}>
                                <CheckCircle sx={{
                                    fontSize: '3.5rem',
                                    color: '#fff',
                                }} />
                            </Box>
                            <Typography variant="h5" sx={{
                                fontWeight: 800,
                                color: '#2c3e50',
                                mb: 1.5,
                            }}>
                                Urgence Signalée!
                            </Typography>
                            <Typography variant="body1" sx={{
                                color: '#546e7a',
                                fontWeight: 500,
                                lineHeight: 1.6,
                            }}>
                                L'équipe technique sera notifiée immédiatement
                            </Typography>
                        </Box>
                    </Box>
                </Zoom>
            )}

            {/* Close Button */}
            <IconButton
                onClick={handleClose}
                disabled={loading || success}
                sx={{
                    position: 'absolute',
                    right: -16,
                    top: -16,
                    bgcolor: '#fff',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    zIndex: 1,
                    '&:hover': {
                        bgcolor: '#f5f5f5',
                        transform: 'rotate(90deg)',
                    },
                    transition: 'all 0.3s ease',
                }}
            >
                <Close />
            </IconButton>

            {/* Header */}
            <Box sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                p: 4,
                textAlign: 'center',
                position: 'relative',
                display: success ? 'none' : 'block',
            }}>
                <Box sx={{
                    width: 80,
                    height: 80,
                    margin: '0 auto 16px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '3rem',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                }}>
                    🚨
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', mb: 1 }}>
                    Urgence Technique
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                    Signalement rapide et efficace
                </Typography>
            </Box>

            <DialogContent sx={{ p: 4, display: success ? 'none' : 'block' }}>
                {/* Reservoir Info */}
                <Paper sx={{
                    mb: 3,
                    p: 2.5,
                    background: alpha('#667eea', 0.05),
                    border: `2px solid ${alpha('#667eea', 0.2)}`,
                    borderRadius: 2,
                }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, display: 'block', mb: 0.5 }}>
                        Réservoir
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700, color: '#667eea' }}>
                        💧 {reservoirName}
                    </Typography>
                </Paper>

                {/* Error */}
                {error && (
                    <Fade in={true}>
                        <Alert
                            severity="error"
                            sx={{ mb: 3, borderRadius: 2 }}
                            onClose={() => setError(null)}
                        >
                            {error}
                        </Alert>
                    </Fade>
                )}

                {/* Urgency Selector */}
                <FormControl fullWidth sx={{ mb: 3 }}>
                    <InputLabel>Niveau d'urgence</InputLabel>
                    <Select
                        value={urgenceType}
                        label="Niveau d'urgence"
                        onChange={(e) => setUrgenceType(e.target.value as any)}
                        disabled={loading || success}
                        sx={{ borderRadius: 2 }}
                    >
                        {urgencyLevels.map((level) => (
                            <MenuItem key={level.value} value={level.value}>
                                <Stack direction="row" spacing={1.5} alignItems="center">
                                    <Box sx={{
                                        color: level.color,
                                        display: 'flex',
                                        width: 28,
                                        height: 28,
                                        borderRadius: '50%',
                                        background: alpha(level.color, 0.1),
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '0.9rem',
                                    }}>
                                        {level.icon}
                                    </Box>
                                    <Box>
                                        <Typography variant="body2" sx={{ fontWeight: 700, color: level.color }}>
                                            {level.label}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {level.description}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                {/* Title */}
                <TextField
                    fullWidth
                    label="Titre"
                    value={titre}
                    onChange={(e) => setTitre(e.target.value)}
                    disabled={loading || success}
                    placeholder="Ex: Fuite détectée"
                    helperText={`${titre.length}/200 (min. 5)`}
                    inputProps={{ maxLength: 200 }}
                    sx={{ mb: 3 }}
                    InputProps={{ sx: { borderRadius: 2 } }}
                />

                {/* Description */}
                <TextField
                    fullWidth
                    multiline
                    rows={5}
                    label="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={loading || success}
                    placeholder="Décrivez le problème: localisation, gravité, impact..."
                    helperText={`${description.length}/2000 (min. 10)`}
                    inputProps={{ maxLength: 2000 }}
                    InputProps={{ sx: { borderRadius: 2 } }}
                />

                {/* Actions */}
                <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
                    <Button
                        fullWidth
                        onClick={handleClose}
                        disabled={loading || success}
                        sx={{
                            borderRadius: 2,
                            py: 1.5,
                            fontWeight: 600,
                        }}
                    >
                        Annuler
                    </Button>
                    <Button
                        fullWidth
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={loading || success || !titre.trim() || !description.trim()}
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: 2,
                            py: 1.5,
                            fontWeight: 700,
                            boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)',
                                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.6)',
                            },
                            '&:disabled': {
                                background: '#ccc',
                            },
                        }}
                        startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <WarningIcon />}
                    >
                        {loading ? 'Envoi...' : 'Signaler'}
                    </Button>
                </Stack>
            </DialogContent>
        </Dialog>
    );
};

export default EmergencyReportDialog;
