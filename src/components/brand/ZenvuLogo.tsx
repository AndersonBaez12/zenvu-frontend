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
 * Isotipo Z oficial de ZENVU: barra superior, diagonal y barra inferior, trazadas sobre
 * `p01 zenvu y todas.jpg`. En header usa `accentBg`; en el dock, `accentOnBg` sobre lima.
 */
export function ZenvuMark({
  size = 22,
  color,
}: ZenvuMarkProps): React.JSX.Element {
  const { colors } = useTheme();
  const fill = color ?? colors.accentBg;

  return (
    <Svg width={size} height={size} viewBox="24 52 416 416" fill="none">
      <Path d="M118 72H408L300 162H122C95 162 74 180 62 207L66 134C71 97 90 72 118 72Z" fill={fill} />
      <Path d="M378 124L350 174L192 320L76 405L138 336L300 184Z" fill={fill} />
      <Path d="M60 448L168 352H346C372 352 393 338 406 314L401 386C396 423 372 448 336 448Z" fill={fill} />
    </Svg>
  );
}

export interface ZenvuLogoProps {
  readonly variant?: 'stacked' | 'horizontal' | 'dockBadge' | 'editorial';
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

  if (variant === 'editorial') {
    // Cabecera de acceso móvil: wordmark muy espaciado y tagline fina
    const ratio = Math.min(accessibility.fontScaleMultiplier, 1.25);
    const wordSize = (compact ? 14 : 15) * ratio;
    return (
      <View style={styles.stackedRoot} accessible accessibilityLabel="ZENVU, Crafted for few">
        <View style={[styles.brandRow, { gap: compact ? 7 : 9 }]}>
          <ZenvuMark size={compact ? 20 : 24} color={colors.accentBg} />
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={[
              scale.wordmark,
              {
                color: colors.textPrimary,
                fontSize: wordSize,
                lineHeight: Math.round(wordSize * 1.4),
                letterSpacing: wordSize * (compact ? 0.24 : 0.34),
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
                fontSize: Math.max(12, 11 * ratio),
                lineHeight: Math.round(Math.max(15, 14 * ratio)),
                letterSpacing: 1.3 * ratio,
              },
            ]}
          >
            Crafted for few
          </Text>
        ) : null}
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
