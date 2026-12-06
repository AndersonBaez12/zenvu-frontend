import React from 'react';
import type { ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { createTypographyScale } from '../../theme/typography';

interface WebShadowStyle extends ViewStyle {
  readonly boxShadow?: string;
  readonly backgroundImage?: string;
}

export interface ZenvuMarkProps {
  readonly size?: number;
  readonly color?: string;
}

/**
 * Isotipo Z oficial de ZENVU (trazo escultórico de 3 piezas con cortes diagonales a 45°
 * y remates caligráficos simétricos fieles a `p01 zenvu y todas.jpg`).
 * En header usa `#9CC722`; en el botón central del dock usa `#141510` sobre círculo `#9CC722`.
 */
export function ZenvuMark({
  size = 22,
  color,
}: ZenvuMarkProps): React.JSX.Element {
  const { colors } = useTheme();
  const fill = color ?? colors.accentBg;

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      {/* Barra superior con hombro curvo, serifa caligráfica izquierda y corte diagonal 45° */}
      <Path
        d="M9.6 3.8 H28.0 L20.4 10.6 H9.0 Q5.8 10.6 4.2 14.0 V9.4 C4.2 5.9 6.4 3.8 9.6 3.8 Z"
        fill={fill}
      />
      {/* Lanza diagonal afilada central más firme separada por hendiduras limpias */}
      <Path
        d="M27.0 7.0 Q17.2 17.2 5.0 25.0 Q14.8 14.8 27.0 7.0 Z"
        fill={fill}
      />
      {/* Barra inferior con simetría rotacional exacta de 180° */}
      <Path
        d="M22.4 28.2 H4.0 L11.6 21.4 H23.0 Q26.2 21.4 27.8 18.0 V22.6 C27.8 26.1 25.6 28.2 22.4 28.2 Z"
        fill={fill}
      />
    </Svg>
  );
}

export interface ZenvuLogoProps {
  readonly variant?: 'stacked' | 'horizontal' | 'dockBadge';
  readonly compact?: boolean;
  readonly showTagline?: boolean;
}

/**
 * Sistema de marca ZENVU: isotipo Z + wordmark Z E N V U + tagline Crafted for few.
 */
export function ZenvuLogo({
  variant = 'stacked',
  compact = false,
  showTagline = true,
}: ZenvuLogoProps): React.JSX.Element {
  const { colors, components, accessibility, isHighContrast } = useTheme();
  const scale = createTypographyScale(accessibility.fontScaleMultiplier, {
    isCompact: compact,
    isDesktop: variant === 'horizontal',
  });

  if (variant === 'dockBadge') {
    const circleSize = compact ? 44 : 50;
    const webBadgeShadow: WebShadowStyle =
      Platform.OS === 'web' && !isHighContrast
        ? {
            backgroundImage:
              'linear-gradient(180deg, #A9CE36 0%, #92B822 100%)',
            boxShadow:
              '0 4px 14px rgba(156, 194, 42, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.38)',
          }
        : {};
    return (
      <View
        style={[
          styles.dockBadge,
          {
            width: circleSize,
            height: circleSize,
            backgroundColor: colors.accentBg,
            borderColor: isHighContrast
              ? colors.borderInteractive
              : 'transparent',
            borderWidth: isHighContrast ? components.borderWidth : 0,
          },
          webBadgeShadow,
        ]}
      >
        <ZenvuMark size={compact ? 21 : 24} color={colors.accentOnBg} />
      </View>
    );
  }

  const isHorizontal = variant === 'horizontal';
  const markSize = isHorizontal ? 24 : compact ? 20 : 22;

  return (
    <View
      style={isHorizontal ? styles.horizontalRoot : styles.stackedRoot}
      accessible
      accessibilityLabel="ZENVU, Crafted for few"
    >
      <View style={styles.brandRow}>
        <ZenvuMark size={markSize} color={colors.accentBg} />
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={[
            scale.wordmark,
            {
              color: colors.textPrimary,
              marginLeft: compact ? 6 : 8,
            },
          ]}
        >
          ZENVU
        </Text>
      </View>
      {showTagline ? (
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={[
            scale.tagline,
            {
              color: colors.textSecondary,
              marginTop: 2,
            },
          ]}
        >
          Crafted for few
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stackedRoot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalRoot: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dockBadge: {
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
