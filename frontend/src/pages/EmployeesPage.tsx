import React from 'react';
import { Box, Container, Typography, Paper, Grid } from '@mui/material';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { EmployeeManagement } from '../components/EmployeeManagement';

export const EmployeesPage: React.FC = () => {
    return (
        <DashboardLayout>
            <Container maxWidth="xl" sx={{ py: 4 }}>
                <Box sx={{ mb: 4, textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                        Gestion des Employés
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Gérez vos employés - Ajoutez, modifiez et supprimez des comptes
                    </Typography>
                </Box>

                <Grid container justifyContent="center">
                    <Grid item xs={12} lg={10} xl={8}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                border: '1px solid #e2e8f0',
                                borderRadius: 2,
                                minHeight: '70vh',
                            }}
                        >
                            <EmployeeManagement />
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
        </DashboardLayout>
    );
};
