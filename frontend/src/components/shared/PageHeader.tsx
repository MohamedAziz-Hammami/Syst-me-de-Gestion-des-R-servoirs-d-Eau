import React from 'react';
import { Box, Container, Typography, IconButton, Breadcrumbs, Link, Stack } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';

interface BreadcrumbItem {
    label: string;
    path?: string;
}

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    breadcrumbs?: BreadcrumbItem[];
    actions?: React.ReactNode;
    showBackButton?: boolean;
    backPath?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    breadcrumbs,
    actions,
    showBackButton = false,
    backPath = '/',
}) => {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                bgcolor: 'white',
                borderBottom: '1px solid rgba(0,0,0,0.05)',
                position: 'sticky',
                top: 0,
                zIndex: 1000,
                backdropFilter: 'blur(20px)',
            }}
        >
            <Container maxWidth="xl">
                <Box sx={{ py: 2 }}>
                    {breadcrumbs && breadcrumbs.length > 0 && (
                        <Breadcrumbs sx={{ mb: 2 }}>
                            {breadcrumbs.map((crumb, index) => {
                                const isLast = index === breadcrumbs.length - 1;
                                return isLast ? (
                                    <Typography key={index} color="text.primary" fontWeight={600}>
                                        {crumb.label}
                                    </Typography>
                                ) : (
                                    <Link
                                        key={index}
                                        component={RouterLink}
                                        to={crumb.path || '/'}
                                        underline="hover"
                                        color="inherit"
                                        sx={{ fontWeight: 500 }}
                                    >
                                        {crumb.label}
                                    </Link>
                                );
                            })}
                        </Breadcrumbs>
                    )}
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 2,
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {showBackButton && (
                                <IconButton
                                    onClick={() => navigate(backPath)}
                                    sx={{
                                        bgcolor: 'rgba(102, 126, 234, 0.1)',
                                        '&:hover': {
                                            bgcolor: 'rgba(102, 126, 234, 0.2)',
                                        },
                                    }}
                                >
                                    <ArrowBack />
                                </IconButton>
                            )}
                            <Box>
                                <Typography variant="h4" fontWeight={700}>
                                    {title}
                                </Typography>
                                {subtitle && (
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                        {subtitle}
                                    </Typography>
                                )}
                            </Box>
                        </Box>
                        {actions && <Stack direction="row" spacing={1}>{actions}</Stack>}
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};
