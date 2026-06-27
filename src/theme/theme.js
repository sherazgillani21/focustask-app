// src/theme/theme.js

export const colors = {
  light: {
    background: '#f8fafc',      // Slate 50
    card: '#ffffff',            // White
    border: '#e2e8f0',          // Slate 200
    text: '#0f172a',            // Slate 900
    textMuted: '#64748b',       // Slate 500
    primary: '#6366f1',         // Indigo 500
    primaryLight: '#e0e7ff',    // Indigo 100
    accent: '#06b6d4',          // Cyan 500
    accentLight: '#ecfeff',     // Cyan 50
    
    // Statuses
    success: '#10b981',         // Emerald 500
    successLight: '#d1fae5',    // Emerald 100
    warning: '#f59e0b',         // Amber 500
    warningLight: '#fef3c7',    // Amber 100
    danger: '#ef4444',          // Red 500
    dangerLight: '#fee2e2',     // Red 100
    
    // Priorities
    priorityLow: '#10b981',
    priorityMedium: '#f59e0b',
    priorityHigh: '#ef4444',
  },
  dark: {
    background: '#0b0f19',      // Deep Space Dark Blue
    card: '#151f32',            // Slate 800-like custom blue
    border: '#223049',          // Dark Slate Border
    text: '#f8fafc',            // Slate 50
    textMuted: '#94a3b8',       // Slate 400
    primary: '#818cf8',         // Indigo 400
    primaryLight: '#1e1b4b',    // Indigo 900
    accent: '#22d3ee',          // Cyan 400
    accentLight: '#083344',     // Cyan 900
    
    // Statuses
    success: '#34d399',         // Emerald 400
    successLight: '#064e3b',    // Emerald 900
    warning: '#fbbf24',         // Amber 400
    warningLight: '#78350f',    // Amber 900
    danger: '#f87171',          // Red 400
    dangerLight: '#7f1d1d',     // Red 900
    
    // Priorities
    priorityLow: '#34d399',
    priorityMedium: '#fbbf24',
    priorityHigh: '#f87171',
  }
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const typography = {
  h1: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  h2: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  h3: {
    fontSize: 18,
    fontWeight: '600',
  },
  body: {
    fontSize: 16,
    fontWeight: '400',
  },
  bodySm: {
    fontSize: 14,
    fontWeight: '400',
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  bold: '700',
  semiBold: '600',
  medium: '500',
  regular: '400',
};

export const shadows = {
  light: {
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: '#475569',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  dark: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  }
};
