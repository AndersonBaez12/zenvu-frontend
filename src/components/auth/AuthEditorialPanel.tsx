import React from 'react';
import type { ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import heroTechDarkImg from '../../../assets/products/hero-tech-dark.webp';
import heroTechImg from '../../../assets/products/hero-tech.webp';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { SafeImage } from '../ui/SafeImage';
import { SurfaceCard } from '../ui/SurfaceCard';
import { AuthBrandLockup } from './AuthBrandLockup';

export interface AuthEditorialPanelProps {
  readonly title?: string;
  readonly subtitle?: string;
  readonly testID?: string;
}

interface WebGradientStyle extends ViewStyle {
  readonly backgroundImage?: string;
}

/**
 * Panel izquierdo editorial limpio del split desktop (`>= 1024px`) para Auth:
 * fotografía real `hero-tech.webp`/`hero-tech-dark.webp` (oculta en alto contraste `>= 7:1`),
 * emblema `AuthBrandLockup`, titular sereno y 1 frase humana (cero viñetas burocráticas).
 */
export function AuthEditorialPanel({
  title = 'Compra con calma o gestiona tu tienda',
  subtitle = 'Guarda favoritos, sigue tus pedidos o publica tu catálogo.',
  testID = 'auth-editorial-panel',
}: AuthEditorialPanelProps): React.JSX.Element {
  const { colors, typography, isDark, isHighContrast, reduceTransparency } =
    useTheme();
  const responsive = useResponsive();

  const activePhoto = isDark ? heroTechDarkImg : heroTechImg;
  const maxPanelHeight = responsive.fitDesktopViewport
    ? responsive.height >= 860
      ? 748
      : 684
    : undefined;

  const overlayBlendStyle: WebGradientStyle =
    Platform.OS === 'web'
      ? reduceTransparency
        ? {
            backgroundColor: isDark
              ? 'rgba(34, 35, 32, 0.88)'
              : 'rgba(245, 243, 239, 0.90)',
          }
        : {
            backgroundImage: isDark
              ? 'linear-gradient(180deg, rgba(25, 25, 23, 0.70) 0%, rgba(25, 25, 23, 0.24) 40%, rgba(25, 25, 23, 0.88) 76%, rgba(25, 25, 23, 0.96) 100%)'
              : 'linear-gradient(180deg, rgba(245, 243, 239, 0.68) 0%, rgba(245, 243, 239, 0.22) 40%, rgba(245, 243, 239, 0.88) 76%, rgba(245, 243, 239, 0.96) 100%)',
          }
      : {
          backgroundColor: isDark
            ? 'rgba(25, 25, 23, 0.76)'
            : 'rgba(245, 243, 239, 0.74)',
        };

  return (
    <SurfaceCard
      testID={testID}
      variant="surface"
      borderRadius={RADII.sheet + 4}
      elevation="hero"
      style={[
        styles.shell,
        maxPanelHeight !== undefined
          ? { height: maxPanelHeight }
          : styles.minHeightDesktop,
      ]}
      contentStyle={styles.surfaceContent}
    >
      {!isHighContrast ? (
        <View
          testID={`${testID}-backdrop-photo`}
          pointerEvents="none"
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={styles.photoLayer}
        >
          <SafeImage
            source={activePhoto}
            alt="Ambiente editorial de estudio Zenvu"
            width={1200}
            height={800}
            aspectRatio="16/10"
            fitMode="cover"
            priority="high"
            style={styles.photoImage}
          />
          <View style={[StyleSheet.absoluteFill, overlayBlendStyle]} />
        </View>
      ) : null}

      <View
        style={[
          styles.foreground,
          { padding: responsive.width >= 1440 ? SPACING[8] : 28 },
        ]}
      >
        <View style={styles.brandHeader}>
          <AuthBrandLockup
            variant="editorial"
            align="left"
            compactViewport={responsive.width < 1360}
            testID={`${testID}-brand-lockup`}
          />
        </View>

        <View style={styles.editorialCopy}>
          <Text
            role={Platform.OS === 'web' ? 'heading' : undefined}
            aria-level={Platform.OS === 'web' ? 2 : undefined}
            style={[
              typography.heroTitle,
              styles.editorialTitle,
              {
                color: colors.textPrimary,
                fontSize: responsive.width >= 1440 ? 32 : 28,
                lineHeight: responsive.width >= 1440 ? 38 : 34,
              },
            ]}
          >
            {title}
          </Text>
          <Text
            style={[
              typography.bodyDense,
              styles.editorialSubtitle,
              { color: colors.textSecondary },
            ]}
          >
            {subtitle}
          </Text>
        </View>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    minWidth: 0,
  },
  minHeightDesktop: {
    minHeight: 600,
  },
  surfaceContent: {
    flex: 1,
    position: 'relative',
  },
  photoLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  photoImage: {
    width: '100%',
    height: '100%',
    aspectRatio: undefined,
  },
  foreground: {
    flex: 1,
    zIndex: 2,
    padding: SPACING[8],
    justifyContent: 'space-between',
    gap: SPACING[6],
  },
  brandHeader: {
    alignItems: 'flex-start',
  },
  editorialCopy: {
    gap: SPACING[2.5],
    maxWidth: 440,
  },
  editorialTitle: {
    fontWeight: '700',
  },
  editorialSubtitle: {
    lineHeight: 22,
  },
});
