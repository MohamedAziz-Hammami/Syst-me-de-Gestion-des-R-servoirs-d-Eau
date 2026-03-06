import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Paper,
  Stack,
  CircularProgress,
  Alert,
  Tooltip,
  TextField,
  InputAdornment,
  LinearProgress,
  Fab,
  Menu,
  MenuItem,
  Divider,
  Badge,
  ButtonGroup,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Search,
  Refresh,
  TrendingUp,
  Opacity,
  Assessment,
  Warning,
  CheckCircle,
  WaterDropOutlined,
  ShowChart,
  Download,
  FilterList,
  ViewModule,
  ViewList,
  MoreVert,
  FileDownload,
  TableChart,
  PictureAsPdf,
  Print,
  Share,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';
import { FormDialog, type FormField } from '../components/shared/FormDialog';
import { ConfirmDialog } from '../components/shared/ConfirmDialog';
import { StatCard } from '../components/shared/StatCard';
import { GRADIENTS, STATUS_COLORS } from '../constants/colors';
import { formatVolume, formatPercentage, getStatusColor, getStatusLabel } from '../utils/formatters';
import { exportToCSV, exportToExcel, exportSummaryToCSV } from '../utils/exportUtils';
import { DashboardLayout } from '../components/layout/DashboardLayout';

