import React, { useState, useEffect } from 'react';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    IconButton,
    Avatar,
    Typography,
    Divider,
    Badge,
    Tooltip,
    Paper,
    Stack,
    Chip,
    Menu,
    MenuItem,
    AppBar,
    Toolbar,
    alpha,
    useTheme,
} from '@mui/material';
import {
    WaterDrop,
    Assessment,
    Notifications,
    Settings,
    Logout,
    Menu as MenuIcon,
    ChevronLeft,
    Person,
    ShowChart,
    Home,
    MoreVert,
    AccountCircle,
    Dashboard,
    Insights,
    TrendingUp,
    SmartToy,
    Description,
    Timeline,
    Speed,
    CloudDownload,
    Lightbulb,
    AutoGraph,
    WaterDropOutlined,
    Close,
    Warning,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { GRADIENTS, BRAND_COLORS } from '../../constants/colors';
import { authApi, reservoirApi } from '../../services/api';
import type { Reservoir } from '../../types';
import { EmployeeManagement } from '../EmployeeManagement';

const DRAWER_WIDTH = 300;

interface DashboardLayoutProps {
    children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();
    const [open, setOpen] = useState(true);
    const [showEmployeePanel, setShowEmployeePanel] = useState(false);
    const [reservoirs, setReservoirs] = useState<Reservoir[]>([]);
    const [user, setUser] = useState<any>(null);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    useEffect(() => {
        loadReservoirs();
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const userData = await authApi.getCurrentUser();
            setUser(userData);
        } catch (error) {
            console.error('Error loading user:', error);
        }
    };

    const loadReservoirs = async () => {
        try {
            const data = await reservoirApi.getAll();
            setReservoirs(data);
        } catch (error) {
            console.error('Error loading reservoirs:', error);
        }
    };

    const criticalCount = reservoirs.filter(r => {
        const pct = (r.niveau_actuel / r.capacite_max) * 100;
        const maxPct = (r.seuil_max / r.capacite_max) * 100;
        return pct >= maxPct;
    }).length;

    const warningCount = reservoirs.filter(r => {
        const pct = (r.niveau_actuel / r.capacite_max) * 100;
        const minPct = (r.seuil_min / r.capacite_max) * 100;
        const maxPct = (r.seuil_max / r.capacite_max) * 100;
        return pct <= minPct && pct < maxPct;
    }).length;

    const totalNotifications = criticalCount + warningCount;

    // Premium menu items with creative features
    const menuItems = [
        {
            text: 'Vue d\'ensemble',
            icon: <Dashboard />,
            path: '/dashboard/overview',
            color: '#667eea',
            gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        },
        {
            text: 'Réservoirs',
            icon: <WaterDropOutlined />,
            path: '/dashboard',
            color: '#06b6d4',
            gradient: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
        },
        {
            text: 'Analyse Temps Réel',
            icon: <Speed />,
            path: '/dashboard/realtime',
            color: '#10b981',
            gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            badge: 'LIVE',
        },
        {
            text: 'Statistiques',
            icon: <Assessment />,
            path: '/dashboard/statistics',
            color: '#8b5cf6',
            gradient: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        },
        {
            text: 'Graphiques Avancés',
            icon: <AutoGraph />,
            path: '/dashboard/charts',
            color: '#f59e0b',
            gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        },
        {
            text: 'Utilisateurs Actifs',
            icon: <Person />,
            path: '/dashboard/employees',
            color: '#ec4899',
            gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
            badge: 'ADMIN',
        },
        {
            text: 'Assistant IA',
            icon: <SmartToy />,
            path: '/dashboard/analyse',
            color: '#6366f1',
            gradient: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
            badge: 'NEW',
        },
        {
            text: 'Rapports',
            icon: <Description />,
            path: '/dashboard/reports',
            color: '#14b8a6',
            gradient: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
        },
        {
            text: 'Insights & Tendances',
            icon: <Lightbulb />,
            path: '/dashboard/insights',
            color: '#f97316',
            gradient: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
            badge: 'PRO',
        },
        {
            text: 'Historique Activités',
            icon: <Timeline />,
            path: '/dashboard/historique-activites',
            color: '#64748b',
            gradient: 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
        },
        {
            text: 'Urgences Techniques',
            icon: <Warning />,
            path: '/dashboard/urgences-techniques',
            color: '#ef4444',
            gradient: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            badgeCount: 0, // Will be updated dynamically
        },
    ];

    const handleDrawerToggle = () => {
        setOpen(!open);
    };

    const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = async () => {
        try {
            await authApi.logout();
            navigate('/login');
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    const isActive = (path: string) => {
        return location.pathname === path;
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
            {/* Premium AppBar */}
            <AppBar
                position="fixed"
                elevation={0}
                sx={{
                    zIndex: theme.zIndex.drawer + 1,
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                    borderBottom: '1px solid #e2e8f0',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <Toolbar sx={{ justifyContent: 'space-between' }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                        <IconButton
                            onClick={handleDrawerToggle}
                            sx={{
                                color: 'text.primary',
                                bgcolor: alpha('#667eea', 0.08),
                                '&:hover': {
                                    bgcolor: alpha('#667eea', 0.15),
                                },
                            }}
                        >
                            {open ? <ChevronLeft /> : <MenuIcon />}
                        </IconButton>

                        <Box
                            sx={{
                                width: 40,
                                height: 40,
                                borderRadius: 2,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: `0 4px 14px ${alpha('#667eea', 0.3)}`,
                            }}
                        >
                            <WaterDrop sx={{ color: 'white', fontSize: 24 }} />
                        </Box>

                        <Typography variant="h6" fontWeight={700} color="text.primary">
                            AquaFlow
                        </Typography>
                    </Stack>

                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Tooltip title="Notifications" arrow>
                            <IconButton
                                sx={{
                                    color: 'text.secondary',
                                    '&:hover': { bgcolor: alpha('#667eea', 0.08) },
                                }}
                            >
                                <Badge badgeContent={totalNotifications} color="error">
                                    <Notifications />
                                </Badge>
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Paramètres" arrow>
                            <IconButton
                                onClick={() => navigate('/dashboard/settings')}
                                sx={{
                                    color: 'text.secondary',
                                    '&:hover': { bgcolor: alpha('#667eea', 0.08) },
                                }}
                            >
                                <Settings />
                            </IconButton>
                        </Tooltip>

                        <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

                        <Tooltip title="Profil" arrow>
                            <IconButton onClick={handleMenuClick}>
                                <Avatar
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                        fontSize: '0.875rem',
                                        fontWeight: 600,
                                    }}
                                >
                                    {user?.email?.[0]?.toUpperCase() || 'U'}
                                </Avatar>
                            </IconButton>
                        </Tooltip>

                        <Menu
                            anchorEl={anchorEl}
                            open={Boolean(anchorEl)}
                            onClose={handleMenuClose}
                            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                        >
                            <MenuItem onClick={() => { navigate('/dashboard/profile'); handleMenuClose(); }}>
                                <ListItemIcon><Person fontSize="small" /></ListItemIcon>
                                <ListItemText>Mon Profil</ListItemText>
                            </MenuItem>
                            <MenuItem onClick={() => { navigate('/dashboard/settings'); handleMenuClose(); }}>
                                <ListItemIcon><Settings fontSize="small" /></ListItemIcon>
                                <ListItemText>Paramètres</ListItemText>
                            </MenuItem>
                            <Divider />
                            <MenuItem onClick={handleLogout}>
                                <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                                <ListItemText>Déconnexion</ListItemText>
                            </MenuItem>
                        </Menu>
                    </Stack>
                </Toolbar>
            </AppBar>

            {/* Premium Sidebar */}
            <Drawer
                variant="permanent"
                open={open}
                sx={{
                    width: open ? DRAWER_WIDTH : 72,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: open ? DRAWER_WIDTH : 72,
                        boxSizing: 'border-box',
                        border: 'none',
                        background: 'linear-gradient(180deg, #ffffff 0%, #fafbfc 100%)',
                        borderRight: '1px solid #e2e8f0',
                        transition: theme.transitions.create('width', {
                            easing: theme.transitions.easing.sharp,
                            duration: theme.transitions.duration.enteringScreen,
                        }),
                        overflowX: 'hidden',
                    },
                }}
            >
                <Toolbar />

                <Box sx={{ p: 2, pt: 3 }}>
                    <List sx={{ px: 0 }}>
                        {menuItems.map((item: any, index) => {
                            const active = item.path && isActive(item.path);

                            return (
                                <ListItem key={index} disablePadding sx={{ mb: 0.5 }}>
                                    <Tooltip title={!open ? item.text : ''} placement="right" arrow>
                                        <ListItemButton
                                            onClick={() => item.onClick ? item.onClick() : navigate(item.path)}
                                            sx={{
                                                borderRadius: 2,
                                                mb: 0.5,
                                                position: 'relative',
                                                overflow: 'hidden',
                                                '&::before': active ? {
                                                    content: '""',
                                                    position: 'absolute',
                                                    left: 0,
                                                    top: 0,
                                                    bottom: 0,
                                                    width: 4,
                                                    background: item.gradient,
                                                    borderRadius: '0 4px 4px 0',
                                                } : {},
                                                bgcolor: active ? alpha(item.color, 0.08) : 'transparent',
                                                '&:hover': {
                                                    bgcolor: active ? alpha(item.color, 0.12) : alpha(item.color, 0.06),
                                                },
                                                transition: 'all 0.2s',
                                            }}
                                        >
                                            <ListItemIcon
                                                sx={{
                                                    minWidth: 40,
                                                    color: active ? item.color : 'text.secondary',
                                                    '& svg': {
                                                        fontSize: 22,
                                                    },
                                                }}
                                            >
                                                {item.icon}
                                            </ListItemIcon>

                                            {open && (
                                                <>
                                                    <ListItemText
                                                        primary={item.text}
                                                        primaryTypographyProps={{
                                                            fontSize: '0.875rem',
                                                            fontWeight: active ? 600 : 500,
                                                            color: active ? item.color : 'text.primary',
                                                        }}
                                                    />

                                                    {item.badge && (
                                                        <Chip
                                                            label={item.badge}
                                                            size="small"
                                                            sx={{
                                                                height: 20,
                                                                fontSize: '0.65rem',
                                                                fontWeight: 700,
                                                                background: item.gradient,
                                                                color: 'white',
                                                                border: 'none',
                                                            }}
                                                        />
                                                    )}
                                                </>
                                            )}
                                        </ListItemButton>
                                    </Tooltip>
                                </ListItem>
                            );
                        })}
                    </List>

                    {open && (
                        <Paper
                            sx={{
                                mt: 3,
                                p: 2.5,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: 3,
                                color: 'white',
                                position: 'relative',
                                overflow: 'hidden',
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    top: -50,
                                    right: -50,
                                    width: 150,
                                    height: 150,
                                    borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.1)',
                                },
                            }}
                        >
                            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                💡 Conseil du Jour
                            </Typography>
                            <Typography variant="caption" sx={{ opacity: 0.9, lineHeight: 1.5 }}>
                                Utilisez l'Assistant IA pour des analyses prédictives avancées de vos réservoirs.
                            </Typography>
                        </Paper>
                    )}
                </Box>
            </Drawer>

            {/* Main Content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    bgcolor: '#f8fafc',
                    minHeight: '100vh',
                }}
            >
                <Toolbar />
                {children}
            </Box>
        </Box>
    );
};
