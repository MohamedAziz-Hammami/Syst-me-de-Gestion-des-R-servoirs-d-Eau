import React, { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import type { Reservoir, Evenement } from '../types';
import { STATUS_COLORS } from '../constants/colors';
import { GradientCard } from './shared/GradientCard';
import { reservoirApi } from '../services/api';

interface Props {
  reservoir: Reservoir;
  refreshTrigger?: number;
}

export const FlowChart: React.FC<Props> = ({ reservoir, refreshTrigger }) => {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, [reservoir.id, refreshTrigger]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const events = await reservoirApi.getEvents(reservoir.id!);
      setEvenements(events || []);
    } catch (error) {
      console.error('Error loading events:', error);
      setEvenements([]);
    } finally {
      setLoading(false);
    }
  };

  const chartData = (evenements || []).map((event) => ({
    time: format(new Date(event.date), 'HH:mm'),
    entree: event.volume_change > 0 ? event.volume_change : 0,
    sortie: event.volume_change < 0 ? Math.abs(event.volume_change) : 0,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            bgcolor: 'rgba(255, 255, 255, 0.98)',
            p: 2,
            borderRadius: 2,
            border: '2px solid #667eea',
            boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
          }}
        >
          {payload.map((entry: any, index: number) => (
            entry.value > 0 && (
              <Box key={index} sx={{ mb: index < payload.length - 1 ? 1 : 0 }}>
                <Typography variant="body2" fontWeight={700} sx={{ color: entry.color }}>
                  {entry.name}: {entry.value.toFixed(1)} L
                </Typography>
              </Box>
            )
          ))}
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {payload[0].payload.time}
          </Typography>
        </Box>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <GradientCard>
        <Box sx={{ p: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <CircularProgress />
        </Box>
      </GradientCard>
    );
  }

  return (
    <GradientCard>
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom sx={{ color: '#1e293b' }}>
          💧 Flux d'Eau (Entrées/Sorties)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Visualisation des flux entrants et sortants
        </Typography>
        {chartData.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" color="text.secondary">
              Aucune donnée disponible
            </Typography>
          </Box>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }}
                stroke="#cbd5e1"
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: '#64748b', fontWeight: 600 }}
                stroke="#cbd5e1"
                tickLine={false}
                label={{
                  value: 'Volume (L)',
                  angle: -90,
                  position: 'insideLeft',
                  style: { fill: '#64748b', fontWeight: 700 },
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: 20 }}
                iconType="circle"
              />
              <Bar
                dataKey="entree"
                fill={STATUS_COLORS.success.main}
                name="Entrée"
                radius={[8, 8, 0, 0]}
                maxBarSize={60}
              />
              <Bar
                dataKey="sortie"
                fill={STATUS_COLORS.error.main}
                name="Sortie"
                radius={[8, 8, 0, 0]}
                maxBarSize={60}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Box>
    </GradientCard>
  );
};
