import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SURFACE_GLASS_DARK } from '../../theme/tokens';

export type SurfaceVariant =
  | 'surface'
  | 'dock'
  | 'subtle'
  | 'accentSoft'
  | 'modal';

export type SurfaceElevation =
  | 'none'
  | 'headerButton'
  | 'searchBar'
  | 'card'
  | 'hero'
  | 'dock';

export interface SurfaceCardProps {
  readonly children: ReactNode;
  readonly variant?: SurfaceVariant;
  readonly borderRadius?: number;
  readonly elevation?: SurfaceElevation;
  readonly bordered?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  readonly contentStyle?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

interface WebBackdropStyle extends ViewStyle {
  readonly backdropFilter?: string;
  readonly WebkitBackdropFilter?: string;
  readonly backgroundImage?: string;
  readonly boxShadow?: string;
}

/**
 * Superficie arquitectónica ZENVU:
 * - Wrapper externo sostiene elevación/sombra sin `overflow: 'hidden'` (evita recorte en iOS).
 * - Contenedor interno aplica `borderRadius`, recorte, cristal esmerilado y borde estructural.
 * - Degrada de forma determinista a sólido (`blur = 0`) en `reducedTransparency || highContrast`.
 */
export function SurfaceCard({
  children,
  variant = 'surface',
  borderRadius = RADII.card,
  elevation = 'card',
  bordered = true,
  style,
  contentStyle,
  testID,
}: SurfaceCardProps): React.JSX.Element {
  const { colors, components, isDark } = useTheme();

  const backgroundColor =
    variant === 'modal'
      ? colors.bgModal
      : variant === 'dock'
        ? colors.bgDock
        : variant === 'subtle'
          ? colors.bgSubtle
          : variant === 'accentSoft'
            ? colors.bgAccentSoft
            : colors.bgSurface;

  const shouldBlur =
    components.useBlur && (variant === 'surface' || variant === 'dock');

  const blurPx =
    variant === 'dock' ? components.blurDockPx : components.blurSurfacePx;
  const blurIntensity =
    variant === 'dock'
      ? components.blurDockIntensity
      : components.blurSurfaceIntensity;

  const elevationStyle: ViewStyle =
    elevation === 'none' ? {} : components.elevation[elevation];

  const isDockGlass = variant === 'dock' && shouldBlur;
  const isSurfaceGlass = variant === 'surface' && shouldBlur;

  const resolvedBorderColor = !bordered
    ? 'transparent'
    : isDockGlass
      ? isDark
        ? 'rgba(255, 255, 255, 0.18)'
        : 'rgba(255, 255, 255, 0.88)'
      : colors.borderSubtle;

  const resolvedBgColor =
    Platform.OS === 'web' && isSurfaceGlass && isDark
      ? 'transparent'
      : backgroundColor;

  const webGlassStyle: WebBackdropStyle =
    Platform.OS === 'web' && shouldBlur && blurPx > 0
      ? isDockGlass
        ? {
            backdropFilter: `blur(${blurPx}px) saturate(180%)`,
            WebkitBackdropFilter: `blur(${blurPx}px) saturate(180%)`,
            boxShadow:
              elevation === 'dock'
                ? isDark
                  ? 'inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 12px 30px rgba(0, 0, 0, 0.35)'
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 10px 26px rgba(0, 0, 0, 0.08)'
                : isDark
                  ? 'inset 0 1px 0 rgba(255, 255, 255, 0.12)'
                  : 'inset 0 1px 0 rgba(255, 255, 255, 0.65)',
          }
        : isSurfaceGlass
          ? {
              backdropFilter: `blur(${blurPx}px) saturate(140%)`,
              WebkitBackdropFilter: `blur(${blurPx}px) saturate(140%)`,
              ...(isDark
                ? {
                    backgroundImage: `linear-gradient(180deg, ${SURFACE_GLASS_DARK.start} 0%, ${SURFACE_GLASS_DARK.end} 100%)`,
                  }
                : {}),
              boxShadow:
                elevation === 'none'
                  ? undefined
                  : isDark
                    ? '0 10px 28px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.12)'
                    : '0 8px 24px rgba(27, 27, 25, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.70)',
            }
          : {
              backdropFilter: `blur(${blurPx}px)`,
              WebkitBackdropFilter: `blur(${blurPx}px)`,
            }
      : {};

  const innerSurfaceStyle: StyleProp<ViewStyle> = [
    styles.clippedSurface,
    {
      borderRadius,
      backgroundColor: resolvedBgColor,
      borderWidth: bordered ? components.borderWidth : 0,
      borderColor: resolvedBorderColor,
    },
    webGlassStyle,
  ];

  const outerElevationStyle: StyleProp<ViewStyle> =
    Platform.OS === 'web' && webGlassStyle.boxShadow
      ? undefined
      : elevationStyle;

  return (
    <View
      testID={testID}
      style={[
        styles.outerShadow,
        { borderRadius },
        outerElevationStyle,
        style,
      ]}
    >
      {Platform.OS !== 'web' && shouldBlur && blurIntensity > 0 ? (
        <View style={innerSurfaceStyle}>
          <BlurView
            intensity={blurIntensity}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.content, contentStyle]}>{children}</View>
        </View>
      ) : (
        <View style={[innerSurfaceStyle, styles.content, contentStyle]}>
          {children}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outerShadow: {
    width: '100%',
  },
  clippedSurface: {
    width: '100%',
    overflow: 'hidden',
  },
  content: {
    width: '100%',
  },
});
