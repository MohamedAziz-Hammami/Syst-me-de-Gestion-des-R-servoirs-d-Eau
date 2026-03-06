import React from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

interface StatCardProps {
    icon: React.ReactNode;
    title: string;
    value: string | number;
    gradient: string;
    subtitle?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ icon, title, value, gradient, subtitle }) => {
    return (
        <Card
            elevation={0}
            sx={{
                height: '100%',
                background: gradient,
                borderRadius: 3,
                border: '1px solid rgba(255,255,255,0.2)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                    transform: 'translateY(-4px) scale(1.02)',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
                },
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'radial-gradient(circle at top right, rgba(255,255,255,0.2), transparent 70%)',
                    pointerEvents: 'none',
                },
            }}
        >
            <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                    <Box
                        sx={{
                            width: 56,
                            height: 56,
                            borderRadius: 2,
                            background: 'rgba(255, 255, 255, 0.25)',
                            backdropFilter: 'blur(10px)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        }}
                    >
                        {icon}
                    </Box>
                </Box>
                <Typography
                    variant="h3"
                    fontWeight={800}
                    sx={{
                        color: 'white',
                        mb: 0.5,
                        textShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                >
                    {value}
                </Typography>
                <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{
                        color: 'rgba(255,255,255,0.95)',
                        mb: subtitle ? 0.5 : 0,
                    }}
                >
                    {title}
                </Typography>
                {subtitle && (
                    <Typography
                        variant="caption"
                        sx={{
                            color: 'rgba(255,255,255,0.8)',
                            display: 'block',
                        }}
                    >
                        {subtitle}
                    </Typography>
                )}
            </CardContent>
        </Card>
    );
};
