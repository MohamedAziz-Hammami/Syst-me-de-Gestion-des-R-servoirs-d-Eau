/**
 * Professional Color System
 * Template-quality color palette with semantic naming
 */

// Primary Brand Colors
export const BRAND_COLORS = {
    primary: {
        50: '#f0f4ff',
        100: '#e0e9ff',
        200: '#c7d7fe',
        300: '#a5b8fc',
        400: '#8b96f8',
        500: '#667eea', // Main brand color
        600: '#5568d3',
        700: '#4553b8',
        800: '#3b4695',
        900: '#333d7a',
    },
    secondary: {
        50: '#faf5ff',
        100: '#f3e8ff',
        200: '#e9d5ff',
        300: '#d8b4fe',
        400: '#c084fc',
        500: '#a855f7',
        600: '#9333ea',
        700: '#7e22ce',
        800: '#6b21a8',
        900: '#581c87',
    },
};

// Semantic Colors
export const SEMANTIC_COLORS = {
    success: {
        main: '#10b981',
        light: '#34d399',
        dark: '#059669',
        bg: '#d1fae5',
        bgLight: '#ecfdf5',
    },
    warning: {
        main: '#f59e0b',
        light: '#fbbf24',
        dark: '#d97706',
        bg: '#fef3c7',
        bgLight: '#fffbeb',
    },
    error: {
        main: '#ef4444',
        light: '#f87171',
        dark: '#dc2626',
        bg: '#fecaca',
        bgLight: '#fef2f2',
    },
    info: {
        main: '#3b82f6',
        light: '#60a5fa',
        dark: '#2563eb',
        bg: '#bfdbfe',
        bgLight: '#eff6ff',
    },
};

// Neutral Grays
export const NEUTRAL_COLORS = {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
};

// Gradients
export const GRADIENTS = {
    primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    primaryReverse: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
    success: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    warning: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
    error: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
    info: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    purple: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
    ocean: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    sunset: 'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
    forest: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    midnight: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    aurora: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
};

// Status Colors (for reservoir status)
export const STATUS_COLORS = {
    success: SEMANTIC_COLORS.success,
    warning: SEMANTIC_COLORS.warning,
    error: SEMANTIC_COLORS.error,
    info: SEMANTIC_COLORS.info,
};

// Chart Colors
export const CHART_COLORS = {
    primary: ['#667eea', '#764ba2', '#8b5cf6', '#a855f7', '#c084fc'],
    blue: ['#3b82f6', '#2563eb', '#1d4ed8', '#1e40af', '#1e3a8a'],
    green: ['#10b981', '#059669', '#047857', '#065f46', '#064e3b'],
    purple: ['#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6', '#4c1d95'],
    orange: ['#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f'],
    red: ['#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d'],
    multi: ['#667eea', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
};

// Background Patterns
export const BACKGROUND_PATTERNS = {
    dots: 'radial-gradient(circle, rgba(102, 126, 234, 0.1) 1px, transparent 1px)',
    grid: 'linear-gradient(rgba(102, 126, 234, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(102, 126, 234, 0.05) 1px, transparent 1px)',
    waves: 'url("data:image/svg+xml,%3Csvg width=\'100\' height=\'20\' viewBox=\'0 0 100 20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M21.184 20c.357-.13.72-.264 1.088-.402l1.768-.661C33.64 15.347 39.647 14 50 14c10.271 0 15.362 1.222 24.629 4.928.955.383 1.869.74 2.75 1.072h6.225c-2.51-.73-5.139-1.691-8.233-2.928C65.888 13.278 60.562 12 50 12c-10.626 0-16.855 1.397-26.66 5.063l-1.767.662c-2.475.923-4.66 1.674-6.724 2.275h6.335zm0-20C13.258 2.892 8.077 4 0 4V2c5.744 0 9.951-.574 14.85-2h6.334zM77.38 0C85.239 2.966 90.502 4 100 4V2c-6.842 0-11.386-.542-16.396-2h-6.225zM0 14c8.44 0 13.718-1.21 22.272-4.402l1.768-.661C33.64 5.347 39.647 4 50 4c10.271 0 15.362 1.222 24.629 4.928C84.112 12.722 89.438 14 100 14v-2c-10.271 0-15.362-1.222-24.629-4.928C65.888 3.278 60.562 2 50 2 39.374 2 33.145 3.397 23.34 7.063l-1.767.662C13.223 10.84 8.163 12 0 12v2z\' fill=\'%23667eea\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
};

// Shadows
export const SHADOWS = {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
    colored: {
        primary: '0 10px 25px -5px rgba(102, 126, 234, 0.3)',
        success: '0 10px 25px -5px rgba(16, 185, 129, 0.3)',
        warning: '0 10px 25px -5px rgba(245, 158, 11, 0.3)',
        error: '0 10px 25px -5px rgba(239, 68, 68, 0.3)',
    },
};

// Export all
export const COLORS = {
    brand: BRAND_COLORS,
    semantic: SEMANTIC_COLORS,
    neutral: NEUTRAL_COLORS,
    gradients: GRADIENTS,
    status: STATUS_COLORS,
    chart: CHART_COLORS,
    patterns: BACKGROUND_PATTERNS,
    shadows: SHADOWS,
};
