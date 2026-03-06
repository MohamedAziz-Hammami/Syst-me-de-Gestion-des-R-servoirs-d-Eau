import React, { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  InputAdornment,
} from '@mui/material';
import { PlayArrow, FastForward, Calculate } from '@mui/icons-material';
import { simulationApi } from '../services/api';
import type { Reservoir, FluxCreate, Evenement } from '../types';
import { EvenementType, FluxType } from '../types';

interface Props {
  reservoir: Reservoir;
  onSimulationUpdate: (reservoir: Reservoir, evenements: Evenement[]) => void;
  onAlert: (message: string, type: EvenementType) => void;
}

export const SimulationControls: React.FC<Props> = ({
  reservoir,
  onSimulationUpdate,
  onAlert,
}) => {
  const [loading, setLoading] = useState(false);
  const [fluxType, setFluxType] = useState<FluxType>(FluxType.ENTREE);
  const [debit, setDebit] = useState(100);
  const [duree, setDuree] = useState(10);

  const handleApplyFlux = async () => {
    if (!reservoir.id) return;

    setLoading(true);
    try {
      const flux: FluxCreate = {
        type: fluxType,
        debit,
        duree,
      };

      const result = await simulationApi.applyFlux(reservoir.id, flux);
      onSimulationUpdate(result.reservoir, result.evenements);

      result.evenements.forEach((event) => {
        if (
          event.type === EvenementType.ALERTE_DEBORDEMENT ||
          event.type === EvenementType.ALERTE_NIVEAU_CRITIQUE
        ) {
          onAlert(event.message || '', event.type);
        }
      });
    } catch (error: any) {
      console.error('Erreur lors de l\'application du flux:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSimulation = async () => {
    if (!reservoir.id) return;

    setLoading(true);
    try {
      const fluxList: FluxCreate[] = [
        { type: FluxType.ENTREE, debit: 150, duree: 5 },
        { type: FluxType.SORTIE, debit: 80, duree: 8 },
        { type: FluxType.ENTREE, debit: 120, duree: 10 },
        { type: FluxType.SORTIE, debit: 100, duree: 12 },
      ];

      const result = await simulationApi.applyMultipleFlux(reservoir.id, fluxList);
      onSimulationUpdate(result.reservoir, result.evenements);

      result.evenements.forEach((event) => {
        if (
          event.type === EvenementType.ALERTE_DEBORDEMENT ||
          event.type === EvenementType.ALERTE_NIVEAU_CRITIQUE
        ) {
          onAlert(event.message || '', event.type);
        }
      });
    } catch (error: any) {
      console.error('Erreur lors de la simulation rapide:', error);
    } finally {
      setLoading(false);
    }
  };

  const volumeChange = debit * duree;
  const nouveauNiveau = fluxType === FluxType.ENTREE
    ? Math.min(reservoir.niveau_actuel + volumeChange, reservoir.capacite_max)
    : Math.max(reservoir.niveau_actuel - volumeChange, 0);

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        background: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(20px)',
        borderRadius: 4,
        border: '1px solid rgba(0, 0, 0, 0.05)',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
          p: 3,
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              background: 'rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Calculate sx={{ fontSize: 28 }} />
          </Box>
          <Typography variant="h5" fontWeight={700}>
            Contrôles de Simulation
          </Typography>
        </Box>
      </Box>

      <CardContent sx={{ p: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Type de flux</InputLabel>
              <Select
                value={fluxType}
                label="Type de flux"
                onChange={(e) => setFluxType(e.target.value as FluxType)}
                sx={{
                  borderRadius: 2,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#e5e7eb',
                  },
                }}
              >
                <MenuItem value={FluxType.ENTREE}>Entrée d'eau</MenuItem>
                <MenuItem value={FluxType.SORTIE}>Sortie d'eau</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Débit"
              type="number"
              value={debit}
              onChange={(e) => setDebit(parseFloat(e.target.value) || 0)}
              InputProps={{
                endAdornment: <InputAdornment position="end">L/min</InputAdornment>,
              }}
              inputProps={{ min: 0.01, step: 0.01 }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Durée"
              type="number"
              value={duree}
              onChange={(e) => setDuree(parseInt(e.target.value) || 0)}
              InputProps={{
                endAdornment: <InputAdornment position="end">min</InputAdornment>,
              }}
              inputProps={{ min: 1 }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />
          </Grid>
        </Grid>

        {/* Prévisualisation */}
        <Card
          elevation={0}
          sx={{
            mt: 3,
            background: fluxType === FluxType.ENTREE
              ? 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)'
              : 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
            borderRadius: 3,
            border: `1px solid ${fluxType === FluxType.ENTREE ? '#3b82f6' : '#ef4444'}40`,
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="caption" fontWeight={600} color="text.secondary" display="block" gutterBottom>
              Prévisualisation
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Volume: {volumeChange.toFixed(2)} L
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Niveau après: {nouveauNiveau.toFixed(2)} L
                </Typography>
              </Box>
              <Typography
                variant="h6"
                fontWeight={700}
                color={fluxType === FluxType.ENTREE ? '#3b82f6' : '#ef4444'}
              >
                {fluxType === FluxType.ENTREE ? '+' : '-'}{volumeChange.toFixed(0)} L
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Box sx={{ mt: 3, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <PlayArrow />}
            onClick={handleApplyFlux}
            disabled={loading || !reservoir.id}
            size="large"
            fullWidth
            sx={{
              borderRadius: 2,
              py: 1.5,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
              '&:hover': {
                boxShadow: '0 8px 20px rgba(102, 126, 234, 0.4)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Appliquer le flux
          </Button>

          <Button
            variant="outlined"
            startIcon={<FastForward />}
            onClick={handleQuickSimulation}
            disabled={loading || !reservoir.id}
            size="large"
            fullWidth
            sx={{
              borderRadius: 2,
              py: 1.5,
              borderColor: '#8b5cf6',
              color: '#8b5cf6',
              '&:hover': {
                borderColor: '#7c3aed',
                backgroundColor: '#8b5cf620',
              },
            }}
          >
            Simulation rapide
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};
