import React, { useEffect, useState } from 'react';
import {
  Typography,
  Box,
  Grid,
  Card,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Warning,
  Timeline,
  WaterDrop,
  History,
  Analytics,
  Assessment,
} from '@mui/icons-material';
import { simulationApi } from '../services/api';
import type { Reservoir, Statistiques } from '../types';
import { GradientCard } from './shared/GradientCard';
import { GRADIENTS, STATUS_COLORS } from '../constants/colors';

interface Props {
  reservoir: Reservoir;
}

export const StatisticsPanel: React.FC<Props> = ({ reservoir }) => {
  const [stats, setStats] = useState<Statistiques | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      if (!reservoir.id) return;
      setLoading(true);
      try {
        const statistics = await simulationApi.getStatistiques(reservoir.id);
        setStats(statistics);
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [reservoir.id]);

  if (loading) {
    return (
      <GradientCard sx={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CircularProgress />
      </GradientCard>
    );
  }

  if (!stats) {
    return (
      <GradientCard sx={{ p: 4 }}>
        <Typography variant="body1" color="text.secondary" textAlign="center">
          Aucune statistique disponible
        </Typography>
      </GradientCard>
    );
  }

  const StatItem = ({
    icon,
    title,
    value,
    unit,
    color,
  }: {
    icon: React.ReactNode;
    title: string;
    value: number;
    unit: string;
    color: { main: string; bg: string; bgLight: string };
  }) => (
    <Card
      elevation={0}
      sx={{
        background: color.bgLight,
        border: `2px solid ${color.main}20`,
        borderRadius: 3,
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 12px 24px ${color.main}30`,
          borderColor: color.main,
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              background: color.main,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              boxShadow: `0 4px 8px ${color.main}40`,
            }}
          >
            {icon}
          </Box>
          <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ flex: 1 }}>
            {title}
          </Typography>
        </Box>
        <Typography variant="h4" fontWeight={800} sx={{ color: color.main }}>
          {typeof value === 'number' ? value.toFixed(1) : value}
          {unit && (
            <Typography component="span" variant="h6" sx={{ ml: 0.5, opacity: 0.8 }}>
              {unit}
            </Typography>
          )}
        </Typography>
      </Box>
    </Card>
  );

  return (
    <GradientCard>
      <Box
        sx={{
          background: GRADIENTS.purple,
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
            <Assessment sx={{ fontSize: 28 }} />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={700}>
              Statistiques de Simulation
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Analyse détaillée des flux
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={{ p: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <StatItem
              icon={<TrendingUp sx={{ fontSize: 28 }} />}
              title="Volume total entré"
              value={stats.volume_total_entre}
              unit="L"
              color={STATUS_COLORS.success}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <StatItem
              icon={<TrendingDown sx={{ fontSize: 28 }} />}
              title="Volume total sorti"
              value={stats.volume_total_sorti}
              unit="L"
              color={STATUS_COLORS.error}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <StatItem
              icon={<WaterDrop sx={{ fontSize: 28 }} />}
              title="Consommation nette"
              value={stats.consommation_nette}
              unit="L"
              color={stats.consommation_nette >= 0 ? STATUS_COLORS.info : STATUS_COLORS.warning}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <StatItem
              icon={<Timeline sx={{ fontSize: 28 }} />}
              title="Niveau moyen"
              value={stats.niveau_moyen}
              unit="L"
              color={{ main: '#8b5cf6', bg: '#f3e8ff', bgLight: '#faf5ff' }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <StatItem
              icon={<Warning sx={{ fontSize: 28 }} />}
              title="Nombre d'alertes"
              value={stats.nombre_alertes}
              unit=""
              color={STATUS_COLORS.warning}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <StatItem
              icon={<History sx={{ fontSize: 28 }} />}
              title="Durée totale"
              value={stats.duree_totale}
              unit="min"
              color={{ main: '#64748b', bg: '#f1f5f9', bgLight: '#f8fafc' }}
            />
          </Grid>
          <Grid item xs={12}>
            <Card
              elevation={0}
              sx={{
                background: STATUS_COLORS.info.bgLight,
                borderRadius: 3,
                border: `2px solid ${STATUS_COLORS.info.main}20`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  borderColor: STATUS_COLORS.info.main,
                  boxShadow: `0 8px 16px ${STATUS_COLORS.info.main}30`,
                },
              }}
            >
              <Box sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="h6" fontWeight={700} color="text.primary">
                      Nombre total d'événements
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tous les événements enregistrés
                    </Typography>
                  </Box>
                  <Typography variant="h3" fontWeight={800} sx={{ color: STATUS_COLORS.info.main }}>
                    {stats.nombre_evenements}
                  </Typography>
                </Box>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </GradientCard>
  );
};
