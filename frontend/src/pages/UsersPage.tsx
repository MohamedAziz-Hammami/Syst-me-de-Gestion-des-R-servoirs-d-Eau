import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Stack,
    IconButton,
    Avatar,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    alpha,
    CircularProgress,
    Backdrop,
    Zoom,
    Fade,
} from '@mui/material';
import {
    Person,
    Add,
    Delete,
    Edit,
    VpnKey,
    CheckCircle,
    ContentCopy,
    People,
    Email,
    Cancel,
    Refresh,
} from '@mui/icons-material';
import { simpleUserApi, SimpleUser, SimpleUserCreate } from '../services/userApi';

export const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<SimpleUser[]>([]);
    const [loading, setLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [editingUser, setEditingUser] = useState<SimpleUser | null>(null);

    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        password: '',
    });

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const data = await simpleUserApi.getAll();
            setUsers(data);
        } catch (error) {
            console.error('Error loading users:', error);
        }
    };

    const handleGeneratePassword = async () => {
        try {
            const password = await simpleUserApi.generatePassword();
            setFormData(prev => ({ ...prev, password }));
        } catch (error) {
            console.error('Error generating password:', error);
        }
    };

    const handleCopyPassword = () => {
        navigator.clipboard.writeText(formData.password);
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            if (editingUser) {
                await simpleUserApi.update(editingUser.id, {
                    nom: formData.nom,
                    email: formData.email,
                    password: formData.password || undefined,
                });
                showSuccessAnimation('Utilisateur mis à jour avec succès');
                setEditingUser(null);
            } else {
                const newUser: SimpleUserCreate = {
                    nom: formData.nom,
                    email: formData.email,
                    password: formData.password,
                };
                await simpleUserApi.create(newUser);
                showSuccessAnimation('Utilisateur créé avec succès');
            }

            await loadUsers();
            setFormData({ nom: '', email: '', password: '' });
        } catch (error) {
            console.error('Error saving user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user: SimpleUser) => {
        setEditingUser(user);
        setFormData({
            nom: user.nom,
            email: user.email,
            password: '',
        });
    };

    const handleCancel = () => {
        setEditingUser(null);
        setFormData({ nom: '', email: '', password: '' });
    };

    const handleDelete = async (userId: string) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;

        setLoading(true);
        try {
            await simpleUserApi.delete(userId);
            await loadUsers();
            showSuccessAnimation('Utilisateur supprimé');
        } catch (error) {
            console.error('Error deleting user:', error);
        } finally {
            setLoading(false);
        }
    };

    const showSuccessAnimation = (message: string) => {
        setSuccessMessage(message);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    return (
        <Box sx={{ p: 4, bgcolor: '#f8f9fa', minHeight: '100vh' }}>
            {/* Premium Header */}
            <Paper
                elevation={0}
                sx={{
                    p: 4,
                    mb: 4,
                    background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                    color: 'white',
                    borderRadius: 3,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                }}
            >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={3} alignItems="center">
                        <Box
                            sx={{
                                width: 64,
                                height: 64,
                                borderRadius: 2,
                                bgcolor: 'rgba(255,255,255,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <People sx={{ fontSize: 36 }} />
                        </Box>
                        <Box>
                            <Typography variant="h4" fontWeight={700} gutterBottom>
                                Gestion des Utilisateurs
                            </Typography>
                            <Typography variant="body1" sx={{ opacity: 0.9 }}>
                                {users.length} utilisateur{users.length !== 1 ? 's' : ''} • Vos utilisateurs uniquement
                            </Typography>
                        </Box>
                    </Stack>
                    <IconButton
                        onClick={loadUsers}
                        sx={{
                            bgcolor: 'rgba(255,255,255,0.1)',
                            color: 'white',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
                        }}
                    >
                        <Refresh />
                    </IconButton>
                </Stack>
            </Paper>

            {/* Add/Edit Form */}
            <Paper
                elevation={0}
                sx={{
                    p: 4,
                    mb: 4,
                    borderRadius: 3,
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                }}
            >
                <Typography variant="h6" fontWeight={700} mb={3} sx={{ color: '#1e293b' }}>
                    {editingUser ? 'Modifier l\'utilisateur' : 'Ajouter un nouvel utilisateur'}
                </Typography>

                <Stack direction="row" spacing={3} alignItems="flex-start">
                    <TextField
                        label="Nom Complet"
                        fullWidth
                        value={formData.nom}
                        onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
                        sx={{ flex: 1 }}
                    />

                    <TextField
                        label="Adresse Email"
                        type="email"
                        fullWidth
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        sx={{ flex: 1 }}
                    />

                    <Box sx={{ flex: 1 }}>
                        <Stack direction="row" spacing={1}>
                            <TextField
                                label={editingUser ? "Nouveau mot de passe" : "Mot de passe"}
                                fullWidth
                                type="text"
                                value={formData.password}
                                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                            />
                            <IconButton
                                onClick={handleCopyPassword}
                                disabled={!formData.password}
                                sx={{
                                    bgcolor: formData.password ? alpha('#10b981', 0.1) : 'transparent',
                                    '&:hover': { bgcolor: alpha('#10b981', 0.2) },
                                }}
                            >
                                <ContentCopy />
                            </IconButton>
                        </Stack>
                        <Button
                            startIcon={<VpnKey />}
                            onClick={handleGeneratePassword}
                            fullWidth
                            size="small"
                            sx={{
                                mt: 1,
                                borderStyle: 'dashed',
                                borderWidth: 2,
                                borderColor: '#64748b',
                                color: '#64748b',
                                fontWeight: 600,
                            }}
                        >
                            Générer
                        </Button>
                    </Box>

                    <Stack direction="row" spacing={1} sx={{ pt: 1 }}>
                        {editingUser && (
                            <Button
                                onClick={handleCancel}
                                startIcon={<Cancel />}
                                sx={{
                                    color: '#64748b',
                                    '&:hover': { bgcolor: alpha('#64748b', 0.1) },
                                }}
                            >
                                Annuler
                            </Button>
                        )}
                        <Button
                            variant="contained"
                            onClick={handleSubmit}
                            disabled={!formData.nom || !formData.email || (!editingUser && !formData.password)}
                            startIcon={editingUser ? <Edit /> : <Add />}
                            sx={{
                                bgcolor: '#1e293b',
                                px: 3,
                                fontWeight: 600,
                                '&:hover': { bgcolor: '#334155' },
                            }}
                        >
                            {editingUser ? 'Modifier' : 'Créer'}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>

            {/* Users Table */}
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 3,
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                }}
            >
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#f8f9fa' }}>
                                <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Utilisateur</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Email</TableCell>
                                <TableCell sx={{ fontWeight: 700, color: '#1e293b' }}>Date de création</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700, color: '#1e293b' }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.map((user, index) => (
                                <Fade in key={user.id} style={{ transitionDelay: `${index * 50}ms` }}>
                                    <TableRow
                                        sx={{
                                            '&:hover': {
                                                bgcolor: '#f8f9fa',
                                            },
                                            transition: 'background-color 0.2s',
                                        }}
                                    >
                                        <TableCell>
                                            <Stack direction="row" spacing={2} alignItems="center">
                                                <Avatar
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
                                                        bgcolor: '#1e293b',
                                                        fontWeight: 700,
                                                        fontSize: '1rem',
                                                    }}
                                                >
                                                    {user.nom.charAt(0).toUpperCase()}
                                                </Avatar>
                                                <Typography variant="body1" fontWeight={600}>
                                                    {user.nom}
                                                </Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Email sx={{ fontSize: 18, color: '#64748b' }} />
                                                <Typography variant="body2" color="text.secondary">
                                                    {user.email}
                                                </Typography>
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="text.secondary">
                                                {new Date(user.created_at).toLocaleDateString('fr-FR', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric'
                                                })}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleEdit(user)}
                                                    sx={{
                                                        color: '#1e293b',
                                                        '&:hover': { bgcolor: alpha('#1e293b', 0.1) },
                                                    }}
                                                >
                                                    <Edit fontSize="small" />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleDelete(user.id)}
                                                    sx={{
                                                        color: '#dc2626',
                                                        '&:hover': { bgcolor: alpha('#dc2626', 0.1) },
                                                    }}
                                                >
                                                    <Delete fontSize="small" />
                                                </IconButton>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                </Fade>
                            ))}
                            {users.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                                        <People sx={{ fontSize: 64, color: '#cbd5e1', mb: 2 }} />
                                        <Typography variant="h6" fontWeight={600} color="text.secondary" gutterBottom>
                                            Aucun utilisateur
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            Ajoutez votre premier utilisateur pour commencer
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Success Animation */}
            <Backdrop
                open={loading || showSuccess}
                sx={{
                    zIndex: 9999,
                    bgcolor: 'rgba(0,0,0,0.5)',
                    backdropFilter: 'blur(4px)',
                }}
            >
                {loading && !showSuccess && (
                    <Box sx={{ textAlign: 'center' }}>
                        <CircularProgress size={60} sx={{ color: 'white' }} />
                        <Typography variant="h6" color="white" mt={2} fontWeight={600}>
                            Traitement...
                        </Typography>
                    </Box>
                )}

                <Zoom in={showSuccess}>
                    <Box
                        sx={{
                            textAlign: 'center',
                            bgcolor: 'white',
                            borderRadius: 3,
                            p: 5,
                            minWidth: 300,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                        }}
                    >
                        <Box
                            sx={{
                                width: 80,
                                height: 80,
                                borderRadius: '50%',
                                bgcolor: '#10b981',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                mx: 'auto',
                                mb: 2,
                                animation: 'scaleIn 0.4s ease-out',
                                '@keyframes scaleIn': {
                                    '0%': { transform: 'scale(0)' },
                                    '50%': { transform: 'scale(1.1)' },
                                    '100%': { transform: 'scale(1)' },
                                },
                            }}
                        >
                            <CheckCircle sx={{ fontSize: 48, color: 'white' }} />
                        </Box>
                        <Typography variant="h5" fontWeight={700} color="#10b981" gutterBottom>
                            Succès!
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            {successMessage}
                        </Typography>
                    </Box>
                </Zoom>
            </Backdrop>
        </Box>
    );
};
