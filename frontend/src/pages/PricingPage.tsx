import React, { useState } from 'react';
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
    Switch,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    alpha,
} from '@mui/material';
import {
    CheckCircle,
    Star,
    ArrowForward,
    Close,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { GRADIENTS } from '../constants/colors';

export const PricingPage: React.FC = () => {
    const navigate = useNavigate();
    const [isYearly, setIsYearly] = useState(false);

    const plans = [
        {
            name: 'Starter',
            price: { monthly: 0, yearly: 0 },
            description: 'Parfait pour découvrir',
            features: [
                { text: '1 Réservoir', included: true },
                { text: 'Monitoring en temps réel', included: true },
                { text: 'Alertes basiques', included: true },
                { text: 'Rapports mensuels', included: true },
                { text: 'Support email', included: true },
                { text: 'Analyses IA', included: false },
                { text: 'API Access', included: false },
            ],
            gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            popular: false,
        },
        {
            name: 'Professional',
            price: { monthly: 49, yearly: 470 },
            description: 'Pour les professionnels',
            features: [
                { text: 'Jusqu\'à 10 Réservoirs', included: true },
                { text: 'Monitoring avancé', included: true },
                { text: 'Alertes intelligentes', included: true },
                { text: 'Rapports personnalisés', included: true },
                { text: 'Support prioritaire 24/7', included: true },
                { text: 'Analyses IA complètes', included: true },
                { text: 'API Access', included: true },
            ],
            gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            popular: true,
        },
        {
            name: 'Enterprise',
            price: { monthly: 'Custom', yearly: 'Custom' },
            description: 'Solutions sur mesure',
            features: [
                { text: 'Réservoirs illimités', included: true },
                { text: 'Infrastructure dédiée', included: true },
                { text: 'Alertes personnalisées', included: true },
                { text: 'Rapports sur mesure', included: true },
                { text: 'Support dédié 24/7', included: true },
                { text: 'IA personnalisée', included: true },
                { text: 'API illimitée', included: true },
            ],
            gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            popular: false,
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
                    py: 10,
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                    <Chip
                        label="💰 Tarifs Transparents"
                        sx={{
                            bgcolor: 'rgba(255,255,255,0.2)',
                            color: 'white',
                            fontWeight: 700,
                            mb: 3,
                        }}
                    />
                    <Typography variant="h2" fontWeight={900} gutterBottom>
                        Choisissez Votre Plan
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 4, opacity: 0.9, maxWidth: 600, mx: 'auto' }}>
                        Des tarifs simples et transparents. Pas de frais cachés. Annulez à tout moment.
                    </Typography>

                    {/* Toggle */}
                    <Stack direction="row" spacing={2} alignItems="center" justifyContent="center" sx={{ mb: 4 }}>
                        <Typography fontWeight={!isYearly ? 700 : 400}>Mensuel</Typography>
                        <Switch
                            checked={isYearly}
                            onChange={(e) => setIsYearly(e.target.checked)}
                            sx={{
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                    color: 'white',
                                },
                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                    backgroundColor: 'white',
                                },
                            }}
                        />
                        <Typography fontWeight={isYearly ? 700 : 400}>
                            Annuel <Chip label="-20%" size="small" sx={{ bgcolor: '#10b981', color: 'white', ml: 1 }} />
                        </Typography>
                    </Stack>
                </Container>
            </Box>

            {/* Pricing Cards */}
            <Container maxWidth="xl" sx={{ mt: -6, pb: 10, position: 'relative', zIndex: 2 }}>
                <Grid container spacing={4}>
                    {plans.map((plan, index) => (
                        <Grid item xs={12} md={4} key={index}>
                            <Card
                                elevation={0}
                                sx={{
                                    height: '100%',
                                    borderRadius: 3,
                                    position: 'relative',
                                    border: plan.popular ? '2px solid #667eea' : '1px solid rgba(0,0,0,0.08)',
                                    transform: plan.popular ? 'scale(1.03)' : 'scale(1)',
                                    transition: 'all 0.3s ease',
                                    background: 'white',
                                    overflow: 'hidden',
                                    '&:hover': {
                                        transform: plan.popular ? 'scale(1.05)' : 'scale(1.02)',
                                        boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                                    },
                                }}
                            >
                                {plan.popular && (
                                    <Chip
                                        icon={<Star sx={{ color: 'white !important', fontSize: 16 }} />}
                                        label="PLUS POPULAIRE"
                                        size="small"
                                        sx={{
                                            position: 'absolute',
                                            top: 16,
                                            right: 16,
                                            background: GRADIENTS.primary,
                                            color: 'white',
                                            fontWeight: 700,
                                            fontSize: '0.7rem',
                                            zIndex: 10,
                                        }}
                                    />
                                )}

                                <Box
                                    sx={{
                                        height: 4,
                                        background: plan.gradient,
                                    }}
                                />

                                <CardContent sx={{ p: 3 }}>
                                    <Typography variant="h5" fontWeight={800} gutterBottom sx={{ mb: 0.5 }}>
                                        {plan.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, minHeight: 36, lineHeight: 1.5 }}>
                                        {plan.description}
                                    </Typography>

                                    <Box sx={{ mb: 2.5, py: 2, borderTop: '1px solid rgba(0,0,0,0.06)', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                                        {typeof plan.price.monthly === 'number' ? (
                                            <Box sx={{ textAlign: 'center' }}>
                                                <Typography variant="h3" fontWeight={900} component="div" sx={{ mb: 0.5 }}>
                                                    {isYearly ? plan.price.yearly : plan.price.monthly}€
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                                                    par {isYearly ? 'an' : 'mois'}
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <Typography variant="h3" fontWeight={900} sx={{ textAlign: 'center' }}>
                                                {plan.price.monthly}
                                            </Typography>
                                        )}
                                    </Box>

                                    <Button
                                        variant={plan.popular ? 'contained' : 'outlined'}
                                        fullWidth
                                        size="large"
                                        endIcon={<ArrowForward />}
                                        onClick={() => navigate('/register')}
                                        sx={{
                                            mb: 2.5,
                                            py: 1.3,
                                            fontWeight: 700,
                                            fontSize: '0.9rem',
                                            borderRadius: 2,
                                            background: plan.popular ? plan.gradient : undefined,
                                            borderColor: plan.popular ? undefined : '#667eea',
                                            borderWidth: 2,
                                            '&:hover': {
                                                borderWidth: 2,
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 16px rgba(0,0,0,0.15)',
                                            },
                                        }}
                                    >
                                        {plan.name === 'Enterprise' ? 'Nous Contacter' : 'Commencer'}
                                    </Button>

                                    <List dense sx={{ '& .MuiListItem-root': { py: 1 } }}>
                                        {plan.features.map((feature, idx) => (
                                            <ListItem key={idx} sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 32 }}>
                                                    {feature.included ? (
                                                        <CheckCircle sx={{ color: '#10b981', fontSize: 22 }} />
                                                    ) : (
                                                        <Close sx={{ color: '#e2e8f0', fontSize: 22 }} />
                                                    )}
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={feature.text}
                                                    primaryTypographyProps={{
                                                        fontSize: '0.95rem',
                                                        fontWeight: feature.included ? 500 : 400,
                                                        color: feature.included ? 'text.primary' : 'text.disabled',
                                                    }}
                                                />
                                            </ListItem>
                                        ))}
                                    </List>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            </Container>

            {/* FAQ Section */}
            <Box sx={{ bgcolor: 'white', py: 10 }}>
                <Container maxWidth="md">
                    <Typography variant="h3" fontWeight={800} textAlign="center" gutterBottom>
                        Questions Fréquentes
                    </Typography>
                    <Typography variant="h6" color="text.secondary" textAlign="center" sx={{ mb: 6 }}>
                        Tout ce que vous devez savoir
                    </Typography>

                    <Stack spacing={3}>
                        {[
                            {
                                q: 'Puis-je changer de plan à tout moment ?',
                                a: 'Oui, vous pouvez upgrader ou downgrader votre plan à tout moment.',
                            },
                            {
                                q: 'Y a-t-il un engagement ?',
                                a: 'Non, aucun engagement. Vous pouvez annuler à tout moment.',
                            },
                            {
                                q: 'Quels moyens de paiement acceptez-vous ?',
                                a: 'Nous acceptons toutes les cartes bancaires et virements SEPA.',
                            },
                        ].map((faq, index) => (
                            <Box
                                key={index}
                                sx={{
                                    p: 3,
                                    borderRadius: 2,
                                    border: '1px solid rgba(0,0,0,0.08)',
                                    '&:hover': {
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                    },
                                }}
                            >
                                <Typography variant="h6" fontWeight={700} gutterBottom>
                                    {faq.q}
                                </Typography>
                                <Typography color="text.secondary">{faq.a}</Typography>
                            </Box>
                        ))}
                    </Stack>
                </Container>
            </Box>
        </Box>
    );
};
