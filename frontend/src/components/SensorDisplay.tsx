import React from 'react';
import { Card, CardContent, Typography, Grid, Box, Chip } from '@mui/material';
import {
    Thermostat,
    WaterDrop,
    BubbleChart,
    ElectricBolt,
    Speed,
    Height,
    Percent
} from '@mui/icons-material';
import { SensorData, DeviceStatus } from '../types';

interface SensorDisplayProps {
    sensorData?: SensorData;
    deviceStatus?: DeviceStatus;
}

export const SensorDisplay: React.FC<SensorDisplayProps> = ({ sensorData, deviceStatus }) => {
    if (!sensorData) {
        return (
            <Card>
                <CardContent>
                    <Typography color="text.secondary">
                        Aucune donnée de capteur disponible
                    </Typography>
                </CardContent>
            </Card>
        );
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('fr-FR');
    };

    return (
        <Card>
            <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" component="div">
                        Données des Capteurs ESP32
                    </Typography>
                    {deviceStatus && (
                        <Box display="flex" gap={1}>
                            <Chip
                                label={`Pompe: ${deviceStatus.pump === 'on' ? 'ON' : 'OFF'}`}
                                color={deviceStatus.pump === 'on' ? 'success' : 'default'}
                                size="small"
                            />
                            <Chip
                                label={`Ventilateur: ${deviceStatus.fan === 'on' ? 'ON' : 'OFF'}`}
                                color={deviceStatus.fan === 'on' ? 'success' : 'default'}
                                size="small"
                            />
                        </Box>
                    )}
                </Box>

                <Grid container spacing={2}>
                    {/* Water Depth */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Height color="primary" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Profondeur d'eau
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.water_depth_cm.toFixed(1)} cm
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Water Level Percent */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Percent color="primary" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Niveau d'eau
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.water_level_percent.toFixed(0)}%
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Temperature */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Thermostat color="error" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Température
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.temperature.toFixed(1)}°C
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Humidity */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <WaterDrop color="info" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Humidité
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.humidity.toFixed(1)}%
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Gas Level */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <BubbleChart color="warning" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Niveau de gaz
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.gas_level.toFixed(1)}%
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Voltage */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <ElectricBolt color="warning" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Tension
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.voltage.toFixed(2)}V
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Current */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Speed color="secondary" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Courant
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.current.toFixed(2)}mA
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* Power */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <ElectricBolt color="success" />
                            <Box>
                                <Typography variant="body2" color="text.secondary">
                                    Puissance
                                </Typography>
                                <Typography variant="h6">
                                    {sensorData.power.toFixed(2)}mW
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>

                <Box mt={2}>
                    <Typography variant="caption" color="text.secondary">
                        Dernière mise à jour: {formatDate(sensorData.last_updated)}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
};
