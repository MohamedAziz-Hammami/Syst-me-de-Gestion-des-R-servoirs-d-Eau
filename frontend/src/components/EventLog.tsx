import React, { useEffect, useState } from 'react';
import {
  Typography,
  Box,
  List,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Chip,
  Stack,
} from '@mui/material';
import {
  Warning,
  TrendingUp,
  TrendingDown,
  PlayArrow,
  Stop,
  History,
  WaterDrop,
  ErrorOutline,
} from '@mui/icons-material';
import { evenementApi } from '../services/api';
import { format } from 'date-fns';
import type { Reservoir, Evenement } from '../types';
import { EvenementType } from '../types';
import { GRADIENTS, STATUS_COLORS } from '../constants/colors';
import { GradientCard } from './shared/GradientCard';

interface Props {
  reservoir: Reservoir;
  refreshTrigger?: number;
}

export const EventLog: React.FC<Props> = ({ reservoir, refreshTrigger }) => {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadEvenements = async () => {
      if (!reservoir.id) return;
      setLoading(true);
      try {
        const events = await evenementApi.getByReservoir(reservoir.id, 50);
        setEvenements(events);
      } catch (error) {
        console.error('Erreur lors du chargement des événements:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEvenements();
  }, [reservoir.id, refreshTrigger]);

  const getEventIcon = (type: EvenementType) => {
    switch (type) {
      case EvenementType.ALERTE_DEBORDEMENT:
      case EvenementType.ALERTE_NIVEAU_CRITIQUE:
        return <Warning sx={{ fontSize: 24 }} />;
      case EvenementType.REMPLISSAGE:
        return <TrendingUp sx={{ fontSize: 24 }} />;
      case EvenementType.VIDANGE:
        return <TrendingDown sx={{ fontSize: 24 }} />;
      case EvenementType.SIMULATION_DEBUT:
        return <PlayArrow sx={{ fontSize: 24 }} />;
      case EvenementType.SIMULATION_FIN:
        return <Stop sx={{ fontSize: 24 }} />;
      default:
        return null;
    }
  };

  const getEventColor = (type: EvenementType) => {
    switch (type) {
      case EvenementType.ALERTE_DEBORDEMENT:
      case EvenementType.ALERTE_NIVEAU_CRITIQUE:
        return STATUS_COLORS.error;
      case EvenementType.REMPLISSAGE:
        return STATUS_COLORS.success;
      case EvenementType.VIDANGE:
        return STATUS_COLORS.warning;
      case EvenementType.SIMULATION_DEBUT:
      case EvenementType.SIMULATION_FIN:
        return STATUS_COLORS.info;
      default:
        return { main: '#6b7280', bg: '#f3f4f6', bgLight: '#f9fafb' };
    }
  };

  const getChipColor = (type: EvenementType): 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' => {
    switch (type) {
      case EvenementType.ALERTE_DEBORDEMENT:
      case EvenementType.ALERTE_NIVEAU_CRITIQUE:
        return 'error';
      case EvenementType.REMPLISSAGE:
        return 'success';
      case EvenementType.VIDANGE:
        return 'warning';
      case EvenementType.SIMULATION_DEBUT:
      case EvenementType.SIMULATION_FIN:
        return 'info';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <GradientCard sx={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </GradientCard>
    );
  }

  return (
    <GradientCard
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          background: GRADIENTS.warning,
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
              backdropFilter: 'blur(10px)',
            }}
          >
            <History sx={{ fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Historique des Événements
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {evenements.length} événement(s) enregistré(s)
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
        {evenements.length === 0 ? (
          <Alert
            severity="info"
            icon={<WaterDrop />}
            sx={{
              borderRadius: 3,
              border: `2px solid ${STATUS_COLORS.info.main}`,
              '& .MuiAlert-icon': {
                fontSize: 32,
              },
            }}
          >
            <Typography variant="body1" fontWeight={600}>
              Aucun événement enregistré
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Les événements de simulation apparaîtront ici
            </Typography>
          </Alert>
        ) : (
          <List sx={{ p: 0 }}>
            {evenements.map((event, index) => {
              const colors = getEventColor(event.type);
              const isLast = index === evenements.length - 1;
              return (
                <Box key={event.id} sx={{ position: 'relative', pb: isLast ? 0 : 3 }}>
                  {/* Timeline connector */}
                  {!isLast && (
                    <Box
                      sx={{
                        position: 'absolute',
                        left: 19,
                        top: 48,
                        bottom: -12,
                        width: 2,
                        background: `linear-gradient(to bottom, ${colors.main}, transparent)`,
                        opacity: 0.3,
                      }}
                    />
                  )}
                  <Card
                    elevation={0}
                    sx={{
                      background: colors.bgLight,
                      border: `2px solid ${colors.main}`,
                      borderRadius: 3,
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      '&:hover': {
                        transform: 'translateX(8px)',
                        boxShadow: `0 8px 16px ${colors.main}30`,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack direction="row" spacing={2}>
                        {/* Icon */}
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: 2,
                            background: colors.main,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            flexShrink: 0,
                            boxShadow: `0 4px 8px ${colors.main}40`,
                          }}
                        >
                          {getEventIcon(event.type)}
                        </Box>

                        {/* Content */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1, flexWrap: 'wrap' }}>
                            <Chip
                              label={event.type}
                              size="small"
                              color={getChipColor(event.type)}
                              sx={{
                                height: 24,
                                fontSize: '0.7rem',
                                fontWeight: 700,
                              }}
                            />
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              {format(new Date(event.date), 'PPp')}
                            </Typography>
                          </Stack>

                          <Typography
                            variant="body2"
                            color="text.primary"
                            sx={{ mb: 1.5, fontWeight: 500 }}
                          >
                            {event.message || 'Aucun message'}
                          </Typography>

                          <Stack direction="row" spacing={2} flexWrap="wrap">
                            <Typography variant="caption" color="text.secondary">
                              <strong>Avant:</strong> {event.niveau_avant.toFixed(1)} L
                            </Typography>
                            <Typography variant="caption" sx={{ color: colors.main, fontWeight: 700 }}>
                              →
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              <strong>Après:</strong> {event.niveau_apres.toFixed(1)} L
                            </Typography>
                            {event.volume_change !== 0 && (
                              <Chip
                                label={`${event.volume_change > 0 ? '+' : ''}${event.volume_change.toFixed(1)} L`}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.7rem',
                                  fontWeight: 700,
                                  bgcolor: event.volume_change > 0 ? STATUS_COLORS.success.bg : STATUS_COLORS.error.bg,
                                  color: event.volume_change > 0 ? STATUS_COLORS.success.main : STATUS_COLORS.error.main,
                                }}
                              />
                            )}
                          </Stack>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Box>
              );
            })}
          </List>
        )}
      </Box>
    </GradientCard>
  );
};
