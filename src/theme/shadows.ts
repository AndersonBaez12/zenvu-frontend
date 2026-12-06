import type { ViewStyle } from 'react-native';
import { Platform } from 'react-native';

interface WebRadialShadowStyle extends ViewStyle {
  readonly backgroundImage?: string;
}

/**
 * Sombra radial/elíptica sutil de contacto para fotografías de producto
 * con fondo transparente (`.webp` RGBA) flotando sobre tarjetas cristal.
 */
export function getFloatingContactShadowStyle(
  isDark: boolean,
  strength: 'card' | 'stage' = 'card',
): ViewStyle {
  if (Platform.OS === 'web') {
    const darkAlpha = strength === 'stage' ? 0.62 : 0.58;
    const lightAlpha = strength === 'stage' ? 0.24 : 0.21;
    const style: WebRadialShadowStyle = {
      backgroundImage: isDark
        ? `radial-gradient(ellipse at center, rgba(0, 0, 0, ${darkAlpha}) 0%, rgba(0, 0, 0, 0) 70%)`
        : `radial-gradient(ellipse at center, rgba(27, 27, 25, ${lightAlpha}) 0%, rgba(27, 27, 25, 0) 70%)`,
    };
    return style;
  }

  return {
    backgroundColor: isDark
      ? 'rgba(0, 0, 0, 0.30)'
      : 'rgba(27, 27, 25, 0.11)',
  };
}
