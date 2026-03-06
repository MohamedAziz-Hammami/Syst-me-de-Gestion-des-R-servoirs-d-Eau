import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Box, Container, CircularProgress, Alert, alpha } from '@mui/material';
import { ReservoirDashboard } from '../components/ReservoirDashboard';
import { ReservoirSetup } from '../components/ReservoirSetup';
import { DashboardHeader } from '../components/DashboardHeader';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb',
      light: '#3b82f6',
      dark: '#1e40af',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8b5cf6',
      light: '#a78bfa',
      dark: '#6d28d9',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    error: {
      main: '#ef4444',
    },
    warning: {
      main: '#f59e0b',
    },
    success: {
      main: '#10b981',
    },
    info: {
      main: '#3b82f6',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
    },
    h2: {
      fontWeight: 700,
      fontSize: '2rem',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.125rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 600,
          padding: '10px 24px',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          '&:hover': {
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
            transition: 'box-shadow 0.3s ease-in-out',
          },
        },
      },
    },
  },
});

export const DashboardPage: React.FC = () => {
  const [currentReservoir, setCurrentReservoir] = useState<Reservoir | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReservoir = async () => {
      const savedReservoirId = localStorage.getItem('currentReservoirId');
      if (savedReservoirId) {
        try {
          setLoading(true);
          const reservoir = await reservoirApi.getById(savedReservoirId);
          if (reservoir) {
            setCurrentReservoir(reservoir);
          } else {
            localStorage.removeItem('currentReservoirId');
          }
        } catch (err: any) {
          console.error('Erreur lors du chargement du réservoir:', err);
          localStorage.removeItem('currentReservoirId');
          setError('Impossible de charger le réservoir sauvegardé');
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    loadReservoir();
  }, []);

  const handleReservoirCreated = (reservoir: Reservoir) => {
    console.log('Reservoir créé:', reservoir);
    setCurrentReservoir(reservoir);
    setError(null);
    if (reservoir.id) {
      localStorage.setItem('currentReservoirId', reservoir.id);
    }
  };

  const handleReset = () => {
    setCurrentReservoir(null);
    setError(null);
    localStorage.removeItem('currentReservoirId');
  };

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          <CircularProgress size={60} sx={{ color: 'white' }} />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          background: `linear-gradient(135deg, ${alpha('#667eea', 0.95)} 0%, ${alpha('#764ba2', 0.95)} 50%, ${alpha('#f093fb', 0.95)} 100%)`,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3), transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 119, 198, 0.3), transparent 50%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Container maxWidth="xl" sx={{ py: 4, position: 'relative', zIndex: 1 }}>
          <DashboardHeader />
          {error && (
            <Alert 
              severity="error" 
              sx={{ mb: 3, borderRadius: 2 }} 
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}
          {!currentReservoir ? (
            <ReservoirSetup onReservoirCreated={handleReservoirCreated} />
          ) : (
            <ReservoirDashboard 
              reservoir={currentReservoir}
              onReset={handleReset}
              onReservoirUpdate={setCurrentReservoir}
            />
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
};


