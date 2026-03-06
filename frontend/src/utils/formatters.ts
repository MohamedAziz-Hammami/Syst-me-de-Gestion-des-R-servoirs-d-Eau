/**
 * Utility Functions
 * Number and date formatting helpers
 */

/**
 * Format a number with thousands separator
 */
export const formatNumber = (value: number, decimals: number = 0): string => {
    return value.toLocaleString('fr-FR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

/**
 * Format a number as percentage
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
    return `${value.toFixed(decimals)}%`;
};

/**
 * Format volume with unit
 */
export const formatVolume = (value: number, decimals: number = 0): string => {
    return `${formatNumber(value, decimals)} L`;
};

/**
 * Get status label based on percentage
 */
export const getStatusLabel = (percentage: number, minThreshold: number, maxThreshold: number): string => {
    if (percentage >= maxThreshold) return 'Critique';
    if (percentage <= minThreshold) return 'Faible';
    return 'Normal';
};

/**
 * Get status color based on percentage
 */
export const getStatusColor = (
    percentage: number,
    minThreshold: number,
    maxThreshold: number
): 'success' | 'warning' | 'error' => {
    if (percentage >= maxThreshold) return 'error';
    if (percentage <= minThreshold) return 'warning';
    return 'success';
};
