import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Paper,
    TextField,
    IconButton,
    Typography,
    Stack,
    Avatar,
    CircularProgress,
    Fade,
    Tooltip,
    Divider,
    Zoom,
    alpha,
} from '@mui/material';
import {
    Send,
    Person,
    Refresh,
    WaterDrop,
    Waves,
    Home,
    FiberManualRecord,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { chatbotApi } from '../services/chatbotApi';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
    type?: string;
    data?: any;
}

export const ChatbotPage: React.FC = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [typing, setTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        sendInitialGreeting();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const sendInitialGreeting = async () => {
        setTyping(true);
        try {
            const response = await chatbotApi.sendMessage('bonjour');
            setTimeout(() => {
                setMessages([{
                    id: Date.now().toString(),
                    text: response.response,
                    sender: 'bot',
                    timestamp: new Date(),
                    type: response.type
                }]);
                setTyping(false);
            }, 800);
        } catch (error) {
            console.error('Error sending greeting:', error);
            setTyping(false);
        }
    };

    const handleSend = async (message?: string) => {
        const textToSend = message || input.trim();
        if (!textToSend) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            text: textToSend,
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);
        setTyping(true);

        try {
            const response = await chatbotApi.sendMessage(textToSend);

            setTimeout(() => {
                const botMessage: Message = {
                    id: (Date.now() + 1).toString(),
                    text: response.response,
                    sender: 'bot',
                    timestamp: new Date(),
                    type: response.type,
                    data: response.data
                };

                setMessages(prev => [...prev, botMessage]);
                setTyping(false);
                setLoading(false);
            }, 1000);
        } catch (error) {
            console.error('Error sending message:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: "❌ Une erreur s'est produite. Veuillez réessayer.",
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
            setTyping(false);
            setLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const renderMessage = (message: Message) => {
        const isBot = message.sender === 'bot';

        return (
            <Zoom in key={message.id} style={{ transitionDelay: '50ms' }}>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: isBot ? 'flex-start' : 'flex-end',
                        mb: 3,
                        px: 2,
                    }}
                >
                    {isBot && (
                        <Avatar
                            sx={{
                                width: 42,
                                height: 42,
                                mr: 2,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                boxShadow: `0 4px 14px ${alpha('#667eea', 0.3)}`,
                                border: '2px solid #ffffff',
                            }}
                        >
                            <WaterDrop sx={{ fontSize: 22, color: 'white' }} />
                        </Avatar>
                    )}

                    <Box sx={{ maxWidth: '65%', display: 'flex', flexDirection: 'column' }}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2.5,
                                background: isBot
                                    ? '#ffffff'
                                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: isBot ? '#2d3748' : '#ffffff',
                                borderRadius: 4,
                                border: isBot ? '1px solid #e2e8f0' : 'none',
                                boxShadow: isBot
                                    ? '0 2px 12px rgba(0,0,0,0.06)'
                                    : `0 4px 16px ${alpha('#667eea', 0.3)}`,
                                position: 'relative',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                '&:hover': {
                                    transform: 'translateY(-1px)',
                                    boxShadow: isBot
                                        ? '0 4px 16px rgba(0,0,0,0.1)'
                                        : `0 6px 20px ${alpha('#667eea', 0.4)}`,
                                },
                                '&::before': isBot ? {
                                    content: '""',
                                    position: 'absolute',
                                    left: -8,
                                    top: 12,
                                    width: 0,
                                    height: 0,
                                    borderTop: '8px solid transparent',
                                    borderBottom: '8px solid transparent',
                                    borderRight: '8px solid #ffffff',
                                } : {},
                                '&::after': !isBot ? {
                                    content: '""',
                                    position: 'absolute',
                                    right: -8,
                                    top: 12,
                                    width: 0,
                                    height: 0,
                                    borderTop: '8px solid transparent',
                                    borderBottom: '8px solid transparent',
                                    borderLeft: '8px solid #667eea',
                                } : {},
                            }}
                        >
                            <Typography
                                variant="body1"
                                sx={{
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    lineHeight: 1.7,
                                    fontSize: '0.9375rem',
                                    fontWeight: isBot ? 400 : 500,
                                    letterSpacing: '0.01em',
                                }}
                            >
                                {message.text}
                            </Typography>
                        </Paper>

                        <Typography
                            variant="caption"
                            sx={{
                                mt: 0.75,
                                ml: isBot ? 0.5 : 'auto',
                                mr: isBot ? 'auto' : 0.5,
                                color: 'text.secondary',
                                fontSize: '0.7rem',
                                opacity: 0.6,
                                fontWeight: 500,
                            }}
                        >
                            {message.timestamp.toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </Typography>
                    </Box>

                    {!isBot && (
                        <Avatar
                            sx={{
                                width: 42,
                                height: 42,
                                ml: 2,
                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                boxShadow: `0 4px 14px ${alpha('#f5576c', 0.3)}`,
                                border: '2px solid #ffffff',
                            }}
                        >
                            <Person sx={{ fontSize: 22, color: 'white' }} />
                        </Avatar>
                    )}
                </Box>
            </Zoom>
        );
    };

    return (
        <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#fafbfc' }}>
            {/* Premium Header */}
            <Paper
                elevation={0}
                sx={{
                    borderBottom: '1px solid #e2e8f0',
                    background: 'linear-gradient(180deg, #ffffff 0%, #fafbfc 100%)',
                    backdropFilter: 'blur(10px)',
                }}
            >
                <Box sx={{ px: 4, py: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Stack direction="row" spacing={2.5} alignItems="center">
                        <Box
                            sx={{
                                width: 52,
                                height: 52,
                                borderRadius: 2.5,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: `0 8px 24px ${alpha('#667eea', 0.25)}`,
                                position: 'relative',
                                '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    inset: -2,
                                    borderRadius: 2.5,
                                    padding: 2,
                                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                                    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                                    WebkitMaskComposite: 'xor',
                                    maskComposite: 'exclude',
                                    opacity: 0.3,
                                },
                            }}
                        >
                            <Waves sx={{ fontSize: 30, color: 'white' }} />
                        </Box>
                        <Box>
                            <Typography variant="h6" fontWeight={700} color="text.primary" sx={{ letterSpacing: '-0.02em' }}>
                                AquaFlow AI
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <FiberManualRecord
                                    sx={{
                                        fontSize: 10,
                                        color: '#10b981',
                                        animation: 'pulse 2s infinite',
                                        '@keyframes pulse': {
                                            '0%, 100%': { opacity: 1 },
                                            '50%': { opacity: 0.5 },
                                        },
                                    }}
                                />
                                <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ fontSize: '0.75rem' }}>
                                    Assistant en ligne
                                </Typography>
                            </Stack>
                        </Box>
                    </Stack>

                    <Stack direction="row" spacing={1}>
                        <Tooltip title="Retour au Dashboard" arrow placement="bottom">
                            <IconButton
                                onClick={() => navigate('/dashboard')}
                                sx={{
                                    color: 'text.secondary',
                                    bgcolor: alpha('#667eea', 0.08),
                                    '&:hover': {
                                        bgcolor: alpha('#667eea', 0.15),
                                        color: '#667eea',
                                        transform: 'translateY(-1px)',
                                    },
                                    transition: 'all 0.2s',
                                }}
                            >
                                <Home fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Nouvelle conversation" arrow placement="bottom">
                            <IconButton
                                onClick={() => {
                                    setMessages([]);
                                    sendInitialGreeting();
                                }}
                                sx={{
                                    color: 'text.secondary',
                                    bgcolor: alpha('#667eea', 0.08),
                                    '&:hover': {
                                        bgcolor: alpha('#667eea', 0.15),
                                        color: '#667eea',
                                        transform: 'rotate(180deg)',
                                    },
                                    transition: 'all 0.3s',
                                }}
                            >
                                <Refresh fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                </Box>
            </Paper>

            {/* Messages Container */}
            <Box
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    py: 4,
                    '&::-webkit-scrollbar': {
                        width: '8px',
                    },
                    '&::-webkit-scrollbar-track': {
                        background: 'transparent',
                    },
                    '&::-webkit-scrollbar-thumb': {
                        background: alpha('#667eea', 0.2),
                        borderRadius: '10px',
                        '&:hover': {
                            background: alpha('#667eea', 0.3),
                        },
                    },
                }}
            >
                <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
                    {messages.map(renderMessage)}

                    {/* Typing Indicator */}
                    {typing && (
                        <Fade in>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, px: 2 }}>
                                <Avatar
                                    sx={{
                                        width: 42,
                                        height: 42,
                                        mr: 2,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        boxShadow: `0 4px 14px ${alpha('#667eea', 0.3)}`,
                                        border: '2px solid #ffffff',
                                    }}
                                >
                                    <WaterDrop sx={{ fontSize: 22 }} />
                                </Avatar>
                                <Paper
                                    sx={{
                                        p: 2.5,
                                        borderRadius: 4,
                                        display: 'flex',
                                        gap: 0.75,
                                        background: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                    }}
                                >
                                    {[0, 1, 2].map((i) => (
                                        <Box
                                            key={i}
                                            sx={{
                                                width: 8,
                                                height: 8,
                                                borderRadius: '50%',
                                                bgcolor: '#667eea',
                                                animation: 'bounce 1.4s infinite',
                                                animationDelay: `${i * 0.2}s`,
                                                '@keyframes bounce': {
                                                    '0%, 60%, 100%': {
                                                        transform: 'translateY(0)',
                                                    },
                                                    '30%': {
                                                        transform: 'translateY(-10px)',
                                                    },
                                                },
                                            }}
                                        />
                                    ))}
                                </Paper>
                            </Box>
                        </Fade>
                    )}

                    <div ref={messagesEndRef} />
                </Box>
            </Box>

            <Divider sx={{ borderColor: alpha('#667eea', 0.1) }} />

            {/* Premium Input Area */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    background: 'linear-gradient(180deg, #fafbfc 0%, #ffffff 100%)',
                    borderTop: '1px solid #e2e8f0',
                }}
            >
                <Box sx={{ maxWidth: '1000px', mx: 'auto' }}>
                    <Stack direction="row" spacing={2} alignItems="flex-end">
                        <TextField
                            fullWidth
                            multiline
                            maxRows={4}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Écrivez votre message..."
                            disabled={loading}
                            variant="outlined"
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 3,
                                    background: '#ffffff',
                                    fontSize: '0.9375rem',
                                    '& fieldset': {
                                        borderColor: '#e2e8f0',
                                        borderWidth: '1.5px',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: alpha('#667eea', 0.4),
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#667eea',
                                        borderWidth: '2px',
                                    },
                                },
                            }}
                        />
                        <IconButton
                            onClick={() => handleSend()}
                            disabled={!input.trim() || loading}
                            sx={{
                                width: 52,
                                height: 52,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white',
                                boxShadow: `0 4px 16px ${alpha('#667eea', 0.3)}`,
                                '&:hover': {
                                    background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                                    boxShadow: `0 6px 20px ${alpha('#667eea', 0.4)}`,
                                    transform: 'translateY(-2px)',
                                },
                                '&:disabled': {
                                    background: '#e2e8f0',
                                    color: '#94a3b8',
                                },
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                            }}
                        >
                            {loading ? <CircularProgress size={24} sx={{ color: 'white' }} /> : <Send fontSize="small" />}
                        </IconButton>
                    </Stack>
                </Box>
            </Paper>
        </Box>
    );
};
