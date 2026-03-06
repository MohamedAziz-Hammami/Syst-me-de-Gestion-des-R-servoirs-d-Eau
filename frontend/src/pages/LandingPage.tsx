import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Stack,
  Paper,
  Avatar,
  Chip,
  useTheme,
  alpha,
  IconButton,
  Fade,
  Grow,
  Slide,
} from '@mui/material';
import {
  WaterDrop,
  TrendingUp,
  Security,
  Speed,
  Assessment,
  CloudDone,
  ArrowForward,
  CheckCircle,
  Star,
  PlayArrow,
  Menu as MenuIcon,
  Waves,
  AutoAwesome,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { GRADIENTS, BRAND_COLORS } from '../constants/colors';

// Advanced CSS animations for premium feel
const animations = `
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    33% { transform: translateY(-30px) rotate(5deg); }
    66% { transform: translateY(-15px) rotate(-5deg); }
  }
  
  @keyframes floatSlow {
    0%, 100% { transform: translateY(0px) translateX(0px); }
    50% { transform: translateY(-40px) translateX(20px); }
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.7; transform: scale(1.05); }
  }
  
  @keyframes slideInLeft {
    from { transform: translateX(-100px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes slideInRight {
    from { transform: translateX(100px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes fadeInUp {
    from { transform: translateY(40px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  
  @keyframes glow {
    0%, 100% { box-shadow: 0 0 30px rgba(102, 126, 234, 0.6); }
    50% { box-shadow: 0 0 60px rgba(102, 126, 234, 1); }
  }
  
  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
  
  @keyframes ripple {
    0% { transform: scale(0); opacity: 1; }
    100% { transform: scale(4); opacity: 0; }
  }
  
  @keyframes bounce {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  
  @keyframes shimmer {
    0% { background-position: -1000px 0; }
    100% { background-position: 1000px 0; }
  }
  
  @keyframes rotate3d {
    0% { transform: perspective(1000px) rotateY(0deg); }
    100% { transform: perspective(1000px) rotateY(360deg); }
  }
  
  @keyframes scaleIn {
    from { transform: scale(0.8); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
`;

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    // Add animation styles
    const style = document.createElement('style');
    style.textContent = animations;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const features = [
    {
      icon: <WaterDrop sx={{ fontSize: 48 }} />,
      title: 'Gestion Intelligente',
      description: 'Surveillez et gérez vos réservoirs d\'eau en temps réel avec des algorithmes avancés',
      gradient: GRADIENTS.primary,
    },
    {
      icon: <TrendingUp sx={{ fontSize: 48 }} />,
      title: 'Analyses Prédictives',
      description: 'Anticipez les besoins et optimisez la consommation grâce à l\'IA',
      gradient: GRADIENTS.success,
    },
    {
      icon: <Security sx={{ fontSize: 48 }} />,
      title: 'Sécurité Maximale',
      description: 'Alertes instantanées et protection contre les fuites et débordements',
      gradient: GRADIENTS.error,
    },
    {
      icon: <Speed sx={{ fontSize: 48 }} />,
      title: 'Performance Optimale',
      description: 'Interface ultra-rapide et données en temps réel pour une réactivité maximale',
      gradient: GRADIENTS.info,
    },
    {
      icon: <Assessment sx={{ fontSize: 48 }} />,
      title: 'Rapports Détaillés',
      description: 'Statistiques complètes et graphiques interactifs pour une analyse approfondie',
      gradient: GRADIENTS.purple,
    },
    {
      icon: <CloudDone sx={{ fontSize: 48 }} />,
      title: 'Cloud & Mobile',
      description: 'Accédez à vos données partout, sur tous vos appareils',
      gradient: GRADIENTS.ocean,
    },
  ];

  const stats = [
    { value: '99.9%', label: 'Disponibilité', icon: '⚡' },
    { value: '24/7', label: 'Support', icon: '🛟' },
    { value: '1000+', label: 'Utilisateurs', icon: '👥' },
    { value: '<1s', label: 'Temps de réponse', icon: '🚀' },
  ];

  const testimonials = [
    {
      name: 'Marie Dubois',
      role: 'Directrice Technique',
      company: 'AquaTech Solutions',
      avatar: '👩‍💼',
      rating: 5,
      text: 'AquaManager a révolutionné notre gestion de l\'eau. Interface intuitive et fonctionnalités puissantes!',
    },
    {
      name: 'Jean Martin',
      role: 'Responsable Infrastructure',
      company: 'HydroSystems',
      avatar: '👨‍💼',
      rating: 5,
      text: 'Les alertes en temps réel nous ont permis d\'éviter plusieurs incidents critiques. Indispensable!',
    },
    {
      name: 'Sophie Laurent',
      role: 'Chef de Projet',
      company: 'EcoWater',
      avatar: '👩‍🔬',
      rating: 5,
      text: 'Excellent outil d\'analyse. Les rapports détaillés facilitent grandement la prise de décision.',
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f8fafc' }}>
      {/* Navigation */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          bgcolor: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
        }}
      >
        <Container maxWidth="xl">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  background: GRADIENTS.primary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '28px',
                }}
              >
                💧
              </Box>
              <Typography variant="h5" fontWeight={800}>
                AquaManager
              </Typography>
            </Box>

            <Stack direction="row" spacing={2} sx={{ display: { xs: 'none', md: 'flex' } }}>
              <Button
                color="inherit"
                onClick={() => window.scrollTo({ top: document.getElementById('features')?.offsetTop || 0, behavior: 'smooth' })}
                sx={{ fontWeight: 600, '&:hover': { color: 'primary.main' } }}
              >
                Fonctionnalités
              </Button>
              <Button
                color="inherit"
                onClick={() => navigate('/pricing')}
                sx={{ fontWeight: 600, '&:hover': { color: 'primary.main' } }}
              >
                Tarifs
              </Button>
              <Button
                color="inherit"
                onClick={() => navigate('/about')}
                sx={{ fontWeight: 600, '&:hover': { color: 'primary.main' } }}
              >
                À propos
              </Button>
              <Button variant="outlined" onClick={() => navigate('/login')}>
                Connexion
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/register')}
                sx={{ background: GRADIENTS.primary }}
              >
                Commencer Gratuitement
              </Button>
            </Stack>

            <IconButton sx={{ display: { xs: 'flex', md: 'none' } }}>
              <MenuIcon />
            </IconButton>
          </Box>
        </Container>
      </Box>

      {/* Hero Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
          backgroundSize: '400% 400%',
          animation: 'gradientShift 15s ease infinite',
          color: 'white',
          py: { xs: 8, md: 12 },
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated Floating Particles */}
        {[...Array(15)].map((_, i) => (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              width: { xs: 8, md: 12 },
              height: { xs: 8, md: 12 },
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.3)',
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `${i % 2 === 0 ? 'float' : 'floatSlow'} ${5 + Math.random() * 10}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
              backdropFilter: 'blur(2px)',
            }}
          />
        ))}

        {/* Gradient Orbs */}
        <Box
          sx={{
            position: 'absolute',
            width: 600,
            height: 600,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
            top: -200,
            right: -200,
            animation: 'pulse 8s ease-in-out infinite',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)',
            bottom: -100,
            left: -100,
            animation: 'pulse 10s ease-in-out infinite',
            animationDelay: '2s',
          }}
        />

        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6}>
              <Fade in timeout={800}>
                <Box sx={{ animation: 'fadeInUp 1s ease-out' }}>
                  <Chip
                    label="🚀 Nouvelle Version 2.0 Disponible"
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.25)',
                      backdropFilter: 'blur(10px)',
                      color: 'white',
                      fontWeight: 700,
                      mb: 3,
                      border: '1px solid rgba(255,255,255,0.3)',
                      animation: 'bounce 2s ease-in-out infinite',
                    }}
                  />
                  <Typography
                    variant="h2"
                    fontWeight={900}
                    gutterBottom
                    sx={{
                      fontSize: { xs: '2.5rem', md: '3.5rem' },
                      textShadow: '0 4px 20px rgba(0,0,0,0.3)',
                      lineHeight: 1.2,
                    }}
                  >
                    Gérez Vos Réservoirs d'Eau avec Intelligence
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      mb: 4,
                      opacity: 0.95,
                      lineHeight: 1.8,
                      textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                    }}
                  >
                    Plateforme professionnelle de monitoring et d'analyse en temps réel.
                    Optimisez votre consommation, prévenez les incidents et prenez les bonnes décisions.
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <Button
                      variant="contained"
                      size="large"
                      endIcon={<ArrowForward />}
                      onClick={() => navigate('/register')}
                      sx={{
                        bgcolor: 'white',
                        color: BRAND_COLORS.primary[600],
                        px: 4,
                        py: 1.5,
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          bgcolor: 'rgba(255,255,255,0.95)',
                          transform: 'translateY(-4px)',
                          boxShadow: '0 12px 48px rgba(0,0,0,0.3)',
                        },
                      }}
                    >
                      Démarrer Maintenant
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      startIcon={<PlayArrow />}
                      sx={{
                        borderColor: 'white',
                        borderWidth: 2,
                        color: 'white',
                        px: 4,
                        py: 1.5,
                        fontSize: '1.1rem',
                        fontWeight: 700,
                        backdropFilter: 'blur(10px)',
                        bgcolor: 'rgba(255,255,255,0.1)',
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          borderColor: 'white',
                          borderWidth: 2,
                          bgcolor: 'rgba(255,255,255,0.2)',
                          transform: 'translateY(-4px)',
                        },
                      }}
                    >
                      Voir la Démo
                    </Button>
                  </Stack>

                  {/* Stats */}
                  <Grid container spacing={3} sx={{ mt: 4 }}>
                    {stats.map((stat, index) => (
                      <Grid item xs={6} sm={3} key={index}>
                        <Grow in timeout={1000 + index * 200}>
                          <Box sx={{ animation: `fadeInUp 1s ease-out ${index * 0.1}s both` }}>
                            <Typography
                              variant="h4"
                              fontWeight={800}
                              sx={{
                                fontSize: '2rem',
                                textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                              }}
                            >
                              {stat.icon} {stat.value}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                              {stat.label}
                            </Typography>
                          </Box>
                        </Grow>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Fade>
            </Grid>

            <Grid item xs={12} md={6}>
              <Slide direction="left" in timeout={1000}>
                <Box
                  sx={{
                    position: 'relative',
                    animation: 'fadeInUp 1.2s ease-out 0.3s both',
                  }}
                >
                  {/* Creative Floating Device Mockup */}
                  <Box
                    sx={{
                      position: 'relative',
                      perspective: '1000px',
                      '&:hover .device': {
                        transform: 'rotateY(5deg) rotateX(-5deg) scale(1.02)',
                      },
                    }}
                  >
                    {/* Floating Rings */}
                    {[1, 2, 3].map((i) => (
                      <Box
                        key={i}
                        sx={{
                          position: 'absolute',
                          width: 300 + i * 50,
                          height: 300 + i * 50,
                          borderRadius: '50%',
                          border: '2px solid rgba(255,255,255,0.2)',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          animation: `pulse ${3 + i}s ease-in-out infinite`,
                          animationDelay: `${i * 0.3}s`,
                        }}
                      />
                    ))}

                    {/* Main Device */}
                    <Box
                      className="device"
                      sx={{
                        position: 'relative',
                        zIndex: 2,
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(30px)',
                        borderRadius: 6,
                        p: 3,
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        boxShadow: '0 30px 90px rgba(0,0,0,0.4)',
                        transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                      }}
                    >
                      {/* Animated Waves */}
                      <Box sx={{ position: 'relative', height: 300, overflow: 'hidden', borderRadius: 4 }}>
                        {[1, 2, 3].map((i) => (
                          <Box
                            key={i}
                            sx={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              height: `${30 + i * 20}%`,
                              background: `linear-gradient(180deg, transparent, rgba(102, 126, 234, ${0.3 - i * 0.08}))`,
                              borderRadius: '50% 50% 0 0',
                              animation: `floatSlow ${4 + i}s ease-in-out infinite`,
                              animationDelay: `${i * 0.5}s`,
                            }}
                          />
                        ))}

                        {/* Floating Stats */}
                        {[1, 2, 3].map((i) => (
                          <Box
                            key={i}
                            sx={{
                              position: 'absolute',
                              top: `${20 + i * 25}%`,
                              left: `${10 + i * 20}%`,
                              background: 'rgba(255, 255, 255, 0.9)',
                              backdropFilter: 'blur(10px)',
                              borderRadius: 3,
                              px: 3,
                              py: 1.5,
                              boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                              animation: `float ${3 + i * 0.5}s ease-in-out infinite`,
                              animationDelay: `${i * 0.2}s`,
                            }}
                          >
                            <Typography variant="h6" fontWeight={800} color="primary">
                              {i === 1 ? '95%' : i === 2 ? '24/7' : '1000+'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {i === 1 ? 'Efficacité' : i === 2 ? 'Support' : 'Utilisateurs'}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Slide>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="xl" sx={{ py: 10 }} id="features">
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Chip
            label="✨ Fonctionnalités"
            color="primary"
            sx={{
              mb: 2,
              fontWeight: 700,
              fontSize: '0.9rem',
              animation: 'scaleIn 0.6s ease-out',
            }}
          />
          <Typography
            variant="h3"
            fontWeight={800}
            gutterBottom
            sx={{ animation: 'fadeInUp 0.8s ease-out' }}
          >
            Tout ce dont vous avez besoin
          </Typography>
          <Typography
            variant="h6"
            color="text.secondary"
            sx={{
              maxWidth: 600,
              mx: 'auto',
              animation: 'fadeInUp 1s ease-out',
            }}
          >
            Des outils puissants pour une gestion optimale de vos ressources en eau
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} lg={4} key={index}>
              <Grow in timeout={600 + index * 100}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    borderRadius: 3,
                    border: '1px solid rgba(0,0,0,0.08)',
                    background: 'white',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 4,
                      background: feature.gradient,
                      transform: 'scaleX(0)',
                      transformOrigin: 'left',
                      transition: 'transform 0.3s ease',
                    },
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
                      borderColor: 'transparent',
                      '&::before': {
                        transform: 'scaleX(1)',
                      },
                      '& .feature-icon': {
                        transform: 'scale(1.05)',
                        boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                      },
                    },
                  }}
                >

                  <CardContent sx={{ p: 4 }}>
                    <Box
                      className="feature-icon"
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: 2.5,
                        background: feature.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        mb: 3,
                        boxShadow: '0 8px 16px rgba(0,0,0,0.1)',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography variant="h5" fontWeight={700} gutterBottom>
                      {feature.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                      {feature.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grow>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Testimonials / About Section */}
      <Box sx={{ bgcolor: 'white', py: 10 }} id="about">
        <Container maxWidth="xl">
          <Box sx={{ textAlign: 'center', mb: 8 }}>
            <Chip label="💬 Témoignages" color="primary" sx={{ mb: 2 }} />
            <Typography variant="h3" fontWeight={800} gutterBottom>
              Ils nous font confiance
            </Typography>
          </Box>

          <Grid container spacing={4}>
            {testimonials.map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 4,
                    borderRadius: 3,
                    border: '2px solid rgba(0,0,0,0.08)',
                    height: '100%',
                  }}
                >
                  <Stack direction="row" spacing={0.5} sx={{ mb: 2 }}>
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} sx={{ color: '#FFD700', fontSize: 20 }} />
                    ))}
                  </Stack>
                  <Typography variant="body1" sx={{ mb: 3, fontStyle: 'italic', lineHeight: 1.8 }}>
                    "{testimonial.text}"
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar sx={{ width: 56, height: 56, fontSize: '28px', bgcolor: GRADIENTS.primary }}>
                      {testimonial.avatar}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {testimonial.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {testimonial.role}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {testimonial.company}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA / Pricing Section */}
      <Box
        id="pricing"
        sx={{
          background: GRADIENTS.primary,
          color: 'white',
          py: 10,
        }}
      >
        <Container maxWidth="md" sx={{ textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={800} gutterBottom>
            Prêt à optimiser votre gestion de l'eau ?
          </Typography>
          <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
            Rejoignez des centaines d'entreprises qui font confiance à AquaManager
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/register')}
              sx={{
                bgcolor: 'white',
                color: BRAND_COLORS.primary[600],
                px: 6,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 700,
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.9)',
                },
              }}
            >
              Essai Gratuit 30 Jours
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/login')}
              sx={{
                borderColor: 'white',
                color: 'white',
                px: 6,
                py: 2,
                fontSize: '1.1rem',
                fontWeight: 700,
                '&:hover': {
                  borderColor: 'white',
                  bgcolor: 'rgba(255,255,255,0.1)',
                },
              }}
            >
              Se Connecter
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ bgcolor: '#1a1a2e', color: 'white', py: 6 }}>
        <Container maxWidth="xl">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Box sx={{ fontSize: '32px' }}>💧</Box>
                <Typography variant="h6" fontWeight={800}>
                  AquaManager
                </Typography>
              </Box>
              <Typography variant="body2" sx={{ opacity: 0.7 }}>
                La solution professionnelle pour la gestion intelligente de vos réservoirs d'eau.
              </Typography>
            </Grid>
            <Grid item xs={12} md={8}>
              <Grid container spacing={4}>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Produit
                  </Typography>
                  <Stack spacing={1}>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Fonctionnalités
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Tarifs
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Sécurité
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Entreprise
                  </Typography>
                  <Stack spacing={1}>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      À propos
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Blog
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Carrières
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Support
                  </Typography>
                  <Stack spacing={1}>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Documentation
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Contact
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      FAQ
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    Légal
                  </Typography>
                  <Stack spacing={1}>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Confidentialité
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      CGU
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.7, cursor: 'pointer', '&:hover': { opacity: 1 } }}>
                      Cookies
                    </Typography>
                  </Stack>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <Box sx={{ borderTop: '1px solid rgba(255,255,255,0.1)', mt: 6, pt: 4, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ opacity: 0.7 }}>
              © 2026 AquaManager. Tous droits réservés. Made with 💙 by AquaManager Team
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};
