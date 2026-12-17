import { Platform, useColorScheme } from 'react-native';

import { colors } from './colors';

export type Theme = (typeof colors)['light'];

export function useTheme(): Theme {
  return colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
}

// Serifa dos títulos: Georgia no iPhone e na web; a serifa do sistema no Android.
export const fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }),
};
