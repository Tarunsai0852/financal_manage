// Theme configuration for the finance management app
// Modern color palette with vibrant financial-themed colors

export const themeColors = {
  // Primary brand colors
  primary: {
    50: '#eef9ff',
    100: '#d9f0ff',
    200: '#bce5ff',
    300: '#8dd5ff',
    400: '#56bfff',
    500: '#29a1ff', // Main primary color
    600: '#1a85f8',
    700: '#1370e5',
    800: '#155ab9',
    900: '#184b92',
    950: '#142e59',
  },
  
  // Success/profit colors
  success: {
    50: '#eefdf4',
    100: '#d7f9e5',
    200: '#b2f2cc',
    300: '#7ee5ab',
    400: '#49d184',
    500: '#24b866', // Main success color
    600: '#159953',
    700: '#137944',
    800: '#146039',
    900: '#134f32',
    950: '#072c1b',
  },
  
  // Warning/attention colors
  warning: {
    50: '#fff9eb',
    100: '#ffefc6',
    200: '#ffdd89',
    300: '#ffc44c',
    400: '#ffac20',
    500: '#f98c07', // Main warning color
    600: '#dd6803',
    700: '#b74707',
    800: '#94370e',
    900: '#7a2f0e',
    950: '#461602',
  },
  
  // Danger/expense colors
  danger: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444', // Main danger color
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
    950: '#450a0a',
  },
  
  // Neutral colors
  neutral: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
    950: '#030712',
  },
};

// Chart color schemes
export const chartColors = {
  // For income/expense charts
  financialPalette: [
    themeColors.primary[500],  // Income
    themeColors.danger[500],   // Expense
    themeColors.success[500],  // Savings
    themeColors.warning[500],  // Investments
  ],
  
  // For category breakdowns (extended palette)
  categoryPalette: [
    '#3b82f6', // Blue
    '#f97316', // Orange
    '#10b981', // Green
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#6366f1', // Indigo
    '#14b8a6', // Teal
    '#f59e0b', // Amber
    '#ef4444', // Red
    '#64748b', // Slate
  ],
  
  // Gradient configurations
  gradients: {
    primaryGradient: 'linear-gradient(135deg, #29a1ff 0%, #1370e5 100%)',
    successGradient: 'linear-gradient(135deg, #24b866 0%, #137944 100%)',
    warningGradient: 'linear-gradient(135deg, #f98c07 0%, #b74707 100%)',
    dangerGradient: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
  }
};

// Card design variants
export const cardStyles = {
  elevated: {
    background: 'white',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    borderRadius: '1rem',
    border: 'none',
  },
  flat: {
    background: themeColors.neutral[50],
    boxShadow: 'none',
    borderRadius: '1rem',
    border: `1px solid ${themeColors.neutral[200]}`,
  },
  glass: {
    background: 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(12px)',
    boxShadow: '0 8px 32px rgba(31, 38, 135, 0.1)',
    borderRadius: '1rem',
    border: '1px solid rgba(255, 255, 255, 0.18)',
  },
  gradient: {
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.07)',
    borderRadius: '1rem',
    border: 'none',
  }
};

// Font configurations
export const typography = {
  fontFamily: {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif",
    mono: "'SF Mono', SFMono-Regular, Consolas, 'Liberation Mono', Menlo, Courier, monospace",
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
  },
};

// Animation presets
export const animations = {
  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    normal: '250ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '350ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
  hover: {
    scale: 'scale(1.02)',
    lift: 'translateY(-4px)',
  },
}; 