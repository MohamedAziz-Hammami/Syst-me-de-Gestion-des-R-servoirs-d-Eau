import React from 'react';
import { Card, CardProps } from '@mui/material';

interface GradientCardProps extends CardProps {
    gradient?: string;
    hoverEffect?: boolean;
    children: React.ReactNode;
}

export const GradientCard: React.FC<GradientCardProps> = ({
    gradient,
    hoverEffect = true,
    children,
    sx,
    ...props
}) => {
    return (
        <Card
            elevation={0}
            {...props}
            sx={{
                background: gradient || 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(20px)',
                borderRadius: 4,
                border: '1px solid rgba(0, 0, 0, 0.05)',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                ...(hoverEffect && {
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
                    },
                }),
                ...sx,
            }}
        >
            {children}
        </Card>
    );
};
