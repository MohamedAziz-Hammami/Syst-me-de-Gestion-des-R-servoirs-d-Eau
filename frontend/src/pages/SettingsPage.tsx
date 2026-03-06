import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Divider,
  Switch,
  FormControlLabel,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
} from '@mui/material';
import {
  ArrowBack,
  Save,
  Palette,
  Notifications,
  Language,
  DarkMode,
  LightMode,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { settingsApi } from '../services/api';

interface Settings {
  theme: string;
  notifications: boolean;
  language: string;
}

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [settings, setSettings] = useState<Settings>({
    theme: 'light',
    notifications: true,
    language: 'fr',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await settingsApi.getSettings();
      setSettings(data);
    } catch (error: any) {
      console.error('Erreur lors du chargement des paramètres:', error);
      setError('Erreur lors du chargement des paramètres');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      await settingsApi.updateSettings(settings);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      
      // Appliquer le thème si changé
      if (settings.theme === 'dark') {
        document.body.classList.add('dark-mode');
      } else {
        document.body.classList.remove('dark-mode');
      }
    } catch (error: any) {
      setError('Erreur lors de la sauvegarde des paramètres');
      console.error('Erreur:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography>Chargement...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f7fa', py: 4 }}>
      <Container maxWidth="md">
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/dashboard')}
          sx={{ mb: 3 }}
        >
          Retour au dashboard
        </Button>

        <Paper elevation={0} sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Paramètres
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Gérez vos préférences et paramètres d'application
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(false)}>
              Paramètres sauvegardés avec succès
            </Alert>
          )}

          <Divider sx={{ my: 3 }} />

          {/* Apparence */}
          <Card elevation={0} sx={{ mb: 3, border: '1px solid rgba(0,0,0,0.1)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Palette sx={{ fontSize: 32, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>
                  Apparence
                </Typography>
              </Box>
              
              <FormControl fullWidth>
                <InputLabel>Thème</InputLabel>
                <Select
                  value={settings.theme}
                  label="Thème"
                  onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                  startAdornment={settings.theme === 'dark' ? <DarkMode sx={{ mr: 1 }} /> : <LightMode sx={{ mr: 1 }} />}
                >
                  <MenuItem value="light">Clair</MenuItem>
                  <MenuItem value="dark">Sombre</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card elevation={0} sx={{ mb: 3, border: '1px solid rgba(0,0,0,0.1)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Notifications sx={{ fontSize: 32, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>
                  Notifications
                </Typography>
              </Box>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications}
                    onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
                  />
                }
                label="Activer les notifications"
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Recevez des alertes en cas de seuils critiques
              </Typography>
            </CardContent>
          </Card>

          {/* Langue */}
          <Card elevation={0} sx={{ mb: 3, border: '1px solid rgba(0,0,0,0.1)' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <Language sx={{ fontSize: 32, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>
                  Langue
                </Typography>
              </Box>
              
              <FormControl fullWidth>
                <InputLabel>Langue</InputLabel>
                <Select
                  value={settings.language}
                  label="Langue"
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                >
                  <MenuItem value="fr">Français</MenuItem>
                  <MenuItem value="en">English</MenuItem>
                  <MenuItem value="ar">العربية</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={handleSave}
              disabled={saving}
              sx={{ px: 4 }}
            >
              {saving ? 'Sauvegarde...' : 'Enregistrer les paramètres'}
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/dashboard')}
            >
              Annuler
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};


