import { Platform } from 'react-native';

const tintColorLight = '#6f4e37';
const tintColorDark = '#e0c097';

export const Colors = {
  light: {
    text: '#2c1d12',
    background: '#f6f1eb',
    card: '#ffffff',
    border: '#e5d8ca',
    muted: '#7a6354',
    accent: '#d2691e',
    accentSoft: '#fff3e4',
    danger: '#c62828',
    success: '#2e7d32',
    tint: tintColorLight,
    icon: '#6f4e37',
    tabIconDefault: '#9c8576',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#f5ebe0',
    background: '#18120e',
    card: '#241b15',
    border: '#3a2c22',
    muted: '#b59f90',
    accent: '#e08e45',
    accentSoft: '#332419',
    danger: '#ef5350',
    success: '#66bb6a',
    tint: tintColorDark,
    icon: '#e0c097',
    tabIconDefault: '#8c7769',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
