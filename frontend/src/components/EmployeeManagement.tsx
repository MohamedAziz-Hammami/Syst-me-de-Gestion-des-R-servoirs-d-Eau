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
    Divider,
    alpha,
    CircularProgress,
    Fade,
    Tooltip,
    Snackbar,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Slide,
    Zoom,
    Grow,
    keyframes,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import {
    Add,
    Delete,
    Edit,
    VpnKey,
    ContentCopy,
    Email,
    CheckCircle,
    Cancel,
    Business,
    PersonAdd,
    Save,
    Close,
} from '@mui/icons-material';
import { employeeApi, Employee, EmployeeCreate } from '../services/employeeApi';

const pulse = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
`;

const Transition = React.forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<any, any>;
    },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

export const EmployeeManagement: React.FC = () => {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteSuccess, setDeleteSuccess] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        password: '',
    });

    useEffect(() => {
        loadEmployees();
    }, []);

    const loadEmployees = async () => {
        try {
            const data = await employeeApi.getAll();
            setEmployees(data);
        } catch (error) {
            console.error('Error loading employees:', error);
        }
    };

    const handleGeneratePassword = async () => {
        try {
            const password = await employeeApi.generatePassword();
            setFormData(prev => ({ ...prev, password }));
        } catch (error) {
            console.error('Error generating password:', error);
        }
    };

    const handleCopyPassword = () => {
        navigator.clipboard.writeText(formData.password);
    };

    const handleOpenDialog = () => {
        setEditingEmployee(null);
        setFormData({ nom: '', email: '', password: '' });
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingEmployee(null);
        setFormData({ nom: '', email: '', password: '' });
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            if (editingEmployee) {
                await employeeApi.update(editingEmployee.id, {
                    nom: formData.nom,
                    email: formData.email,
                    password: formData.password || undefined,
                });
                setSuccessMessage('✅ Employé mis à jour avec succès!');
            } else {
                const newEmployee: EmployeeCreate = {
                    nom: formData.nom,
                    email: formData.email,
                    password: formData.password,
                };
                await employeeApi.create(newEmployee);
                setSuccessMessage('🎉 Nouvel employé créé avec succès!');
            }

            await loadEmployees();
            handleCloseDialog();
            setShowSuccess(true);
        } catch (error) {
            console.error('Error saving employee:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setFormData({
            nom: employee.nom,
            email: employee.email,
            password: '',
        });
        setOpenDialog(true);
    };

    const handleOpenDeleteDialog = (employee: Employee) => {
        setEmployeeToDelete(employee);
        setOpenDeleteDialog(true);
        setDeleteSuccess(false);
    };

    const handleCloseDeleteDialog = () => {
        if (!deleting) {
            setOpenDeleteDialog(false);
            setEmployeeToDelete(null);
            setDeleteSuccess(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!employeeToDelete) return;

        setDeleting(true);
        try {
            await employeeApi.delete(employeeToDelete.id);
            await loadEmployees();
            setDeleteSuccess(true);

            // Show success for 2 seconds then close
            setTimeout(() => {
                setOpenDeleteDialog(false);
                setEmployeeToDelete(null);
                setDeleteSuccess(false);
                setDeleting(false);
                setSuccessMessage('🗑️ Employé supprimé avec succès!');
                setShowSuccess(true);
            }, 2000);
        } catch (error) {
            console.error('Error deleting employee:', error);
            setDeleting(false);
        }
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            {/* Header with Add Button */}
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h5" fontWeight={800} gutterBottom sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        backgroundClip: 'text',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                        Liste des Employés
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        {employees.length} employé{employees.length !== 1 ? 's' : ''} enregistré{employees.length !== 1 ? 's' : ''}
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={handleOpenDialog}
                    sx={{
                        borderRadius: 2,
                        px: 3,
                        py: 1.5,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        fontWeight: 700,
                        fontSize: '1rem',
                        boxShadow: '0 4px 14px rgba(102, 126, 234, 0.4)',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                            boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
                            transform: 'translateY(-2px)',
                        },
                        transition: 'all 0.3s',
                    }}
                >
                    Ajouter un employé
                </Button>
            </Stack>

            {/* Employees List */}
            <Box sx={{ flex: 1, overflow: 'auto' }}>
                <Stack spacing={2}>
                    {employees.map((employee, index) => (
                        <Grow in key={employee.id} timeout={300 + index * 100}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,1) 100%)',
                                    border: '1px solid',
                                    borderColor: alpha('#667eea', 0.2),
                                    borderRadius: 3,
                                    position: 'relative',
                                    overflow: 'hidden',
                                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                    '&::before': {
                                        content: '""',
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        height: 4,
                                        background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                                        transform: 'scaleX(0)',
                                        transformOrigin: 'left',
                                        transition: 'transform 0.4s',
                                    },
                                    '&:hover': {
                                        borderColor: '#667eea',
                                        boxShadow: '0 12px 40px rgba(102, 126, 234, 0.2)',
                                        transform: 'translateY(-4px) scale(1.01)',
                                        '&::before': {
                                            transform: 'scaleX(1)',
                                        },
                                    },
                                }}
                            >
                                <Stack spacing={2}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{ position: 'relative' }}>
                                            <Avatar
                                                sx={{
                                                    width: 52,
                                                    height: 52,
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    fontSize: '1.25rem',
                                                    fontWeight: 800,
                                                    boxShadow: '0 4px 14px rgba(102, 126, 234, 0.3)',
                                                }}
                                            >
                                                {employee.nom.charAt(0).toUpperCase()}
                                            </Avatar>
                                            <Box
                                                sx={{
                                                    position: 'absolute',
                                                    bottom: -2,
                                                    right: -2,
                                                    width: 16,
                                                    height: 16,
                                                    borderRadius: '50%',
                                                    bgcolor: '#10b981',
                                                    border: '2px solid white',
                                                }}
                                            />
                                        </Box>
                                        <Box flex={1}>
                                            <Typography variant="h6" fontWeight={700} sx={{
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                backgroundClip: 'text',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                            }}>
                                                {employee.nom}
                                            </Typography>
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Email sx={{ fontSize: 16, color: '#64748b' }} />
                                                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                                                    {employee.email}
                                                </Typography>
                                            </Stack>
                                        </Box>
                                    </Stack>

                                    <Divider sx={{ borderColor: alpha('#667eea', 0.1) }} />

                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                            📅 Créé le {new Date(employee.created_at).toLocaleDateString('fr-FR', {
                                                day: '2-digit',
                                                month: 'long',
                                                year: 'numeric'
                                            })}
                                        </Typography>
                                        <Stack direction="row" spacing={1}>
                                            <Tooltip title="Modifier">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleEdit(employee)}
                                                    disabled={loading}
                                                    sx={{
                                                        bgcolor: alpha('#667eea', 0.1),
                                                        color: '#667eea',
                                                        '&:hover': {
                                                            bgcolor: alpha('#667eea', 0.2),
                                                            transform: 'scale(1.1) rotate(5deg)',
                                                        },
                                                        transition: 'all 0.2s',
                                                    }}
                                                >
                                                    <Edit fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Supprimer">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleOpenDeleteDialog(employee)}
                                                    disabled={loading}
                                                    sx={{
                                                        bgcolor: alpha('#ef4444', 0.1),
                                                        color: '#ef4444',
                                                        '&:hover': {
                                                            bgcolor: alpha('#ef4444', 0.2),
                                                            transform: 'scale(1.1) rotate(-5deg)',
                                                        },
                                                        transition: 'all 0.2s',
                                                    }}
                                                >
                                                    <Delete fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </Stack>
                                </Stack>
                            </Paper>
                        </Grow>
                    ))}

                    {employees.length === 0 && !loading && (
                        <Zoom in timeout={800}>
                            <Paper sx={{
                                p: 6,
                                textAlign: 'center',
                                bgcolor: alpha('#667eea', 0.03),
                                borderRadius: 3,
                                border: '2px dashed',
                                borderColor: alpha('#667eea', 0.3),
                            }}>
                                <Box
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 16px',
                                        animation: `${float} 3s ease-in-out infinite`,
                                    }}
                                >
                                    <Business sx={{ fontSize: 40, color: 'white' }} />
                                </Box>
                                <Typography variant="h6" fontWeight={700} gutterBottom sx={{
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    backgroundClip: 'text',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}>
                                    Aucun employé pour le moment
                                </Typography>
                                <Typography variant="body2" color="text.secondary" mb={2}>
                                    Commencez par ajouter votre premier employé
                                </Typography>
                                <Button
                                    variant="outlined"
                                    startIcon={<Add />}
                                    onClick={handleOpenDialog}
                                    sx={{
                                        borderColor: '#667eea',
                                        color: '#667eea',
                                        fontWeight: 600,
                                        '&:hover': {
                                            borderColor: '#764ba2',
                                            bgcolor: alpha('#667eea', 0.05),
                                        },
                                    }}
                                >
                                    Ajouter un employé
                                </Button>
                            </Paper>
                        </Zoom>
                    )}
                </Stack>
            </Box>

            {/* Add/Edit Dialog (Modal in the middle) */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                TransitionComponent={Transition}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    },
                }}
            >
                <DialogTitle sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    p: 3,
                }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Box
                                sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    bgcolor: 'rgba(255,255,255,0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                {editingEmployee ? <Edit /> : <PersonAdd />}
                            </Box>
                            <Typography variant="h6" fontWeight={700}>
                                {editingEmployee ? 'Modifier l\'employé' : 'Ajouter un nouvel employé'}
                            </Typography>
                        </Stack>
                        <IconButton onClick={handleCloseDialog} sx={{ color: 'white' }}>
                            <Close />
                        </IconButton>
                    </Stack>
                </DialogTitle>

                <DialogContent sx={{ p: 3, mt: 2 }}>
                    <Stack spacing={2.5}>
                        <TextField
                            label="Nom Complet"
                            fullWidth
                            autoFocus
                            value={formData.nom}
                            onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '&.Mui-focused': {
                                        boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
                                    },
                                },
                            }}
                        />

                        <TextField
                            label="Adresse Email"
                            type="email"
                            fullWidth
                            value={formData.email}
                            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '&.Mui-focused': {
                                        boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
                                    },
                                },
                            }}
                        />

                        <Box>
                            <Stack direction="row" spacing={1.5}>
                                <TextField
                                    label={editingEmployee ? "Nouveau mot de passe (optionnel)" : "Mot de passe"}
                                    fullWidth
                                    type="text"
                                    value={formData.password}
                                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            '&.Mui-focused': {
                                                boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
                                            },
                                        },
                                    }}
                                />
                                <Tooltip title="Copier">
                                    <span>
                                        <IconButton
                                            onClick={handleCopyPassword}
                                            disabled={!formData.password}
                                            sx={{
                                                bgcolor: formData.password ? alpha('#10b981', 0.1) : 'transparent',
                                                '&:hover': {
                                                    bgcolor: formData.password ? alpha('#10b981', 0.2) : 'transparent',
                                                },
                                            }}
                                        >
                                            <ContentCopy />
                                        </IconButton>
                                    </span>
                                </Tooltip>
                            </Stack>
                            <Button
                                startIcon={<VpnKey />}
                                onClick={handleGeneratePassword}
                                fullWidth
                                sx={{
                                    mt: 1.5,
                                    borderRadius: 2,
                                    borderStyle: 'dashed',
                                    borderWidth: 2,
                                    borderColor: '#667eea',
                                    color: '#667eea',
                                    fontWeight: 600,
                                    '&:hover': {
                                        bgcolor: alpha('#667eea', 0.05),
                                        borderColor: '#764ba2',
                                    },
                                }}
                            >
                                Générer un mot de passe sécurisé
                            </Button>
                        </Box>
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button
                        onClick={handleCloseDialog}
                        sx={{
                            color: '#64748b',
                            fontWeight: 600,
                            '&:hover': {
                                bgcolor: alpha('#64748b', 0.08),
                            },
                        }}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSubmit}
                        disabled={!formData.nom || !formData.email || (!editingEmployee && !formData.password) || loading}
                        startIcon={loading ? <CircularProgress size={20} sx={{ color: 'white' }} /> : (editingEmployee ? <Save /> : <Add />)}
                        sx={{
                            borderRadius: 2,
                            px: 3,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            fontWeight: 700,
                            '&:hover': {
                                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                            },
                            '&:disabled': {
                                background: '#cbd5e1',
                                color: 'white',
                            },
                        }}
                    >
                        {loading ? 'Traitement...' : (editingEmployee ? 'Enregistrer' : 'Créer')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={openDeleteDialog}
                onClose={handleCloseDeleteDialog}
                TransitionComponent={Transition}
                maxWidth="xs"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    },
                }}
            >
                {!deleteSuccess && !deleting && (
                    <>
                        <DialogTitle sx={{
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                            color: 'white',
                            p: 3,
                        }}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: '50%',
                                        bgcolor: 'rgba(255,255,255,0.2)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Delete sx={{ fontSize: 28 }} />
                                </Box>
                                <Typography variant="h6" fontWeight={700}>
                                    Confirmer la suppression
                                </Typography>
                            </Stack>
                        </DialogTitle>

                        <DialogContent sx={{ p: 3, mt: 2 }}>
                            <Typography variant="body1" gutterBottom>
                                Êtes-vous sûr de vouloir supprimer cet employé ?
                            </Typography>
                            <Paper sx={{
                                p: 2,
                                mt: 2,
                                bgcolor: alpha('#ef4444', 0.05),
                                border: '1px solid',
                                borderColor: alpha('#ef4444', 0.2),
                                borderRadius: 2,
                            }}>
                                <Stack direction="row" spacing={2} alignItems="center">
                                    <Avatar
                                        sx={{
                                            width: 40,
                                            height: 40,
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            fontSize: '1rem',
                                            fontWeight: 700,
                                        }}
                                    >
                                        {employeeToDelete?.nom.charAt(0).toUpperCase()}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight={700}>
                                            {employeeToDelete?.nom}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {employeeToDelete?.email}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Paper>
                            <Typography variant="body2" color="error" sx={{ mt: 2, fontWeight: 600 }}>
                                ⚠️ Cette action est irréversible
                            </Typography>
                        </DialogContent>

                        <DialogActions sx={{ p: 3, pt: 0 }}>
                            <Button
                                onClick={handleCloseDeleteDialog}
                                sx={{
                                    color: '#64748b',
                                    fontWeight: 600,
                                    '&:hover': {
                                        bgcolor: alpha('#64748b', 0.08),
                                    },
                                }}
                            >
                                Annuler
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleConfirmDelete}
                                sx={{
                                    borderRadius: 2,
                                    px: 3,
                                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                    fontWeight: 700,
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
                                    },
                                }}
                            >
                                Oui, supprimer
                            </Button>
                        </DialogActions>
                    </>
                )}

                {/* Loading State */}
                {deleting && !deleteSuccess && (
                    <Box sx={{ p: 6, textAlign: 'center' }}>
                        <CircularProgress
                            size={80}
                            thickness={4}
                            sx={{
                                color: '#667eea',
                                animation: `${pulse} 1.5s ease-in-out infinite`,
                            }}
                        />
                        <Typography variant="h6" fontWeight={700} sx={{
                            mt: 3,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>
                            Suppression en cours...
                        </Typography>
                    </Box>
                )}

                {/* Success State */}
                {deleteSuccess && (
                    <Box sx={{ p: 6, textAlign: 'center' }}>
                        <Zoom in timeout={500}>
                            <Box
                                sx={{
                                    width: 80,
                                    height: 80,
                                    borderRadius: '50%',
                                    bgcolor: '#10b981',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    margin: '0 auto',
                                    animation: `${pulse} 1s ease-in-out`,
                                }}
                            >
                                <CheckCircle sx={{ fontSize: 48, color: 'white' }} />
                            </Box>
                        </Zoom>
                        <Typography variant="h6" fontWeight={700} color="#10b981" sx={{ mt: 3 }}>
                            Employé supprimé avec succès!
                        </Typography>
                    </Box>
                )}
            </Dialog>

            {/* Success Snackbar */}
            <Snackbar
                open={showSuccess}
                autoHideDuration={4000}
                onClose={() => setShowSuccess(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    onClose={() => setShowSuccess(false)}
                    severity="success"
                    icon={<CheckCircle />}
                    sx={{
                        bgcolor: '#10b981',
                        color: 'white',
                        fontWeight: 700,
                        boxShadow: '0 8px 32px rgba(16, 185, 129, 0.4)',
                        '& .MuiAlert-icon': {
                            color: 'white',
                        },
                        animation: `${pulse} 1s ease-in-out`,
                    }}
                >
                    {successMessage}
                </Alert>
            </Snackbar>

            {/* Loading Overlay */}
            {loading && (
                <Fade in>
                    <Box
                        sx={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            bgcolor: 'rgba(255,255,255,0.95)',
                            backdropFilter: 'blur(8px)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000,
                            borderRadius: 2,
                        }}
                    >
                        <Stack alignItems="center" spacing={2}>
                            <CircularProgress size={60} thickness={4} sx={{ color: '#667eea' }} />
                            <Typography variant="h6" fontWeight={700} sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                                Traitement en cours...
                            </Typography>
                        </Stack>
                    </Box>
                </Fade>
            )}
        </Box>
    );
};
