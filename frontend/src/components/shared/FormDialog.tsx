import React from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Stack,
    IconButton,
    Box,
    Typography,
} from '@mui/material';
import { Close } from '@mui/icons-material';

export interface FormField {
    name: string;
    label: string;
    type: 'text' | 'number' | 'email' | 'password';
    value: string | number;
    required?: boolean;
    helperText?: string;
    multiline?: boolean;
    rows?: number;
}

interface FormDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: () => void;
    title: string;
    fields: FormField[];
    onChange: (name: string, value: string | number) => void;
    submitLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    error?: string | null;
}

export const FormDialog: React.FC<FormDialogProps> = ({
    open,
    onClose,
    onSubmit,
    title,
    fields,
    onChange,
    submitLabel = 'Enregistrer',
    cancelLabel = 'Annuler',
    loading = false,
    error = null,
}) => {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 4,
                    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
                },
            }}
        >
            <DialogTitle
                sx={{
                    pb: 2,
                    pr: 6,
                    fontWeight: 700,
                    fontSize: '1.5rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    position: 'relative',
                }}
            >
                {title}
                <IconButton
                    onClick={onClose}
                    sx={{
                        position: 'absolute',
                        right: 16,
                        top: 16,
                        color: 'white',
                    }}
                >
                    <Close />
                </IconButton>
            </DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent sx={{ pt: 3 }}>
                    {error && (
                        <Box
                            sx={{
                                mb: 2,
                                p: 2,
                                borderRadius: 2,
                                bgcolor: '#fee2e2',
                                border: '1px solid #ef4444',
                            }}
                        >
                            <Typography variant="body2" color="#dc2626">
                                {error}
                            </Typography>
                        </Box>
                    )}
                    <Stack spacing={2.5}>
                        {fields.map((field) => (
                            <TextField
                                key={field.name}
                                fullWidth
                                label={field.label}
                                type={field.type}
                                value={field.value}
                                onChange={(e) => {
                                    const value = field.type === 'number'
                                        ? parseFloat(e.target.value) || 0
                                        : e.target.value;
                                    onChange(field.name, value);
                                }}
                                required={field.required}
                                helperText={field.helperText}
                                multiline={field.multiline}
                                rows={field.rows}
                                disabled={loading}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        '&:hover fieldset': {
                                            borderColor: '#667eea',
                                        },
                                        '&.Mui-focused fieldset': {
                                            borderColor: '#667eea',
                                        },
                                    },
                                }}
                            />
                        ))}
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 2 }}>
                    <Button
                        onClick={onClose}
                        disabled={loading}
                        sx={{
                            borderRadius: 2,
                            px: 3,
                            color: 'text.secondary',
                        }}
                    >
                        {cancelLabel}
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading}
                        sx={{
                            borderRadius: 2,
                            px: 4,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                                boxShadow: '0 6px 16px rgba(102, 126, 234, 0.4)',
                            },
                        }}
                    >
                        {loading ? 'Chargement...' : submitLabel}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};
