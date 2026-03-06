import React from 'react';
import { Box, Typography, Chip, keyframes } from '@mui/material';
import type { Reservoir } from '../types';
import { STATUS_COLORS } from '../constants/colors';

interface Props {
  reservoir: Reservoir;
}

// Enhanced animations
const wave = keyframes`
  0%, 100% { transform: translateX(0) translateY(0); }
  50% { transform: translateX(-25%) translateY(-5px); }
`;

const wave2 = keyframes`
  0%, 100% { transform: translateX(0) translateY(0); }
  50% { transform: translateX(-50%) translateY(-3px); }
`;

const bubble = keyframes`
  0% { transform: translateY(0) scale(0); opacity: 0; }
  50% { opacity: 0.6; }
  100% { transform: translateY(-100px) scale(1); opacity: 0; }
`;

const ripple = keyframes`
  0% { transform: scale(1); opacity: 0.6; }
  100% { transform: scale(1.5); opacity: 0; }
`;

const shimmer = keyframes`
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
`;

export const WaterGauge: React.FC<Props> = ({ reservoir }) => {
  const pourcentage = (reservoir.niveau_actuel / reservoir.capacite_max) * 100;
  const pourcentageSeuilMin = (reservoir.seuil_min / reservoir.capacite_max) * 100;
  const pourcentageSeuilMax = (reservoir.seuil_max / reservoir.capacite_max) * 100;

  const getStatus = () => {
    if (pourcentage >= pourcentageSeuilMax) return { color: STATUS_COLORS.error.main, label: 'CRITIQUE', status: 'error' };
    if (pourcentage <= pourcentageSeuilMin) return { color: STATUS_COLORS.warning.main, label: 'FAIBLE', status: 'warning' };
    return { color: STATUS_COLORS.success.main, label: 'NORMAL', status: 'success' };
  };

  const status = getStatus();

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: 500,
        background: 'linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%)',
        borderRadius: 4,
        overflow: 'hidden',
        border: '3px solid',
        borderColor: status.color,
        boxShadow: `0 10px 40px ${status.color}40`,
      }}
    >
      {/* Status Badge */}
      <Box sx={{ position: 'absolute', top: 20, left: 20, zIndex: 20 }}>
        <Chip
          label={status.label}
          color={status.status as any}
          sx={{
            fontWeight: 800,
            fontSize: '0.9rem',
            px: 2,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}
        />
      </Box>

      {/* Percentage Display */}
      <Box
        sx={{
          position: 'absolute',
          top: 20,
          right: 20,
          zIndex: 20,
          background: 'white',
          borderRadius: 3,
          px: 3,
          py: 1.5,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        }}
      >
        <Typography variant="h4" fontWeight={900} color={status.color}>
          {pourcentage.toFixed(1)}%
        </Typography>
      </Box>

      {/* Tank Container */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 40,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '80%',
          maxWidth: 400,
          height: '70%',
          border: '4px solid #334155',
          borderRadius: 3,
          overflow: 'hidden',
          background: 'rgba(255,255,255,0.5)',
          boxShadow: 'inset 0 4px 20px rgba(0,0,0,0.1)',
        }}
      >
        {/* Water Fill */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: `${pourcentage}%`,
            background: `linear-gradient(180deg, ${status.color}90 0%, ${status.color} 100%)`,
            transition: 'height 1s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {/* Shimmer Effect */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)`,
              backgroundSize: '1000px 100%',
              animation: `${shimmer} 3s infinite linear`,
            }}
          />

          {/* Wave 1 */}
          <svg
            width="200%"
            height="60"
            viewBox="0 0 800 60"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              top: -30,
              left: 0,
              opacity: 0.7,
              animation: `${wave} 4s ease-in-out infinite`,
            }}
          >
            <path
              d="M0,30 Q100,10 200,30 T400,30 T600,30 T800,30 L800,60 L0,60 Z"
              fill="rgba(255,255,255,0.4)"
            />
          </svg>

          {/* Wave 2 */}
          <svg
            width="200%"
            height="60"
            viewBox="0 0 800 60"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              top: -25,
              left: 0,
              opacity: 0.5,
              animation: `${wave2} 5s ease-in-out infinite`,
            }}
          >
            <path
              d="M0,35 Q150,15 300,35 T600,35 T900,35 L900,60 L0,60 Z"
              fill="rgba(255,255,255,0.3)"
            />
          </svg>

          {/* Bubbles */}
          {[...Array(8)].map((_, i) => (
            <Box
              key={i}
              sx={{
                position: 'absolute',
                bottom: 20,
                left: `${15 + i * 12}%`,
                width: 8 + (i % 3) * 4,
                height: 8 + (i % 3) * 4,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.6)',
                animation: `${bubble} ${3 + (i % 3)}s ease-in infinite`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}

          {/* Ripples */}
          {[...Array(3)].map((_, i) => (
            <Box
              key={`ripple-${i}`}
              sx={{
                position: 'absolute',
                top: -10,
                left: `${20 + i * 30}%`,
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.5)',
                animation: `${ripple} 3s ease-out infinite`,
                animationDelay: `${i * 1}s`,
              }}
            />
          ))}

          {/* Volume Text */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              color: 'white',
              textShadow: '0 2px 8px rgba(0,0,0,0.3)',
              zIndex: 10,
            }}
          >
            <Typography variant="h3" fontWeight={900}>
              {reservoir.niveau_actuel.toFixed(0)}L
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>
              / {reservoir.capacite_max.toFixed(0)}L
            </Typography>
          </Box>
        </Box>

        {/* Max Threshold Line */}
        {pourcentageSeuilMax < 100 && (
          <Box
            sx={{
              position: 'absolute',
              bottom: `${pourcentageSeuilMax}%`,
              left: 0,
              right: 0,
              height: 3,
              background: '#ef4444',
              zIndex: 10,
              boxShadow: '0 0 10px #ef4444',
              '&::after': {
                content: '"MAX"',
                position: 'absolute',
                right: -50,
                top: -10,
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#ef4444',
                background: 'white',
                px: 1,
                py: 0.5,
                borderRadius: 1,
                border: '2px solid #ef4444',
              },
            }}
          />
        )}

        {/* Min Threshold Line */}
        {pourcentageSeuilMin > 0 && (
          <Box
            sx={{
              position: 'absolute',
              bottom: `${pourcentageSeuilMin}%`,
              left: 0,
              right: 0,
              height: 3,
              background: '#f59e0b',
              zIndex: 10,
              boxShadow: '0 0 10px #f59e0b',
              '&::after': {
                content: '"MIN"',
                position: 'absolute',
                right: -50,
                top: -10,
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#f59e0b',
                background: 'white',
                px: 1,
                py: 0.5,
                borderRadius: 1,
                border: '2px solid #f59e0b',
              },
            }}
          />
        )}
      </Box>

      {/* Bottom Info */}
      <Box
        sx={{
          position: 'absolute',
          bottom: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
        }}
      >
        <Typography variant="caption" fontWeight={600} color="text.secondary">
          Réservoir: {reservoir.nom}
        </Typography>
      </Box>
    </Box>
  );
};
