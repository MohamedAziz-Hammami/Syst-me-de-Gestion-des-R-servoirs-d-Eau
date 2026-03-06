/**
 * Animation System
 * Professional animation tokens and keyframes
 */

// Keyframe Animations
export const KEYFRAMES = {
  fadeIn: `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
  `,
  fadeInUp: `
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `,
  fadeInDown: `
    @keyframes fadeInDown {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `,
  slideInLeft: `
    @keyframes slideInLeft {
      from {
        opacity: 0;
        transform: translateX(-30px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `,
  slideInRight: `
    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(30px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `,
  scaleIn: `
    @keyframes scaleIn {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
  `,
  float: `
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-20px); }
    }
  `,
  pulse: `
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
  `,
  wave: `
    @keyframes wave {
      0%, 100% { transform: translateX(0); }
      50% { transform: translateX(-25%); }
    }
  `,
  spin: `
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `,
  shimmer: `
    @keyframes shimmer {
      0% { background-position: -1000px 0; }
      100% { background-position: 1000px 0; }
    }
  `,
};

// Duration Tokens
export const DURATIONS = {
  fast: '150ms',
  normal: '300ms',
  slow: '500ms',
  slower: '800ms',
};

// Easing Functions
export const EASINGS = {
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
  bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
};

// Transition Presets
export const TRANSITIONS = {
  default: `all ${DURATIONS.normal} ${EASINGS.easeInOut}`,
  fast: `all ${DURATIONS.fast} ${EASINGS.easeInOut}`,
  slow: `all ${DURATIONS.slow} ${EASINGS.easeInOut}`,
  transform: `transform ${DURATIONS.normal} ${EASINGS.easeInOut}`,
  opacity: `opacity ${DURATIONS.normal} ${EASINGS.easeInOut}`,
  colors: `background-color ${DURATIONS.normal} ${EASINGS.easeInOut}, color ${DURATIONS.normal} ${EASINGS.easeInOut}`,
};

// Animation Utilities
export const ANIMATIONS = {
  fadeIn: `fadeIn ${DURATIONS.normal} ${EASINGS.easeOut}`,
  fadeInUp: `fadeInUp ${DURATIONS.slow} ${EASINGS.easeOut}`,
  fadeInDown: `fadeInDown ${DURATIONS.slow} ${EASINGS.easeOut}`,
  slideInLeft: `slideInLeft ${DURATIONS.slow} ${EASINGS.easeOut}`,
  slideInRight: `slideInRight ${DURATIONS.slow} ${EASINGS.easeOut}`,
  scaleIn: `scaleIn ${DURATIONS.normal} ${EASINGS.easeOut}`,
  float: `float 3s ${EASINGS.easeInOut} infinite`,
  pulse: `pulse 2s ${EASINGS.easeInOut} infinite`,
  wave: `wave 3s ${EASINGS.easeInOut} infinite`,
  spin: `spin 1s linear infinite`,
  shimmer: `shimmer 2s linear infinite`,
};
