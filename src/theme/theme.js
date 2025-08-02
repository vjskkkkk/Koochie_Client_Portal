// src/theme/theme.js

const theme = {
  colors: {
    // Primary colors from Koochie logo
    primary: "#7D3F98", // Purple
    secondary: "#FFD100", // Yellow
    tertiary: "#9ACA3C", // Lime Green
    accent: "#F26522", // Orange
    danger: "#E74C3C", // Red - close to the dot in the "i"

    // Neutral colors
    black: "#000000",
    white: "#FFFFFF",

    // UI colors
    background: "#FFFFFF",
    cardBackground: "#FFFFFF",
    textPrimary: "#2C3E50",
    textSecondary: "#7F8C8D",
    border: "#DDDDDD",

    // Status colors
    success: "#2ECC71",
    warning: "#F39C12",
    info: "#3498DB",
    error: "#E74C3C",

    // Button colors
    buttonPrimary: "#7D3F98", // Purple
    buttonSecondary: "#9ACA3C", // Lime Green
    buttonDanger: "#E74C3C",

    // Tab bar colors
    tabActive: "#7D3F98",
    tabInactive: "#95A5A6",
  },

  // Typography
  typography: {
    fontFamily: {
      regular: "System",
      medium: "System",
      bold: "System",
    },
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
    },
    lineHeight: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
    },
  },

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  // Borders
  border: {
    radius: {
      sm: 4,
      md: 8,
      lg: 12,
      circle: 9999,
    },
    width: {
      thin: 1,
      normal: 2,
      thick: 3,
    },
  },

  // Shadows
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 3,
      elevation: 2,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 5,
      elevation: 4,
    },
  },
};

export default theme;