export const MainDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReservoir, setSelectedReservoir] = useState<Reservoir | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'normal' | 'warning' | 'critical'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(null);
  const [formData, setFormData] = useState({
    nom: '',
    capacite_max: 10000,
    niveau_actuel: 5000,
    seuil_min: 1000,
    seuil_max: 9000,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadReservoirs();
  }, []);

  const loadReservoirs = async () => {
    try {
      setLoading(true);
      const data = await reservoirApi.getAll();
      setReservoirs(data);
    } catch (error: any) {
      console.error('Erreur lors du chargement des réservoirs:', error);
      setError('Erreur lors du chargement des réservoirs');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReservoir = async () => {
    try {
      setError(null);
      setIsSubmitting(true);
      if (!formData.nom || formData.nom.trim() === '') {
        setError('Le nom du réservoir est requis');
        return;
      }

      // Get current user ID
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      const admin_id = user?.id;

      const reservoir = await reservoirApi.create({
        ...formData,
        admin_id, // Add admin_id to the request
      });
      setReservoirs([...reservoirs, reservoir]);
      setCreateDialogOpen(false);
      resetForm();
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Erreur lors de la création');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditReservoir = async () => {
    if (!selectedReservoir?.id) return;
    try {
      setError(null);
      setIsSubmitting(true);
      const updated = await reservoirApi.update(selectedReservoir.id, {
        ...selectedReservoir,
        ...formData,
      });
      setReservoirs(reservoirs.map(r => r.id === updated.id ? updated : r));
      setEditDialogOpen(false);
      setSelectedReservoir(null);
      resetForm();
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Erreur lors de la mise à jour');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReservoir = async () => {
    if (!selectedReservoir?.id) return;
    try {
      setError(null);
      setIsSubmitting(true);
      await reservoirApi.delete(selectedReservoir.id);
      setReservoirs(reservoirs.filter(r => r.id !== selectedReservoir.id));
      setDeleteDialogOpen(false);
      setSelectedReservoir(null);
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Erreur lors de la suppression');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      nom: '',
      capacite_max: 10000,
      niveau_actuel: 5000,
      seuil_min: 1000,
      seuil_max: 9000,
    });
  };

  const openEditDialog = (reservoir: Reservoir) => {
    setSelectedReservoir(reservoir);
    setFormData({
      nom: reservoir.nom || '',
      capacite_max: reservoir.capacite_max,
      niveau_actuel: reservoir.niveau_actuel,
      seuil_min: reservoir.seuil_min,
      seuil_max: reservoir.seuil_max,
    });
    setEditDialogOpen(true);
  };

  const getReservoirStatus = (reservoir: Reservoir) => {
    const pourcentage = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
    const seuilMinPct = (reservoir.seuil_min / reservoir.capacite_max) * 100;
    const seuilMaxPct = (reservoir.seuil_max / reservoir.capacite_max) * 100;
    return {
      color: getStatusColor(pourcentage, seuilMinPct, seuilMaxPct),
      label: getStatusLabel(pourcentage, seuilMinPct, seuilMaxPct),
      percentage: pourcentage,
    };
  };

  const filteredReservoirs = reservoirs.filter(r => {
    const matchesSearch = r.nom?.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterStatus === 'all') return matchesSearch;
    const status = getReservoirStatus(r);
    if (filterStatus === 'critical') return matchesSearch && status.color === 'error';
    if (filterStatus === 'warning') return matchesSearch && status.color === 'warning';
    if (filterStatus === 'normal') return matchesSearch && status.color === 'success';
    return matchesSearch;
  });

  const getFormFields = (): FormField[] => [
    { name: 'nom', label: 'Nom du réservoir', type: 'text', value: formData.nom, required: true },
    { name: 'capacite_max', label: 'Capacité maximale (L)', type: 'number', value: formData.capacite_max, required: true },
    { name: 'niveau_actuel', label: 'Niveau actuel (L)', type: 'number', value: formData.niveau_actuel, required: true },
    { name: 'seuil_min', label: 'Seuil minimum (L)', type: 'number', value: formData.seuil_min, required: true },
    { name: 'seuil_max', label: 'Seuil maximum (L)', type: 'number', value: formData.seuil_max, required: true },
  ];

  const handleFormChange = (name: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const totalCapacity = reservoirs.reduce((sum, r) => sum + r.capacite_max, 0);
  const totalCurrent = reservoirs.reduce((sum, r) => sum + r.niveau_actuel, 0);
  const avgUtilization = totalCapacity > 0 ? (totalCurrent / totalCapacity) * 100 : 0;
  const criticalCount = reservoirs.filter(r => getReservoirStatus(r).color === 'error').length;
  const warningCount = reservoirs.filter(r => getReservoirStatus(r).color === 'warning').length;

  const handleExportCSV = () => {
    exportToCSV(filteredReservoirs, 'reservoirs_data');
    setExportMenuAnchor(null);
  };

  const handleExportExcel = () => {
    exportToExcel(filteredReservoirs, 'reservoirs_data');
    setExportMenuAnchor(null);
  };

  const handleExportSummary = () => {
    exportSummaryToCSV(reservoirs, 'summary_statistics');
    setExportMenuAnchor(null);
  };

  if (loading && reservoirs.length === 0) {
    return (
      <DashboardLayout>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
          <CircularProgress size={60} />
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <Box sx={{ p: 4 }}>
        {/* Page Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            🌊 Gestion des Réservoirs
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gérez et surveillez tous vos réservoirs d'eau en temps réel
          </Typography>
        </Box>

        {/* Premium Stats */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              icon={<WaterDropOutlined sx={{ fontSize: 36 }} />}
              title="Réservoirs"
              value={reservoirs.length}
              gradient={GRADIENTS.primary}
              subtitle={`${criticalCount} critiques, ${warningCount} alertes`}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              icon={<Opacity sx={{ fontSize: 36 }} />}
              title="Capacité totale"
              value={formatVolume(totalCapacity)}
              gradient={GRADIENTS.success}
              subtitle="Volume maximum disponible"
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              icon={<TrendingUp sx={{ fontSize: 36 }} />}
              title="Volume actuel"
              value={formatVolume(totalCurrent)}
              gradient={GRADIENTS.info}
              subtitle={`${formatPercentage(avgUtilization)} de la capacité`}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <StatCard
              icon={<ShowChart sx={{ fontSize: 36 }} />}
              title="Utilisation moyenne"
              value={formatPercentage(avgUtilization)}
              gradient={avgUtilization > 80 ? GRADIENTS.warning : GRADIENTS.ocean}
              subtitle="Taux d'occupation global"
            />
          </Grid>
        </Grid>

        {/* Advanced Toolbar */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 3, border: '2px solid rgba(0,0,0,0.05)' }}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ xs: 'stretch', md: 'center' }}>
            {/* Search */}
            <TextField
              size="small"
              placeholder="Rechercher un réservoir..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: { xs: '100%', md: 300 } }}
            />

            {/* Filters */}
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                label="Tous"
                onClick={() => setFilterStatus('all')}
                color={filterStatus === 'all' ? 'primary' : 'default'}
                variant={filterStatus === 'all' ? 'filled' : 'outlined'}
                icon={<FilterList />}
              />
              <Chip
                label="Normal"
                icon={<CheckCircle />}
                onClick={() => setFilterStatus('normal')}
                color={filterStatus === 'normal' ? 'success' : 'default'}
                variant={filterStatus === 'normal' ? 'filled' : 'outlined'}
              />
              <Chip
                label="Alertes"
                icon={<Warning />}
                onClick={() => setFilterStatus('warning')}
                color={filterStatus === 'warning' ? 'warning' : 'default'}
                variant={filterStatus === 'warning' ? 'filled' : 'outlined'}
              />
              <Chip
                label="Critiques"
                icon={<Warning />}
                onClick={() => setFilterStatus('critical')}
                color={filterStatus === 'critical' ? 'error' : 'default'}
                variant={filterStatus === 'critical' ? 'filled' : 'outlined'}
              />
            </Stack>

            {/* Actions */}
            <Stack direction="row" spacing={1}>
              <ButtonGroup variant="outlined" size="small">
                <Tooltip title="Vue grille">
                  <IconButton
                    onClick={() => setViewMode('grid')}
                    color={viewMode === 'grid' ? 'primary' : 'default'}
                  >
                    <ViewModule />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Vue liste">
                  <IconButton
                    onClick={() => setViewMode('list')}
                    color={viewMode === 'list' ? 'primary' : 'default'}
                  >
                    <ViewList />
                  </IconButton>
                </Tooltip>
              </ButtonGroup>

              <Tooltip title="Exporter les données">
                <IconButton onClick={(e) => setExportMenuAnchor(e.currentTarget)}>
                  <Badge badgeContent={filteredReservoirs.length} color="primary">
                    <Download />
                  </Badge>
                </IconButton>
              </Tooltip>

              <Tooltip title="Actualiser">
                <IconButton onClick={loadReservoirs}>
                  <Refresh />
                </IconButton>
              </Tooltip>

              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setCreateDialogOpen(true)}
                sx={{
                  background: GRADIENTS.primary,
                  '&:hover': { background: GRADIENTS.primaryReverse },
                }}
              >
                Nouveau
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {/* Export Menu */}
        <Menu
          anchorEl={exportMenuAnchor}
          open={Boolean(exportMenuAnchor)}
          onClose={() => setExportMenuAnchor(null)}
        >
          <MenuItem onClick={handleExportCSV}>
            <TableChart sx={{ mr: 2 }} />
            Exporter en CSV
          </MenuItem>
          <MenuItem onClick={handleExportExcel}>
            <FileDownload sx={{ mr: 2 }} />
            Exporter en Excel
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleExportSummary}>
            <Assessment sx={{ mr: 2 }} />
            Exporter Résumé
          </MenuItem>
          <MenuItem onClick={() => { alert('Fonctionnalité PDF en développement'); setExportMenuAnchor(null); }}>
            <PictureAsPdf sx={{ mr: 2 }} />
            Exporter en PDF
          </MenuItem>
          <MenuItem onClick={() => { window.print(); setExportMenuAnchor(null); }}>
            <Print sx={{ mr: 2 }} />
            Imprimer
          </MenuItem>
        </Menu>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Results Info */}
        {searchTerm || filterStatus !== 'all' ? (
          <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, bgcolor: 'info.50' }}>
            <Typography variant="body2" fontWeight={600}>
              {filteredReservoirs.length} résultat(s) trouvé(s)
              {searchTerm && ` pour "${searchTerm}"`}
              {filterStatus !== 'all' && ` (filtre: ${filterStatus})`}
            </Typography>
          </Paper>
        ) : null}

        {/* Reservoirs Grid/List */}
        {filteredReservoirs.length === 0 ? (
          <Paper elevation={0} sx={{ textAlign: 'center', p: 8, borderRadius: 3 }}>
            <WaterDropOutlined sx={{ fontSize: 80, color: 'text.secondary', mb: 2, opacity: 0.3 }} />
            <Typography variant="h5" fontWeight={700} gutterBottom>
              {searchTerm || filterStatus !== 'all' ? 'Aucun résultat' : 'Aucun réservoir'}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {searchTerm || filterStatus !== 'all'
                ? 'Essayez de modifier vos filtres'
                : 'Créez votre premier réservoir pour commencer'}
            </Typography>
            {!searchTerm && filterStatus === 'all' && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setCreateDialogOpen(true)}
                sx={{ background: GRADIENTS.primary }}
              >
                Créer un réservoir
              </Button>
            )}
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {filteredReservoirs.map((reservoir, index) => {
              const status = getReservoirStatus(reservoir);
              return (
                <Grid item xs={12} sm={6} lg={viewMode === 'grid' ? 4 : 12} key={reservoir.id}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      borderRadius: 3,
                      border: '2px solid',
                      borderColor: status.color === 'error' ? STATUS_COLORS.error.main + '40' :
                        status.color === 'warning' ? STATUS_COLORS.warning.main + '40' :
                          'rgba(0,0,0,0.05)',
                      transition: 'all 0.3s',
                      cursor: 'pointer',
                      '&:hover': {
                        transform: 'translateY(-8px)',
                        boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                      },
                    }}
                  >
                    {status.color !== 'success' && (
                      <Chip
                        label={status.label}
                        color={status.color}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 16,
                          right: 16,
                          fontWeight: 700,
                        }}
                      />
                    )}
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6" fontWeight={700} gutterBottom>
                            {reservoir.nom}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: {reservoir.id?.substring(0, 8)}
                          </Typography>
                        </Box>
                        <Stack direction="row" spacing={0.5}>
                          <Tooltip title="Voir graphiques">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/dashboard/reservoir/${reservoir.id}`);
                              }}
                              sx={{ color: 'primary.main' }}
                            >
                              <ShowChart fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Modifier">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditDialog(reservoir);
                              }}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedReservoir(reservoir);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Delete fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </Box>

                      <Grid container spacing={2} sx={{ mb: 2 }}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">
                            Capacité
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {formatVolume(reservoir.capacite_max, 0)}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">
                            Niveau
                          </Typography>
                          <Typography variant="body1" fontWeight={700}>
                            {formatVolume(reservoir.niveau_actuel, 0)}
                          </Typography>
                        </Grid>
                      </Grid>

                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="caption" fontWeight={600}>
                            Remplissage
                          </Typography>
                          <Typography variant="caption" fontWeight={700} color={`${status.color}.main`}>
                            {formatPercentage(status.percentage)}
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={status.percentage}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            bgcolor: 'rgba(0,0,0,0.05)',
                            '& .MuiLinearProgress-bar': {
                              borderRadius: 4,
                              background: status.color === 'error' ? GRADIENTS.error :
                                status.color === 'warning' ? GRADIENTS.warning :
                                  GRADIENTS.success,
                            },
                          }}
                        />
                      </Box>

                      <Button
                        fullWidth
                        variant="outlined"
                        endIcon={<Assessment />}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/dashboard/reservoir/${reservoir.id}`);
                        }}
                        sx={{ mt: 2, borderWidth: 2, '&:hover': { borderWidth: 2 } }}
                      >
                        Voir détails
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        )}
      </Box>

      {/* FAB */}
      <Fab
        color="primary"
        sx={{
          position: 'fixed',
          bottom: 32,
          right: 32,
          background: GRADIENTS.primary,
          '&:hover': { background: GRADIENTS.primaryReverse },
        }}
        onClick={() => setCreateDialogOpen(true)}
      >
        <Add />
      </Fab>

      {/* Dialogs */}
      <FormDialog
        open={createDialogOpen}
        onClose={() => {
          setCreateDialogOpen(false);
          resetForm();
          setError(null);
        }}
        onSubmit={handleCreateReservoir}
        title="Créer un nouveau réservoir"
        fields={getFormFields()}
        onChange={handleFormChange}
        submitLabel="Créer"
        loading={isSubmitting}
        error={error}
      />

      <FormDialog
        open={editDialogOpen}
        onClose={() => {
          setEditDialogOpen(false);
          setSelectedReservoir(null);
          resetForm();
          setError(null);
        }}
        onSubmit={handleEditReservoir}
        title="Modifier le réservoir"
        fields={getFormFields()}
        onChange={handleFormChange}
        submitLabel="Enregistrer"
        loading={isSubmitting}
        error={error}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setSelectedReservoir(null);
        }}
        onConfirm={handleDeleteReservoir}
        title="Supprimer le réservoir ?"
        message={`Êtes-vous sûr de vouloir supprimer "${selectedReservoir?.nom}" ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        confirmColor="error"
        loading={isSubmitting}
      />
    </DashboardLayout>
  );
};
