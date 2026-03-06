import React, { useState, useEffect } from 'react';
import {
  Grid,
  Box,
  Button,
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Paper,
} from '@mui/material';
import { Refresh, RestartAlt, Dashboard } from '@mui/icons-material';
import { WaterGauge } from './WaterGauge';
import { SimulationControls } from './SimulationControls';
import { StatisticsPanel } from './StatisticsPanel';
import { EventLog } from './EventLog';
import { WaterLevelChart } from './WaterLevelChart';
import { FlowChart } from './FlowChart';
import { StatisticsChart } from './StatisticsChart';
import { reservoirApi } from '../services/api';
import type { Reservoir, Evenement } from '../types';
import { EvenementType } from '../types';

interface Props {
  reservoir: Reservoir;
  onReset: () => void;
  onReservoirUpdate: (reservoir: Reservoir) => void;
}

export const ReservoirDashboard: React.FC<Props> = ({
  reservoir,
  onReset,
  onReservoirUpdate,
}) => {
  const [currentReservoir, setCurrentReservoir] = useState<Reservoir>(reservoir);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info',
  });
  const [alertDialog, setAlertDialog] = useState<{
    open: boolean;
    title: string;
    message: string;
    type: EvenementType | null;
  }>({
    open: false,
    title: '',
    message: '',
    type: null,
  });

  useEffect(() => {
    if (reservoir && reservoir.id) {
      setCurrentReservoir(reservoir);
    }
  }, [reservoir]);

  const handleSimulationUpdate = async (updatedReservoir: Reservoir, evenements: Evenement[]) => {
    try {
      setCurrentReservoir(updatedReservoir);
      onReservoirUpdate(updatedReservoir);
      setRefreshTrigger((prev) => prev + 1);

      if (updatedReservoir.id) {
        try {
          const freshReservoir = await reservoirApi.getById(updatedReservoir.id);
          setCurrentReservoir(freshReservoir);
          onReservoirUpdate(freshReservoir);
        } catch (error) {
          console.error('Erreur lors du rechargement du réservoir:', error);
        }
      }

      setSnackbar({
        open: true,
        message: `✓ Simulation appliquée: ${evenements.length} événement(s) généré(s)`,
        severity: 'success',
      });

      evenements.forEach((event) => {
        if (
          event.type === EvenementType.ALERTE_DEBORDEMENT ||
          event.type === EvenementType.ALERTE_NIVEAU_CRITIQUE
        ) {
          handleAlert(event.message || 'Alerte générée', event.type);
        }
      });
    } catch (error) {
      console.error('Erreur dans handleSimulationUpdate:', error);
      setSnackbar({
        open: true,
        message: 'Erreur lors de la mise à jour',
        severity: 'error',
      });
    }
  };

  const handleAlert = (message: string, type: EvenementType) => {
    setAlertDialog({
      open: true,
      title: type === EvenementType.ALERTE_DEBORDEMENT
        ? '⚠️ Risque de Débordement'
        : '🚨 Niveau Critique Bas',
      message,
      type,
    });
  };

  const handleRefresh = async () => {
    if (currentReservoir.id) {
      try {
        const fresh = await reservoirApi.getById(currentReservoir.id);
        setCurrentReservoir(fresh);
        onReservoirUpdate(fresh);
        setRefreshTrigger((prev) => prev + 1);
        setSnackbar({
          open: true,
          message: '✓ Données actualisées avec succès',
          severity: 'success',
        });
      } catch (error) {
        console.error('Erreur lors du rafraîchissement:', error);
        setSnackbar({
          open: true,
          message: 'Erreur lors de l\'actualisation',
          severity: 'error',
        });
      }
    }
  };

  if (!currentReservoir || !currentReservoir.id) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: 'center',
          borderRadius: 4,
          background: 'rgba(255, 255, 255, 0.98)',
        }}
      >
        <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
          Réservoir invalide. Veuillez créer un nouveau réservoir.
        </Alert>
        <Button variant="contained" onClick={onReset} size="large">
          Créer un nouveau réservoir
        </Button>
      </Paper>
    );
  }

  return (
    <Box>
      {/* Header professionnel */}
      <Paper
        elevation={0}
        sx={{
          mb: 4,
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          borderRadius: 4,
          border: '1px solid rgba(0, 0, 0, 0.05)',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Box
          sx={{
            p: 3,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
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
              <Dashboard sx={{ fontSize: 28, color: 'white' }} />
            </Box>
            <Box>
              <Typography variant="h4" fontWeight={700} color="text.primary">
                {currentReservoir.nom || 'Réservoir'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tableau de bord de surveillance avancé
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={handleRefresh}
              sx={{
                borderRadius: 2,
                px: 3,
                borderColor: '#e5e7eb',
                color: 'text.primary',
                '&:hover': {
                  borderColor: 'primary.main',
                  backgroundColor: 'primary.light',
                  color: 'white',
                },
              }}
            >
              Actualiser
            </Button>
            <Button
              variant="contained"
              startIcon={<RestartAlt />}
              onClick={onReset}
              sx={{
                borderRadius: 2,
                px: 3,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                '&:hover': {
                  boxShadow: '0 8px 20px rgba(102, 126, 234, 0.4)',
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              Nouveau Réservoir
            </Button>
          </Box>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* Jauge d'eau avec courbes */}
        <Grid item xs={12} md={6}>
          <WaterGauge reservoir={currentReservoir} />
        </Grid>

        {/* Contrôles de simulation */}
        <Grid item xs={12} md={6}>
          <SimulationControls
            reservoir={currentReservoir}
            onSimulationUpdate={handleSimulationUpdate}
            onAlert={handleAlert}
          />
        </Grid>

        {/* Graphique d'évolution du niveau - COURBES */}
        <Grid item xs={12} md={8}>
          <WaterLevelChart reservoir={currentReservoir} refreshTrigger={refreshTrigger} />
        </Grid>

        {/* Graphique des flux - COURBES */}
        <Grid item xs={12} md={4}>
          <FlowChart reservoir={currentReservoir} refreshTrigger={refreshTrigger} />
        </Grid>

        {/* Graphiques statistiques avec courbes */}
        <Grid item xs={12}>
          <StatisticsChart reservoir={currentReservoir} />
        </Grid>

        {/* Statistiques */}
        <Grid item xs={12} md={6}>
          <StatisticsPanel reservoir={currentReservoir} />
        </Grid>

        {/* Journal des événements */}
        <Grid item xs={12} md={6}>
          <EventLog reservoir={currentReservoir} refreshTrigger={refreshTrigger} />
        </Grid>
      </Grid>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{
            width: '100%',
            borderRadius: 2,
            '& .MuiAlert-icon': {
              fontSize: 24,
            },
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Professional Critical Alert Dialog with Animations */}
      <Dialog
        open={alertDialog.open}
        onClose={() => setAlertDialog({ ...alertDialog, open: false })}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
            animation: 'slideInDown 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            '@keyframes slideInDown': {
              '0%': {
                opacity: 0,
                transform: 'translateY(-30px) scale(0.95)',
              },
              '100%': {
                opacity: 1,
                transform: 'translateY(0) scale(1)',
              },
            },
          },
        }}
      >
        {/* Animated Header with Gradient */}
        <Box
          sx={{
            background: alertDialog.type === EvenementType.ALERTE_DEBORDEMENT
              ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
              : 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            p: 3,
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.2) 0%, transparent 50%)',
              animation: 'pulse 2s ease-in-out infinite',
            },
            '@keyframes pulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.7 },
            },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, position: 'relative', zIndex: 1 }}>
            {/* Animated Icon */}
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.3)',
                backdropFilter: 'blur(10px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 36,
                animation: 'bounce 1s ease-in-out infinite',
                '@keyframes bounce': {
                  '0%, 100%': { transform: 'translateY(0)' },
                  '50%': { transform: 'translateY(-10px)' },
                },
              }}
            >
              {alertDialog.type === EvenementType.ALERTE_DEBORDEMENT ? '⚠️' : '🚨'}
            </Box>
            <Box>
              <Typography
                variant="h5"
                fontWeight={700}
                color="white"
                sx={{
                  textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  letterSpacing: '-0.5px',
                }}
              >
                {alertDialog.title}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'rgba(255,255,255,0.9)',
                  mt: 0.5,
                }}
              >
                Action immédiate requise
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Content with Animation */}
        <DialogContent sx={{ p: 4 }}>
          <Box
            sx={{
              animation: 'fadeIn 0.5s ease-in 0.2s both',
              '@keyframes fadeIn': {
                '0%': { opacity: 0, transform: 'translateY(10px)' },
                '100%': { opacity: 1, transform: 'translateY(0)' },
              },
            }}
          >
            {/* Alert Message */}
            <Paper
              elevation={0}
              sx={{
                p: 3,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                border: '2px solid rgba(255, 107, 107, 0.2)',
                mb: 3,
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 500,
                  color: '#d32f2f',
                  lineHeight: 1.7,
                }}
              >
                {alertDialog.message}
              </Typography>
            </Paper>

            {/* Recommendations */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={600} color="text.primary" sx={{ mb: 1.5 }}>
                📋 Recommandations:
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {alertDialog.type === EvenementType.ALERTE_DEBORDEMENT ? (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#f5576c' }} />
                      <Typography variant="body2" color="text.secondary">
                        Arrêter immédiatement les flux d'entrée
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#f5576c' }} />
                      <Typography variant="body2" color="text.secondary">
                        Augmenter les flux de sortie si possible
                      </Typography>
                    </Box>
                  </>
                ) : (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#fee140' }} />
                      <Typography variant="body2" color="text.secondary">
                        Planifier un remplissage urgent
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#fee140' }} />
                      <Typography variant="body2" color="text.secondary">
                        Réduire la consommation si possible
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>
            </Box>
          </Box>
        </DialogContent>

        {/* Actions with Gradient Button */}
        <DialogActions sx={{ p: 3, pt: 0, gap: 2 }}>
          <Button
            onClick={() => setAlertDialog({ ...alertDialog, open: false })}
            variant="contained"
            fullWidth
            sx={{
              borderRadius: 3,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 8px 16px rgba(102, 126, 234, 0.3)',
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: '0 12px 24px rgba(102, 126, 234, 0.4)',
                transform: 'translateY(-2px)',
              },
            }}
            autoFocus
          >
            ✓ J'ai compris
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
