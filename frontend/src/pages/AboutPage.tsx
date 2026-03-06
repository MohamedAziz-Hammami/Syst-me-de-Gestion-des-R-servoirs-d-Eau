import React from 'react';
import {
    Box,
    Container,
    Typography,
    Button,
    Grid,
    Card,
    CardContent,
    Stack,
    Chip,
    Avatar,
} from '@mui/material';
import {
    WaterDrop,
    Security,
    Speed,
    EmojiEvents,
    ArrowForward,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { GRADIENTS } from '../constants/colors';

export const AboutPage: React.FC = () => {
    const navigate = useNavigate();

    const values = [
        {
            icon: <WaterDrop sx={{ fontSize: 48 }} />,
            title: 'Innovation',
            description: 'Nous utilisons les dernières technologies pour offrir les meilleures solutions',
            gradient: GRADIENTS.primary,
        },
        {
            icon: <Security sx={{ fontSize: 48 }} />,
            title: 'Fiabilité',
            description: 'Votre confiance est notre priorité. Disponibilité 99.9% garantie',
            gradient: GRADIENTS.error,
        },
        {
            icon: <Speed sx={{ fontSize: 48 }} />,
            title: 'Performance',
            description: 'Des systèmes ultra-rapides pour une réactivité maximale',
            gradient: GRADIENTS.info,
        },
        {
            icon: <EmojiEvents sx={{ fontSize: 48 }} />,
            title: 'Excellence',
            description: 'Nous visons l\'excellence dans tout ce que nous faisons',
            gradient: GRADIENTS.success,
        },
    ];

    const stats = [
        { value: '1000+', label: 'Clients Satisfaits' },
        { value: '5000+', label: 'Réservoirs Monitorés' },
        { value: '99.9%', label: 'Disponibilité' },
        { value: '24/7', label: 'Support' },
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
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, cursor: 'pointer' }} onClick={() => navigate('/')}>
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

                        <Stack direction="row" spacing={2}>
                            <Button onClick={() => navigate('/')}>Accueil</Button>
                            <Button onClick={() => navigate('/login')}>Connexion</Button>
                            <Button variant="contained" onClick={() => navigate('/register')} sx={{ background: GRADIENTS.primary }}>
                                Commencer
                            </Button>
                        </Stack>
                    </Box>
                </Container>
            </Box>

            {/* Hero */}
            <Box
                sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    py: 12,
                }}
            >
                <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
                    <Chip
                        label="🌊 À Propos"
                        sx={{
                            bgcolor: 'rgba(255,255,255,0.2)',
                            color: 'white',
                            fontWeight: 700,
                            mb: 3,
                        }}
                    />
                    <Typography variant="h2" fontWeight={900} gutterBottom>
                        Notre Mission
                    </Typography>
                    <Typography variant="h5" sx={{ mb: 4, opacity: 0.9, maxWidth: 800, mx: 'auto' }}>
                        Révolutionner la gestion de l'eau grâce à l'intelligence artificielle
                        et des technologies de pointe pour un avenir durable.
                    </Typography>
                </Container>
            </Box>

            {/* Stats */}
            <Container maxWidth="xl" sx={{ mt: -6, mb: 10, position: 'relative', zIndex: 2 }}>
                <Grid container spacing={3}>
                    {stats.map((stat, index) => (
                        <Grid item xs={6} md={3} key={index}>
                            <Card
                                elevation={4}
                                sx={{
                                    textAlign: 'center',
                                    p: 4,
                                    borderRadius: 4,
                                    transition: 'all 0.3s',
                                    '&:hover': {
                                        transform: 'translateY(-8px)',
                                        boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                                    },
                                }}
                            >
                                <Typography variant="h3" fontWeight={900} color="primary" gutterBottom>
                                    {stat.value}
                                </Typography>
                                <Typography variant="body1" color="text.secondary" fontWeight={600}>
                                    {stat.label}
                                </Typography>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            {/* Story */}
            <Container maxWidth="lg" sx={{ py: 10 }}>
                <Grid container spacing={6} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <Typography variant="h3" fontWeight={800} gutterBottom>
                            Notre Histoire
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8 }}>
                            Fondée en 2020, AquaManager est née d'une vision simple : rendre la gestion de l'eau
                            plus intelligente, plus efficace et plus accessible à tous.
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8 }}>
                            Aujourd'hui, nous sommes fiers de servir plus de 1000 clients à travers le monde,
                            en les aidant à optimiser leur consommation d'eau et à prévenir les incidents critiques.
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                            Notre équipe d'experts travaille sans relâche pour développer des solutions innovantes
                            qui répondent aux défis de demain.
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Box
                            sx={{
                                width: '100%',
                                height: 400,
                                borderRadius: 4,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '120px',
                            }}
                        >
                            💧
                        </Box>
                    </Grid>
                </Grid>
            </Container>

            {/* Values */}
            <Box sx={{ bgcolor: 'white', py: 10 }}>
                <Container maxWidth="xl">
                    <Typography variant="h3" fontWeight={800} textAlign="center" gutterBottom>
                        Nos Valeurs
                    </Typography>
                    <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 6 }}>
                        Ce qui nous guide au quotidien
                    </Typography>

                    <Grid container spacing={4}>
                        {values.map((value, index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <Card
                                    elevation={0}
                                    sx={{
                                        height: '100%',
                                        borderRadius: 4,
                                        border: '2px solid rgba(0,0,0,0.08)',
                                        transition: 'all 0.3s',
                                        '&:hover': {
                                            transform: 'translateY(-8px)',
                                            boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                                            borderColor: 'primary.main',
                                        },
                                    }}
                                >
                                    <Box
                                        sx={{
                                            height: 6,
                                            background: value.gradient,
                                        }}
                                    />
                                    <CardContent sx={{ p: 4, textAlign: 'center' }}>
                                        <Box
                                            sx={{
                                                width: 90,
                                                height: 90,
                                                borderRadius: 3,
                                                background: value.gradient,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'white',
                                                mx: 'auto',
                                                mb: 3,
                                            }}
                                        >
                                            {value.icon}
                                        </Box>
                                        <Typography variant="h5" fontWeight={700} gutterBottom>
                                            {value.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.8 }}>
                                            {value.description}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>

            {/* CTA */}
            <Box
                sx={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    py: 10,
                }}
            >
                <Container maxWidth="md" sx={{ textAlign: 'center' }}>
                    <Typography variant="h3" fontWeight={800} gutterBottom>
                        Rejoignez-nous
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
                        Faites partie de la révolution de la gestion intelligente de l'eau
                    </Typography>
                    <Button
                        variant="contained"
                        size="large"
                        endIcon={<ArrowForward />}
                        onClick={() => navigate('/register')}
                        sx={{
                            bgcolor: 'white',
                            color: '#667eea',
                            px: 6,
                            py: 2,
                            fontSize: '1.1rem',
                            fontWeight: 700,
                            '&:hover': {
                                bgcolor: 'rgba(255,255,255,0.9)',
                            },
                        }}
                    >
                        Commencer Gratuitement
                    </Button>
                </Container>
            </Box>
        </Box>
    );
};
