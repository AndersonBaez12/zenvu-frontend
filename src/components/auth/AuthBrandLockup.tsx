import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { FONT_FAMILIES } from '../../theme/typography';

export type AuthBrandLockupVariant = 'hero' | 'compact' | 'editorial';

export interface AuthBrandLockupProps {
  readonly variant?: AuthBrandLockupVariant;
  readonly align?: 'center' | 'left';
  readonly compactViewport?: boolean;
  readonly testID?: string;
}

/**
 * Emblema oficial vectorial ZENVU exclusivo de Fase 4 (sin círculo negro de fondo):
 * - Isotipo escultórico `Z` en verde lima de 3 piezas (simetría rotacional 180°).
 * - Wordmark geométrico `Z ≡ N V U` con barra central de la `E` en verde lima.
 * - Tagline `— Crafted for few —` con líneas laterales finas en acento oliva.
 */
export function AuthBrandLockup({
  variant = 'hero',
  align = 'center',
  compactViewport = false,
  testID = 'auth-brand-lockup',
}: AuthBrandLockupProps): React.JSX.Element {
  const { colors, isDark, isHighContrast } = useTheme();
  const accentColor =
    isHighContrast && !isDark ? colors.accentIcon : colors.accentBg;
  const ruleColor = isHighContrast && !isDark ? colors.accentIcon : colors.accentIcon;

  const dims =
    variant === 'compact'
      ? {
          mw: compactViewport ? 34 : 38,
          mh: compactViewport ? 37 : 42,
          ww: compactViewport ? 124 : 138,
          wh: compactViewport ? 13 : 14,
          rw: compactViewport ? 12 : 16,
          ts: compactViewport ? 10.5 : 11,
          gap: compactViewport ? 6 : 8,
        }
      : variant === 'editorial'
        ? {
            mw: compactViewport ? 44 : 52,
            mh: compactViewport ? 48 : 56,
            ww: compactViewport ? 148 : 168,
            wh: compactViewport ? 15 : 17,
            rw: 18,
            ts: 11.5,
            gap: 9,
          }
        : {
            mw: compactViewport ? 46 : 58,
            mh: compactViewport ? 50 : 64,
            ww: compactViewport ? 146 : 172,
            wh: compactViewport ? 15 : 18,
            rw: compactViewport ? 14 : 20,
            ts: compactViewport ? 11 : 12,
            gap: compactViewport ? 8 : 10,
          };

  const alignStyle = align === 'left' ? styles.alignLeft : styles.alignCenter;

  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel="ZENVU, Crafted for few"
      style={[styles.root, alignStyle, { gap: dims.gap }]}
    >
      <Svg width={dims.mw} height={dims.mh} viewBox="0 0 88 96" fill="none">
        <Path d="M28 6H82L62 26H29Q19 26 14 39V20C14 11 19 6 28 6Z" fill={accentColor} />
        <Path d="M75 19Q39.8 43.8 13 77Q48.2 52.2 75 19Z" fill={accentColor} />
        <Path d="M60 90H6L26 70H59Q69 70 74 57V76C74 85 69 90 60 90Z" fill={accentColor} />
      </Svg>

      <View style={[styles.wordBlock, alignStyle]}>
        <Svg width={dims.ww} height={dims.wh} viewBox="0 0 220 22" fill="none">
          <Path d="M4 3H24L4 19H24" stroke={colors.textPrimary} strokeWidth={2.5} strokeLinecap="square" strokeLinejoin="miter" />
          <Line x1="54" y1="3.2" x2="72" y2="3.2" stroke={colors.textPrimary} strokeWidth={2.5} strokeLinecap="round" />
          <Line x1="54" y1="11" x2="72" y2="11" stroke={accentColor} strokeWidth={2.6} strokeLinecap="round" />
          <Line x1="54" y1="18.8" x2="72" y2="18.8" stroke={colors.textPrimary} strokeWidth={2.5} strokeLinecap="round" />
          <Path d="M102 19V3L122 19V3" stroke={colors.textPrimary} strokeWidth={2.5} strokeLinecap="square" strokeLinejoin="miter" />
          <Path d="M148 3L159 19L170 3" stroke={colors.textPrimary} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M196 3V12.5C196 16.4 199.4 19 205 19C210.6 19 214 16.4 214 12.5V3" stroke={colors.textPrimary} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>

        <View style={styles.taglineRow}>
          <View style={[styles.taglineRule, { width: dims.rw, backgroundColor: ruleColor }]} />
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={[styles.taglineText, { color: colors.textSecondary, fontSize: dims.ts }]}
          >
            Crafted for few
          </Text>
          <View style={[styles.taglineRule, { width: dims.rw, backgroundColor: ruleColor }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexShrink: 0 },
  alignCenter: { alignItems: 'center' },
  alignLeft: { alignItems: 'flex-start' },
  wordBlock: { gap: 7 },
  taglineRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  taglineRule: { height: 1.5, borderRadius: 9999 },
  taglineText: {
    fontFamily: FONT_FAMILIES.bodyMedium,
    fontWeight: '500',
    letterSpacing: 1.8,
    lineHeight: 16,
  },
});
