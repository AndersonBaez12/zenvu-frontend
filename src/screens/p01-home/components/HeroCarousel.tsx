import React, { useEffect, useState } from 'react';
import type { ViewProps, ViewStyle } from 'react-native';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Button,
  Icon,
  SafeImage,
  SurfaceCard,
} from '../../../components';
import { useHeroSlideMotion } from '../../../hooks/useHeroSlideMotion';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import type { HeroSlide } from '../../../types/domain';
import { HeroControls } from './HeroControls';

export interface HeroCarouselProps {
  readonly slides: readonly HeroSlide[];
  readonly onCtaPress: (slide: HeroSlide) => void;
  readonly testID?: string;
}

interface WebCarouselKeyboardProps {
  readonly role?: 'region';
  readonly onKeyDown?: (event: {
    readonly key: string;
    preventDefault: () => void;
  }) => void;
  readonly 'aria-roledescription'?: string;
  readonly 'aria-label'?: string;
}

interface WebGradientOverlayStyle extends ViewStyle {
  readonly backgroundImage?: string;
}

/**
 * Banner editorial Hero de P01 (Estándar ZENVU v1.2 §5.3):
 * - 3 slides manuales SIN auto-rotación (WCAG 2.2.2), navegables con indicadores, botones desktop y teclado.
 * - Único `<h1>` de P01 (`role="heading" aria-level={1}` en web).
 * - Fotografía de estudio integrada sin corte vertical 50/50 (fusión horizontal suave + variante oscura en Dark Mode).
 * - Apila verticalmente cuando `isCompact`, `fontScale >= 1.5` en móvil o `fontScale >= 1.75` en general.
 */
