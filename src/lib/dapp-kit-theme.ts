import type { ThemeVars } from '@mysten/dapp-kit';

export const darkTheme: ThemeVars = {
  blurs: {
    modalOverlay: 'blur(4px)',
  },
  backgroundColors: {
    primaryButton: '#06b6d4',
    primaryButtonHover: '#0891b2',
    outlineButtonHover: '#3a3a5c',
    modalOverlay: 'rgba(0, 0, 0, 0.7)',
    modalPrimary: '#1e1e2e',
    modalSecondary: '#2a2a3e',
    iconButton: 'transparent',
    iconButtonHover: '#3a3a5c',
    dropdownMenu: '#1e1e2e',
    dropdownMenuSeparator: '#3a3a5c',
    walletItemSelected: '#3a3a5c',
    walletItemHover: '#2a2a3e',
  },
  borderColors: {
    outlineButton: '#3a3a5c',
  },
  colors: {
    primaryButton: '#ffffff',
    outlineButton: '#ffffff',
    iconButton: '#ffffff',
    body: '#ffffff',
    bodyMuted: '#a0a0b0',
    bodyDanger: '#ff6b6b',
  },
  radii: {
    small: '6px',
    medium: '8px',
    large: '12px',
    xlarge: '16px',
  },
  shadows: {
    primaryButton: '0px 4px 12px rgba(0, 0, 0, 0.3)',
    walletItemSelected: '0px 2px 6px rgba(0, 0, 0, 0.2)',
  },
  fontWeights: {
    normal: '400',
    medium: '500',
    bold: '600',
  },
  fontSizes: {
    small: '14px',
    medium: '16px',
    large: '18px',
    xlarge: '20px',
  },
  typography: {
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    fontStyle: 'normal',
    lineHeight: '1.3',
    letterSpacing: '1',
  },
};
