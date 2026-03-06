import React, { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import type { Reservoir, Evenement } from '../types';
import { GradientCard } from './shared/GradientCard';
import { reservoirApi } from '../services/api';

interface Props {
  reservoir: Reservoir;
  refreshTrigger?: number;
}

export const WaterLevelChart: React.FC<Props> = ({ reservoir, refreshTrigger }) => {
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
    niveau: event.niveau_apres,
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
          <Typography variant="body2" fontWeight={700} color="#667eea">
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
          📊 Évolution du Niveau d'Eau
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Suivi en temps réel du niveau d'eau dans le réservoir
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
                <linearGradient id="colorNiveau" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#667eea" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#667eea" stopOpacity={0.1} />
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
                  value: 'Niveau (L)',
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
                dataKey="niveau"
                stroke="#667eea"
                strokeWidth={3}
                fill="url(#colorNiveau)"
                name="Niveau d'eau"
                dot={{ fill: '#667eea', r: 5, strokeWidth: 2, stroke: 'white' }}
                activeDot={{ r: 7, strokeWidth: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Box>
    </GradientCard>
  );
};