export function HeroCarousel({
  slides,
  onCtaPress,
  testID = 'p01-hero-carousel',
}: HeroCarouselProps): React.JSX.Element | null {
  const {
    colors,
    typography,
    accessibility,
    isDark,
    isHighContrast,
    reduceMotion,
  } = useTheme();
  const responsive = useResponsive();
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const slideCount = slides.length;
  const safeIndex = slideCount > 0 ? Math.min(activeIndex, slideCount - 1) : 0;
  const heroMotion = useHeroSlideMotion(safeIndex, slideDirection, reduceMotion);

  useEffect(() => {
    if (activeIndex >= slideCount && slideCount > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, slideCount]);

  const activeSlide = slides[safeIndex];
  if (!activeSlide) {
    return null;
  }

  const goPrev = (): void => {
    setSlideDirection(-1);
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };

  const goNext = (): void => {
    setSlideDirection(1);
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  const selectSlide = (nextIdx: number): void => {
    setSlideDirection(nextIdx >= safeIndex ? 1 : -1);
    setActiveIndex(nextIdx);
  };

  const stackVertically =
    responsive.isCompact ||
    (responsive.isMobileLayout && accessibility.fontScaleMultiplier >= 1.5) ||
    accessibility.fontScaleMultiplier >= 1.75;

  const isDesktopFit = responsive.fitDesktopViewport;
  const isCompactMobileBanner =
    !responsive.isDesktopHeader &&
    !stackVertically &&
    accessibility.fontScaleMultiplier === 1;
  const desktopHeroHeight = responsive.height >= 860 ? 230 : 204;

  const activeMediaSource =
    isDark && activeSlide.media.darkSource
      ? activeSlide.media.darkSource
      : activeSlide.media.source;

  const heroBlendScrimStyle: WebGradientOverlayStyle =
    Platform.OS === 'web'
      ? isHighContrast
        ? {
            backgroundImage: isDark
              ? 'linear-gradient(90deg, rgba(20, 21, 19, 0.98) 0%, rgba(20, 21, 19, 0.94) 50%, rgba(20, 21, 19, 0.35) 66%, rgba(20, 21, 19, 0) 76%)'
              : 'linear-gradient(90deg, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.94) 50%, rgba(255, 255, 255, 0.35) 66%, rgba(255, 255, 255, 0) 76%)',
          }
        : {
            backgroundImage: isDark
              ? 'linear-gradient(90deg, rgba(36, 36, 34, 0.96) 0%, rgba(36, 36, 34, 0.90) 48%, rgba(36, 36, 34, 0.42) 60%, rgba(36, 36, 34, 0) 70%)'
              : 'linear-gradient(90deg, rgba(247, 245, 241, 0.96) 0%, rgba(246, 244, 240, 0.90) 48%, rgba(246, 244, 240, 0.42) 60%, rgba(246, 244, 240, 0) 70%)',
          }
      : {
          backgroundColor: isDark
            ? 'rgba(34, 34, 32, 0.72)'
            : 'rgba(246, 245, 241, 0.72)',
        };

  const webLiveProps =
    Platform.OS === 'web'
      ? { 'aria-live': 'polite' as const, 'aria-atomic': true }
      : {};

  const webKeyboardProps: Partial<ViewProps> =
    Platform.OS === 'web'
      ? ({
          role: 'region',
          'aria-roledescription': 'carrusel',
          'aria-label': 'Destacados editoriales ZENVU',
          onKeyDown: (event: {
            readonly key: string;
            preventDefault: () => void;
          }) => {
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              goNext();
            } else if (event.key === 'ArrowLeft') {
              event.preventDefault();
              goPrev();
            }
          },
        } as WebCarouselKeyboardProps as Partial<ViewProps>)
      : {};

  return (
    <View {...webKeyboardProps} style={styles.shell}>
      <SurfaceCard
        testID={testID}
        borderRadius={RADII.hero}
        elevation="hero"
        style={styles.shell}
        contentStyle={[
          styles.content,
          stackVertically ? styles.contentStacked : styles.contentRow,
          isDesktopFit
            ? { height: desktopHeroHeight }
            : isCompactMobileBanner
              ? styles.contentMobileCompact
              : !stackVertically
                ? styles.contentMobileMin
                : null,
        ]}
      >
        <View
          testID={`${testID}-live-region`}
          accessibilityLiveRegion="polite"
          {...webLiveProps}
          style={styles.srOnly}
        >
          <Text style={{ color: colors.textPrimary }}>
            {`Diapositiva ${safeIndex + 1} de ${slideCount}: ${activeSlide.title}`}
          </Text>
        </View>

        {stackVertically ? (
          <Animated.View
            style={[
              styles.stackedMedia,
              {
                opacity: heroMotion.mediaOpacity,
                transform: [{ translateX: heroMotion.mediaTranslateX }],
              },
            ]}
          >
            <SafeImage
              source={activeMediaSource}
              alt={activeSlide.media.alt}
              width={activeSlide.media.width}
              height={activeSlide.media.height}
              aspectRatio="16/10"
              fitMode="cover"
              priority="high"
              testID={`${testID}-image`}
            />
          </Animated.View>
        ) : (
          <View pointerEvents="none" style={styles.backgroundMediaLayer}>
            <Animated.View
              style={[
                styles.coverFill,
                {
                  opacity: heroMotion.mediaOpacity,
                  transform: [{ translateX: heroMotion.mediaTranslateX }],
                },
              ]}
            >
              <SafeImage
                source={activeMediaSource}
                alt={activeSlide.media.alt}
                width={activeSlide.media.width}
                height={activeSlide.media.height}
                aspectRatio="16/10"
                fitMode="cover"
                priority="high"
                style={styles.coverFill}
                testID={`${testID}-image`}
              />
            </Animated.View>
            <View
              pointerEvents="none"
              style={[styles.blendOverlay, heroBlendScrimStyle]}
            />
          </View>
        )}

        <Animated.View
          style={[
            styles.leftColumn,
            !stackVertically ? styles.leftColumnIntegrated : null,
            isDesktopFit
              ? styles.leftColumnDesktopFit
              : responsive.isDesktopHeader
                ? styles.leftColumnDesktop
                : styles.leftColumnMobile,
            {
              opacity: heroMotion.copyOpacity,
              transform: [{ translateX: heroMotion.copyTranslateX }],
            },
          ]}
        >
          <Badge
            variant="editorial"
            label={activeSlide.eyebrow}
            testID={`${testID}-eyebrow`}
          />

          <Text
            testID={`${testID}-title`}
            role={Platform.OS === 'web' ? 'heading' : undefined}
            aria-level={Platform.OS === 'web' ? 1 : undefined}
            accessibilityRole="header"
            style={[
              typography.heroTitle,
              isDesktopFit
                ? styles.desktopFitTitle
                : isCompactMobileBanner
                  ? styles.mobileCompactTitle
                  : null,
              { color: colors.textPrimary },
            ]}
          >
            {activeSlide.title}
          </Text>

          <Text
            testID={`${testID}-subtitle`}
            style={[
              typography.bodyDense,
              styles.subtitle,
              isCompactMobileBanner ? styles.mobileCompactSubtitle : null,
              { color: colors.textSecondary },
            ]}
          >
            {activeSlide.subtitle}
          </Text>

          <View
            style={[
              styles.ctaRow,
              !stackVertically ? styles.ctaRowAlignedRight : null,
            ]}
          >
            <Button
              variant="primary"
              label={activeSlide.ctaLabel}
              onPress={() => onCtaPress(activeSlide)}
              testID={`${testID}-cta`}
              accessibilityLabel={`${activeSlide.ctaLabel}: ${activeSlide.title}`}
              hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
              animateTrailingArrowOnHover
              trailingIcon={
                <Icon name="arrow-right" size={15} color={colors.accentOnBg} />
              }
              style={styles.ctaButton}
            />
          </View>
        </Animated.View>

        <HeroControls
          slides={slides}
          activeIndex={safeIndex}
          stacked={stackVertically}
          showArrows={responsive.isDesktopHeader}
          testID={testID}
          onPrev={goPrev}
          onNext={goNext}
          onSelectIndex={selectSlide}
        />
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { width: '100%' },
  content: { position: 'relative', width: '100%' },
  contentRow: { flexDirection: 'row', alignItems: 'stretch' },
  contentStacked: { flexDirection: 'column' },
  contentMobileMin: { minHeight: 196 },
  contentMobileCompact: { minHeight: 184 },
  backgroundMediaLayer: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
  blendOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 1 },
  stackedMedia: { width: '100%' },
  leftColumn: { justifyContent: 'center', gap: 5, minWidth: 0, zIndex: 2 },
  leftColumnIntegrated: { width: '56%', maxWidth: 500 },
  leftColumnMobile: { paddingHorizontal: 14, paddingVertical: 10 },
  leftColumnDesktop: { padding: SPACING[6] },
  leftColumnDesktopFit: { paddingHorizontal: SPACING[6], paddingVertical: SPACING[4], gap: 6 },
  desktopFitTitle: { fontSize: 25, lineHeight: 30 },
  mobileCompactTitle: { fontSize: 19, lineHeight: 22 },
  subtitle: { maxWidth: 380 },
  mobileCompactSubtitle: { fontSize: 12, lineHeight: 15 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ctaRowAlignedRight: { alignSelf: 'flex-end' },
  ctaButton: { height: 36, minHeight: 36, paddingHorizontal: 18, paddingVertical: 0 },
  coverFill: { flex: 1, width: '100%', height: '100%', aspectRatio: undefined },
  srOnly: { position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' },
});
