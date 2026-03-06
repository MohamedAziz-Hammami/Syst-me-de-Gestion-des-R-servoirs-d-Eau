import React, { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Container,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent,
  InputAdornment,
} from '@mui/material';
import { WaterDrop, Science, Settings, BarChart } from '@mui/icons-material';
import { reservoirApi } from '../services/api';
import type { Reservoir } from '../types';

interface Props {
  onReservoirCreated: (reservoir: Reservoir) => void;
}

export const ReservoirSetup: React.FC<Props> = ({ onReservoirCreated }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nom: 'Réservoir Principal',
    capacite_max: 10000,
    niveau_actuel: 5000,
    seuil_min: 1000,
    seuil_max: 9000,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.seuil_min >= formData.seuil_max) {
      setError('Le seuil minimum doit être inférieur au seuil maximum');
      setLoading(false);
      return;
    }
    if (formData.seuil_max > formData.capacite_max) {
      setError('Le seuil maximum ne peut pas dépasser la capacité maximale');
      setLoading(false);
      return;
    }
    if (formData.niveau_actuel > formData.capacite_max) {
      setError('Le niveau actuel ne peut pas dépasser la capacité maximale');
      setLoading(false);
      return;
    }
    if (formData.niveau_actuel < 0) {
      setError('Le niveau actuel ne peut pas être négatif');
      setLoading(false);
      return;
    }

    try {
      const reservoir = await reservoirApi.create({
        nom: formData.nom,
        capacite_max: formData.capacite_max,
        niveau_actuel: formData.niveau_actuel,
        seuil_min: formData.seuil_min,
        seuil_max: formData.seuil_max,
      });
      
      if (!reservoir || !reservoir.id) {
        throw new Error('Le réservoir a été créé mais aucune ID n\'a été retournée');
      }
      
      onReservoirCreated(reservoir);
    } catch (err: any) {
      const errorMessage = err.response?.data?.detail 
        || err.message 
        || 'Erreur lors de la création du réservoir. Vérifiez que le backend est démarré et que MongoDB est disponible.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Paper
        elevation={0}
        sx={{
          p: 0,
          borderRadius: 4,
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
        }}
      >
        {/* Header avec gradient */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            p: 5,
            color: 'white',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'radial-gradient(circle at 30% 50%, rgba(255, 255, 255, 0.2), transparent 50%)',
            },
          }}
        >
          <WaterDrop 
            sx={{ 
              fontSize: 80, 
              mb: 2,
              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
              animation: 'float 3s ease-in-out infinite',
              '@keyframes float': {
                '0%, 100%': { transform: 'translateY(0px)' },
                '50%': { transform: 'translateY(-10px)' },
              },
            }} 
          />
          <Typography variant="h3" component="h1" gutterBottom fontWeight={700}>
            Gestion de Réservoir d'Eau
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 300 }}>
            Configurez votre système de surveillance en quelques étapes
          </Typography>
        </Box>

        <Box sx={{ p: 5 }}>
          {error && (
            <Alert 
              severity="error" 
              sx={{ 
                mb: 4,
                borderRadius: 2,
                '& .MuiAlert-icon': {
                  fontSize: 28,
                },
              }}
              onClose={() => setError(null)}
            >
              <Typography variant="subtitle2" fontWeight={600}>
                {error}
              </Typography>
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={4}>
              {/* Informations de base */}
              <Grid item xs={12}>
                <Card
                  elevation={0}
                  sx={{
                    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                    borderRadius: 3,
                    border: '1px solid rgba(0,0,0,0.05)',
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <Settings sx={{ fontSize: 28, color: 'primary.main', mr: 1.5 }} />
                      <Typography variant="h6" fontWeight={600}>
                        Informations de Base
                      </Typography>
                    </Box>
                    
                    <TextField
                      fullWidth
                      label="Nom du réservoir"
                      name="nom"
                      value={formData.nom}
                      onChange={(e) => setFormData((prev) => ({ ...prev, nom: e.target.value }))}
                      margin="normal"
                      required
                      variant="outlined"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                          borderRadius: 2,
                        },
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>

              {/* Capacités */}
              <Grid item xs={12} md={6}>
                <Card
                  elevation={0}
                  sx={{
                    background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
                    borderRadius: 3,
                    height: '100%',
                    border: '1px solid rgba(0,0,0,0.05)',
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <Science sx={{ fontSize: 28, color: '#0284c7', mr: 1.5 }} />
                      <Typography variant="h6" fontWeight={600}>
                        Capacité
                      </Typography>
                    </Box>
                    
                    <TextField
                      fullWidth
                      label="Capacité maximale"
                      name="capacite_max"
                      type="number"
                      value={formData.capacite_max}
                      onChange={handleChange}
                      required
                      variant="outlined"
                      InputProps={{
                        endAdornment: <InputAdornment position="end">L</InputAdornment>,
                      }}
                      inputProps={{ min: 1, step: 0.01 }}
                      sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                          borderRadius: 2,
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Niveau actuel"
                      name="niveau_actuel"
                      type="number"
                      value={formData.niveau_actuel}
                      onChange={handleChange}
                      required
                      variant="outlined"
                      InputProps={{
                        endAdornment: <InputAdornment position="end">L</InputAdornment>,
                      }}
                      inputProps={{ min: 0, step: 0.01 }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                          borderRadius: 2,
                        },
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>

              {/* Seuils d'alerte */}
              <Grid item xs={12} md={6}>
                <Card
                  elevation={0}
                  sx={{
                    background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                    borderRadius: 3,
                    height: '100%',
                    border: '1px solid rgba(0,0,0,0.05)',
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                      <BarChart sx={{ fontSize: 28, color: '#d97706', mr: 1.5 }} />
                      <Typography variant="h6" fontWeight={600}>
                        Seuils d'Alerte
                      </Typography>
                    </Box>
                    
                    <TextField
                      fullWidth
                      label="Seuil minimum"
                      name="seuil_min"
                      type="number"
                      value={formData.seuil_min}
                      onChange={handleChange}
                      required
                      variant="outlined"
                      InputProps={{
                        endAdornment: <InputAdornment position="end">L</InputAdornment>,
                      }}
                      inputProps={{ min: 0, step: 0.01 }}
                      sx={{
                        mb: 2,
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                          borderRadius: 2,
                        },
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Seuil maximum"
                      name="seuil_max"
                      type="number"
                      value={formData.seuil_max}
                      onChange={handleChange}
                      required
                      variant="outlined"
                      InputProps={{
                        endAdornment: <InputAdornment position="end">L</InputAdornment>,
                      }}
                      inputProps={{ min: 0, step: 0.01 }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: 'white',
                          borderRadius: 2,
                        },
                      }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Box sx={{ mt: 4, textAlign: 'center' }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  px: 6,
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 3,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  boxShadow: '0 10px 20px rgba(102, 126, 234, 0.3)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                    boxShadow: '0 15px 30px rgba(102, 126, 234, 0.4)',
                    transform: 'translateY(-2px)',
                  },
                  transition: 'all 0.3s ease',
                  minWidth: 250,
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: 'white' }} />
                ) : (
                  <>
                    <WaterDrop sx={{ mr: 1 }} />
                    Initialiser le Réservoir
                  </>
                )}
              </Button>
            </Box>
          </form>
        </Box>
      </Paper>
    </Container>
  );
};
