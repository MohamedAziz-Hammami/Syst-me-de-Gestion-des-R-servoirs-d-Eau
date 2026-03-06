import React, { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { format } from 'date-fns';
import type { Reservoir, Evenement } from '../types';
import { GradientCard } from './shared/GradientCard';
import { reservoirApi } from '../services/api';

interface Props {
  reservoir: Reservoir;
}

export const StatisticsChart: React.FC<Props> = ({ reservoir }) => {
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, [reservoir.id]);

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
    volume: Math.abs(event.volume_change),
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            bgcolor: 'rgba(255, 255, 255, 0.98)',
            p: 2,
            borderRadius: 2,
            border: '2px solid #8b5cf6',
            boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
          }}
        >
          <Typography variant="body2" fontWeight={700} color="#8b5cf6">
            {payload[0].value.toFixed(1)} L
          </Typography>
          <Typography variant="caption" color="text.secondary">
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
          📈 Statistiques de Consommation
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Analyse des variations de volume au fil du temps
        </Typography>
        {chartData.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="body1" color="text.secondary">
              Aucune donnée disponible
            </Typography>
          </Box>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1} />
                </linearGradient>
              </defs>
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
              <Area
                type="monotone"
                dataKey="volume"
                stroke="#8b5cf6"
                strokeWidth={3}
                fill="url(#colorVolume)"
                name="Volume changé"
                dot={{ fill: '#8b5cf6', r: 5, strokeWidth: 2, stroke: 'white' }}
                activeDot={{ r: 7, strokeWidth: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Box>
    </GradientCard>
  );
};
