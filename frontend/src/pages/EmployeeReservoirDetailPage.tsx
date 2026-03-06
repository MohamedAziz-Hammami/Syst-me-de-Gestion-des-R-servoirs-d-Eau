import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Stack,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Chip,
  IconButton,
  Tooltip,
  Fade,
  Grid,
  Card,
  CardContent,
  Avatar,
  LinearProgress,
  Slide,
  Zoom,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  keyframes,
} from '@mui/material';
import {
  ArrowBack,
  Dashboard as DashboardIcon,
  PlayArrow,
  Timeline,
  Assessment,
  Refresh,
  Thermostat,
  Air,
  Opacity as HumidityIcon,
  Speed,
  Science,
  BubbleChart,
  ElectricBolt,
  Download,
  TrendingUp,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
  WaterDrop as WaterDropIcon,
  AutoAwesome,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Legend, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { reservoirApi } from '../services/api';
import type { Reservoir, Evenement } from '../types';
import { EvenementType } from '../types';
import { WaterLevelChart } from '../components/WaterLevelChart';
import { FlowChart } from '../components/FlowChart';
import { StatisticsChart } from '../components/StatisticsChart';
import { SimulationControls } from '../components/SimulationControls';
import { EventLog } from '../components/EventLog';
import { StatisticsPanel } from '../components/StatisticsPanel';
import { WaterGauge } from '../components/WaterGauge';
import { GRADIENTS, STATUS_COLORS, BRAND_COLORS } from '../constants/colors';
import { formatVolume, formatPercentage } from '../utils/formatters';
import EmergencyReportDialog from '../components/EmergencyReportDialog';

type ViewMode = 'dashboard' | 'simulation' | 'historique' | 'analyse' | 'export';

// AMAZING ANIMATIONS
const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
`;

const glow = keyframes`
  0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.5); }
  50% { box-shadow: 0 0 40px rgba(59, 130, 246, 0.8), 0 0 60px rgba(59, 130, 246, 0.6); }
`;

const rotate = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.05); opacity: 0.8; }
`;

const shimmer = keyframes`
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
`;

// Simulated sensor data generator
const generateSensorData = (reservoir: Reservoir) => {
  const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
  return {
    temperature: reservoir.temperature || 18 + Math.random() * 7,
    gas_level: reservoir.gas_level || Math.random() * 50,
    humidity: reservoir.humidity || 60 + Math.random() * 30,
    pressure: reservoir.pressure || 1 + Math.random() * 0.5,
    ph_level: reservoir.ph_level || 6.5 + Math.random() * 1.5,
    turbidity: reservoir.turbidity || Math.random() * 5,
    flow_rate: reservoir.flow_rate || 10 + Math.random() * 40,
    power_consumption: reservoir.power_consumption || utilization * 0.5,
  };
};

export const EmployeeReservoirDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [reservoir, setReservoir] = useState<Reservoir | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [sensorData, setSensorData] = useState<any>(null);
  const [emergencyDialogOpen, setEmergencyDialogOpen] = useState(false);

  // Check URL parameter for initial view
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    if (view === 'simulation') {
      setViewMode('simulation');
    }
  }, []);

  useEffect(() => {
    if (id) {
      loadReservoir();
    }
  }, [id]);

  useEffect(() => {
    if (reservoir) {
      setSensorData(generateSensorData(reservoir));
      const interval = setInterval(() => {
        setSensorData(generateSensorData(reservoir));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [reservoir]);

  const loadReservoir = async () => {
    try {
      setLoading(true);
      const data = await reservoirApi.getById(id!);
      setReservoir(data);
    } catch (error) {
      console.error('Error loading reservoir:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulationUpdate = (updatedReservoir: Reservoir, evenements: Evenement[]) => {
    setReservoir(updatedReservoir);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleAlert = (message: string, type: EvenementType) => {
    alert(`${type}: ${message}`);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress size={80} thickness={4} sx={{ color: '#3b82f6' }} />
      </Box>
    );
  }

  if (!reservoir) {
    return (
      <Box sx={{ p: 4 }}>
        <Alert severity="error">Réservoir non trouvé</Alert>
      </Box>
    );
  }

  const utilization = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
  const available = reservoir.capacite_max - reservoir.niveau_actuel;
  const status = utilization >= 90 ? 'critical' : utilization <= 20 ? 'warning' : 'normal';

  // Chart data
  const pieData = [
    { name: 'Utilisé', value: reservoir.niveau_actuel, color: '#3b82f6' },
    { name: 'Disponible', value: available, color: '#10b981' },
  ];

  const radarData = [
    { subject: 'Niveau', value: utilization, fullMark: 100 },
    { subject: 'Température', value: (sensorData?.temperature / 30) * 100, fullMark: 100 },
    { subject: 'Pression', value: (sensorData?.pressure / 2) * 100, fullMark: 100 },
    { subject: 'pH', value: ((sensorData?.ph_level - 6) / 2) * 100, fullMark: 100 },
    { subject: 'Qualité', value: 100 - (sensorData?.turbidity * 20), fullMark: 100 },
  ];

  return (
    <>
      {/* STUNNING BACKGROUND */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4facfe 75%, #00f2fe 100%)',
          backgroundSize: '400% 400%',
          animation: `${shimmer} 15s ease infinite`,
          opacity: 0.05,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      <Box sx={{ p: 4, position: 'relative', zIndex: 1 }}>
        {/* EPIC HEADER */}
        <Slide direction="down" in={true} timeout={800}>
          <Box>
            <Box sx={{ mb: 5, position: 'relative' }}>
              {/* Glowing orbs */}
              <Box
                sx={{
                  position: 'absolute',
                  top: -100,
                  left: -100,
                  width: 300,
                  height: 300,
                  background: 'radial-gradient(circle, rgba(59,130,246,0.4) 0%, transparent 70%)',
                  borderRadius: '50%',
                  filter: 'blur(60px)',
                  animation: `${float} 6s ease-in-out infinite`,
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: -50,
                  right: -50,
                  width: 250,
                  height: 250,
                  background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)',
                  borderRadius: '50%',
                  filter: 'blur(60px)',
                  animation: `${float} 8s ease-in-out infinite`,
                  animationDelay: '1s',
                }}
              />

              <Box sx={{ position: 'relative', zIndex: 2 }}>
                <Typography
                  variant="h2"
                  fontWeight={900}
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 4px 20px rgba(102,126,234,0.3)',
                  }}
                >
                  💧 {reservoir.nom}
                </Typography>
                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                  <Chip
                    icon={status === 'critical' ? <ErrorIcon /> : status === 'warning' ? <Warning /> : <CheckCircle />}
                    label={status === 'critical' ? 'CRITIQUE' : status === 'warning' ? 'ALERTE' : 'OPTIMAL'}
                    sx={{
                      background: status === 'critical' ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' :
                        status === 'warning' ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' :
                          'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: 'white',
                      fontWeight: 900,
                      fontSize: '1rem',
                      px: 3,
                      py: 2.5,
                      borderRadius: 3,
                      boxShadow: status === 'critical' ? '0 8px 32px rgba(239,68,68,0.4)' :
                        status === 'warning' ? '0 8px 32px rgba(245,158,11,0.4)' :
                          '0 8px 32px rgba(16,185,129,0.4)',
                      animation: status !== 'normal' ? `${pulse} 2s ease-in-out infinite` : 'none',
                    }}
                  />
                  <Chip
                    label={formatPercentage(utilization)}
                    sx={{
                      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                      color: 'white',
                      fontWeight: 900,
                      fontSize: '1.2rem',
                      px: 3,
                      py: 2.5,
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(59,130,246,0.4)',
                    }}
                  />
                  <Chip
                    icon={<Warning />}
                    label="🚨 Signaler une Urgence"
                    onClick={() => setEmergencyDialogOpen(true)}
                    sx={{
                      background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                      color: 'white',
                      fontWeight: 900,
                      fontSize: '1rem',
                      px: 3,
                      py: 2.5,
                      borderRadius: 3,
                      boxShadow: '0 8px 32px rgba(239,68,68,0.5)',
                      cursor: 'pointer',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                        boxShadow: '0 12px 40px rgba(239,68,68,0.7)',
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  />
                </Stack>
              </Box>
            </Box>
          </Box>
        </Slide>

        {/* MIND-BLOWING NAVIGATION */}
        <Zoom in={true} timeout={1000}>
          <Paper
            elevation={0}
            sx={{
              p: 4,
              mb: 5,
              borderRadius: 5,
              background: 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.5)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.1) inset',
            }}
          >
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} justifyContent="space-between" alignItems="center">
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                {[
                  { mode: 'dashboard', icon: DashboardIcon, label: 'Dashboard', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', shadow: 'rgba(102,126,234,0.5)' },
                  { mode: 'simulation', icon: PlayArrow, label: 'Simulation', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', shadow: 'rgba(240,147,251,0.5)' },
                ].map((btn) => (
                  <Button
                    key={btn.mode}
                    variant={viewMode === btn.mode ? 'contained' : 'outlined'}
                    startIcon={<btn.icon />}
                    onClick={() => setViewMode(btn.mode as ViewMode)}
                    size="large"
                    sx={{
                      borderRadius: 4,
                      px: 4,
                      py: 1.5,
                      fontWeight: 900,
                      fontSize: '1rem',
                      textTransform: 'none',
                      border: viewMode === btn.mode ? 'none' : '2px solid rgba(0,0,0,0.1)',
                      background: viewMode === btn.mode ? btn.gradient : 'transparent',
                      color: viewMode === btn.mode ? 'white' : '#1f2937',
                      boxShadow: viewMode === btn.mode ? `0 10px 40px ${btn.shadow}` : 'none',
                      transform: viewMode === btn.mode ? 'translateY(-4px)' : 'none',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 10px 40px ${btn.shadow}`,
                        background: viewMode === btn.mode ? btn.gradient : `linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)`,
                      },
                    }}
                  >
                    {btn.label}
                  </Button>
                ))}
              </Stack>

              <IconButton
                onClick={loadReservoir}
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  width: 56,
                  height: 56,
                  boxShadow: '0 8px 32px rgba(102,126,234,0.4)',
                  animation: `${rotate} 20s linear infinite`,
                  '&:hover': {
                    animation: `${rotate} 1s linear infinite`,
                    boxShadow: '0 12px 48px rgba(102,126,234,0.6)',
                  },
                }}
              >
                <Refresh />
              </IconButton>
            </Stack>
          </Paper>
        </Zoom>

        {/* DASHBOARD VIEW - ABSOLUTELY STUNNING */}
        {viewMode === 'dashboard' && (
          <Fade in={true} timeout={1000}>
            <Box>
              {/* Sensor Grid - GORGEOUS */}
              <Grid container spacing={4} sx={{ mb: 6 }}>
                {[
                  { icon: Thermostat, label: 'Température', value: `${sensorData?.temperature?.toFixed(1)}°C`, gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', max: 30 },
                  { icon: Air, label: 'Gaz', value: `${sensorData?.gas_level?.toFixed(0)} ppm`, gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', max: 100 },
                  { icon: HumidityIcon, label: 'Humidité', value: `${sensorData?.humidity?.toFixed(0)}%`, gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', max: 100 },
                  { icon: Speed, label: 'Pression', value: `${sensorData?.pressure?.toFixed(2)} bar`, gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', max: 2 },
                ].map((sensor, idx) => (
                  <Grid item xs={12} sm={6} md={3} key={idx}>
                    <Zoom in={true} timeout={800 + idx * 150}>
                      <Card
                        elevation={0}
                        sx={{
                          borderRadius: 5,
                          background: sensor.gradient,
                          color: 'white',
                          overflow: 'hidden',
                          position: 'relative',
                          transform: 'translateZ(0)',
                          transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': {
                            transform: 'translateY(-16px) scale(1.02)',
                            boxShadow: '0 24px 64px rgba(0,0,0,0.3)',
                          },
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: -100,
                            right: -100,
                            width: 200,
                            height: 200,
                            background: 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%)',
                            borderRadius: '50%',
                          },
                        }}
                      >
                        <CardContent sx={{ p: 4, position: 'relative', zIndex: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="start" sx={{ mb: 3 }}>
                            <Avatar
                              sx={{
                                bgcolor: 'rgba(255,255,255,0.25)',
                                width: 72,
                                height: 72,
                                backdropFilter: 'blur(10px)',
                                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                              }}
                            >
                              <sensor.icon sx={{ fontSize: 40 }} />
                            </Avatar>
                            <Box
                              sx={{
                                bgcolor: 'rgba(255,255,255,0.25)',
                                backdropFilter: 'blur(10px)',
                                borderRadius: 3,
                                px: 2,
                                py: 0.5,
                                fontWeight: 900,
                                fontSize: '0.75rem',
                                letterSpacing: 1,
                                animation: `${pulse} 2s ease-in-out infinite`,
                              }}
                            >
                              LIVE
                            </Box>
                          </Stack>
                          <Typography variant="h2" fontWeight={900} gutterBottom sx={{ textShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                            {sensor.value}
                          </Typography>
                          <Typography variant="body1" sx={{ opacity: 0.95, fontWeight: 600, mb: 3 }}>
                            {sensor.label}
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={(parseFloat(sensor.value) / sensor.max) * 100}
                            sx={{
                              height: 10,
                              borderRadius: 5,
                              bgcolor: 'rgba(255,255,255,0.2)',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: 'white',
                                borderRadius: 5,
                                boxShadow: '0 0 20px rgba(255,255,255,0.5)',
                              },
                            }}
                          />
                        </CardContent>
                      </Card>
                    </Zoom>
                  </Grid>
                ))}
              </Grid>

              {/* Charts - SPECTACULAR */}
              <Grid container spacing={4} sx={{ mb: 6 }}>
                <Grid item xs={12} md={6}>
                  <Slide direction="right" in={true} timeout={1200}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 5,
                        borderRadius: 5,
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.5)',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
                      }}
                    >
                      <Typography variant="h5" fontWeight={900} gutterBottom sx={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}>
                        💧 Volume Distribution
                      </Typography>
                      <ResponsiveContainer width="100%" height={350}>
                        <RechartsPie>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={80}
                            outerRadius={130}
                            paddingAngle={8}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip formatter={(value: number) => formatVolume(value)} />
                          <Legend />
                        </RechartsPie>
                      </ResponsiveContainer>
                    </Paper>
                  </Slide>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Slide direction="left" in={true} timeout={1200}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 5,
                        borderRadius: 5,
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.5)',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
                      }}
                    >
                      <Typography variant="h5" fontWeight={900} gutterBottom sx={{
                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                      }}>
                        🎯 Performance Radar
                      </Typography>
                      <ResponsiveContainer width="100%" height={350}>
                        <RadarChart data={radarData}>
                          <PolarGrid stroke="#e5e7eb" />
                          <PolarAngleAxis dataKey="subject" />
                          <PolarRadiusAxis />
                          <Radar name="Performance" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                        </RadarChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Slide>
                </Grid>
              </Grid>

              {/* Evolution Charts */}
              <Grid container spacing={4}>
                <Grid item xs={12}>
                  <Zoom in={true} timeout={1400}>
                    <Box><WaterLevelChart reservoir={reservoir} /></Box>
                  </Zoom>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Zoom in={true} timeout={1500}>
                    <Box><FlowChart reservoir={reservoir} /></Box>
                  </Zoom>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Zoom in={true} timeout={1600}>
                    <Box><StatisticsChart reservoir={reservoir} /></Box>
                  </Zoom>
                </Grid>
              </Grid>
            </Box>
          </Fade>
        )}

        {/* SIMULATION - EPIC */}
        {viewMode === 'simulation' && (
          <Zoom in={true} timeout={1000}>
            <Box>
              <Box sx={{ textAlign: 'center', mb: 6 }}>
                <Typography
                  variant="h2"
                  fontWeight={900}
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  🎮 Simulation Interactive
                </Typography>
                <Typography variant="h5" color="text.secondary" fontWeight={600}>
                  Contrôlez le réservoir en temps réel avec des animations spectaculaires
                </Typography>
              </Box>

              <Grid container spacing={5}>
                <Grid item xs={12} lg={5}>
                  <Slide direction="right" in={true} timeout={1200}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 5,
                        borderRadius: 5,
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.5)',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                      }}
                    >
                      <WaterGauge reservoir={reservoir} />
                    </Paper>
                  </Slide>
                </Grid>

                <Grid item xs={12} lg={7}>
                  <Slide direction="left" in={true} timeout={1200}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 5,
                        borderRadius: 5,
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255,255,255,0.5)',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                      }}
                    >
                      <SimulationControls
                        reservoir={reservoir}
                        onSimulationUpdate={handleSimulationUpdate}
                        onAlert={handleAlert}
                      />
                    </Paper>
                  </Slide>
                </Grid>
              </Grid>
            </Box>
          </Zoom>
        )}

        {/* HISTORIQUE - BEAUTIFUL */}
        {viewMode === 'historique' && (
          <Fade in={true} timeout={1000}>
            <Box>
              <Paper
                elevation={0}
                sx={{
                  p: 5,
                  mb: 4,
                  borderRadius: 5,
                  background: 'linear-gradient(135deg, rgba(79,172,254,0.1) 0%, rgba(0,242,254,0.05) 100%)',
                  border: '2px solid rgba(79,172,254,0.2)',
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="h2"
                  fontWeight={900}
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  📜 Historique des Événements
                </Typography>
                <Typography variant="h6" color="text.secondary" fontWeight={600}>
                  Suivez tous les changements du réservoir
                </Typography>
              </Paper>
              <EventLog reservoir={reservoir} refreshTrigger={refreshTrigger} />
            </Box>
          </Fade>
        )}

        {/* EXPORT */}
        {viewMode === 'export' && (
          <Fade in={true} timeout={1000}>
            <Box>
              <Box sx={{ textAlign: 'center', mb: 6 }}>
                <Typography
                  variant="h2"
                  fontWeight={900}
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  📥 Export Data
                </Typography>
              </Box>

              <Paper
                elevation={0}
                sx={{
                  p: 6,
                  borderRadius: 5,
                  background: 'rgba(255,255,255,0.95)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.5)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                }}
              >
                <Grid container spacing={4} sx={{ mb: 5 }}>
                  {[
                    { label: 'Nom', value: reservoir.nom, color: '#3b82f6' },
                    { label: 'Capacité', value: formatVolume(reservoir.capacite_max), color: '#8b5cf6' },
                    { label: 'Niveau', value: formatVolume(reservoir.niveau_actuel), color: '#10b981' },
                    { label: 'Usage', value: formatPercentage(utilization), color: '#f59e0b' },
                  ].map((item, idx) => (
                    <Grid item xs={12} sm={6} md={3} key={idx}>
                      <Zoom in={true} timeout={800 + idx * 100}>
                        <Card
                          elevation={0}
                          sx={{
                            borderRadius: 4,
                            background: `linear-gradient(135deg, ${item.color}15 0%, ${item.color}05 100%)`,
                            border: `2px solid ${item.color}40`,
                            textAlign: 'center',
                            p: 4,
                            transition: 'all 0.3s',
                            '&:hover': {
                              transform: 'translateY(-8px)',
                              boxShadow: `0 12px 32px ${item.color}30`,
                            },
                          }}
                        >
                          <Typography variant="caption" sx={{ color: item.color, fontWeight: 700, letterSpacing: 1 }}>
                            {item.label}
                          </Typography>
                          <Typography variant="h3" fontWeight={900} sx={{ mt: 2, color: item.color }}>
                            {item.value}
                          </Typography>
                        </Card>
                      </Zoom>
                    </Grid>
                  ))}
                </Grid>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="center">
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Download />}
                    onClick={() => {
                      const csvData = `Nom,${reservoir.nom}\nCapacité,${reservoir.capacite_max}L\nNiveau,${reservoir.niveau_actuel}L\nUtilisation,${utilization.toFixed(2)}%`;
                      const blob = new Blob([csvData], { type: 'text/csv' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `reservoir_${reservoir.nom}.csv`;
                      a.click();
                    }}
                    sx={{
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      px: 6,
                      py: 2,
                      borderRadius: 4,
                      fontWeight: 800,
                      fontSize: '1.1rem',
                      boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
                      '&:hover': { boxShadow: '0 12px 32px rgba(16,185,129,0.4)' },
                    }}
                  >
                    📊 Export CSV
                  </Button>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<Download />}
                    onClick={() => window.print()}
                    sx={{
                      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                      px: 6,
                      py: 2,
                      borderRadius: 4,
                      fontWeight: 800,
                      fontSize: '1.1rem',
                      boxShadow: '0 8px 24px rgba(59,130,246,0.3)',
                      '&:hover': { boxShadow: '0 12px 32px rgba(59,130,246,0.4)' },
                    }}
                  >
                    🖨️ Print PDF
                  </Button>
                </Stack>
              </Paper>
            </Box>
          </Fade>
        )}

        {/* ANALYSE */}
        {viewMode === 'analyse' && (
          <Fade in={true} timeout={1000}>
            <Box>
              <Box sx={{ textAlign: 'center', mb: 6 }}>
                <Typography
                  variant="h2"
                  fontWeight={900}
                  gutterBottom
                  sx={{
                    background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  📊 Analyse Avancée
                </Typography>
              </Box>

              <StatisticsPanel reservoir={reservoir} />
            </Box>
          </Fade>
        )}
      </Box>

      {/* Emergency Report Dialog */}
      <EmergencyReportDialog
        open={emergencyDialogOpen}
        onClose={() => setEmergencyDialogOpen(false)}
        reservoirId={reservoir.id || ''}
        reservoirName={reservoir.nom || ''}
        onSuccess={() => {
          // Optionally refresh data or show notification
          console.log('Emergency reported successfully');
        }}
      />
    </>
  );
};
