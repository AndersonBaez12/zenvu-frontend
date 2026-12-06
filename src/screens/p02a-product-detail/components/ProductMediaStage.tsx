import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Badge, Icon, SafeImage, SurfaceCard } from '../../../components';
import { useFavoritePop } from '../../../hooks/useFavoritePop';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import {
  getDuration,
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_EASING_CSS,
  MOTION_SCALE,
  NATIVE_DRIVER,
} from '../../../theme/motion';
import { getFloatingContactShadowStyle } from '../../../theme/shadows';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import type { Product } from '../../../types/domain';
import { formatDiscount } from '../../../utils/formatters';

export interface ProductMediaStageProps {
  readonly product: Product;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (productId: string) => void;
  readonly testID?: string;
}

/**
 * Galería protagonista de P02A (Estándar ZENVU v1.2 §6.3):
 * - Imagen limpia `4/3` sobre `SurfaceCard` (cero cajas grises disonantes).
 * - Badge descuento y botón favorito `>= 44x44` con `aria-pressed` y foco visible AA.
 * - Miniaturas manuales cuando existen múltiples vistas (sin auto-rotación).
 */
export function ProductMediaStage({
  product,
  isFavorite,
  onToggleFavorite,
  testID = 'p02a-media-stage',
}: ProductMediaStageProps): React.JSX.Element {
  const { colors, components, isDark, reduceMotion } = useTheme();
  const responsive = useResponsive();
  const [activeMediaIndex, setActiveMediaIndex] = useState<number>(0);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [product.id]);

  const safeIndex = Math.min(activeMediaIndex, product.media.length - 1);
  const activeMedia = product.media[safeIndex] ?? product.media[0];
  const isFloatingCutout = activeMedia.fitMode === 'contain';
  const contactShadowStyle = getFloatingContactShadowStyle(isDark, 'stage');
  const favPopScale = useFavoritePop(isFavorite, reduceMotion);

  const mediaOpacity = useRef(new Animated.Value(1)).current;
  const mediaScale = useRef(new Animated.Value(1)).current;
  const prevMediaKeyRef = useRef<string>(`${product.id}:${safeIndex}`);

  useEffect(() => {
    const currentKey = `${product.id}:${safeIndex}`;
    const prevKey = prevMediaKeyRef.current;
    prevMediaKeyRef.current = currentKey;
    if (prevKey === currentKey || !prevKey.startsWith(`${product.id}:`)) {
      mediaOpacity.setValue(1);
      mediaScale.setValue(1);
      return undefined;
    }

    if (reduceMotion) {
      mediaOpacity.setValue(1);
      mediaScale.setValue(1);
      return undefined;
    }

    mediaOpacity.setValue(0.25);
    mediaScale.setValue(0.992);
    const dur = getDuration(MOTION_DURATION.media, reduceMotion);
    const anim = Animated.parallel([
      Animated.timing(mediaOpacity, {
        toValue: 1,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.timing(mediaScale, {
        toValue: 1,
        duration: dur,
        easing: MOTION_EASING.easeOutCubic,
        useNativeDriver: NATIVE_DRIVER,
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [mediaOpacity, mediaScale, product.id, reduceMotion, safeIndex]);

  const thumbTransition = getWebTransitionStyle(
    ['transform', 'opacity', 'border-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const pressTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.press,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const hasDiscount =
    product.discountPercent !== undefined && product.discountPercent > 0;
  const radius = responsive.isDesktopHeader ? RADII.sheet : RADII.hero;

  const webFavoriteAria =
    Platform.OS === 'web' ? { 'aria-pressed': isFavorite } : {};

  return (
    <View testID={testID} style={styles.root}>
      <SurfaceCard
        borderRadius={radius}
        elevation="card"
        style={styles.stageCard}
      >
        <View style={styles.stageInner}>
          {isFloatingCutout ? (
            <View
              pointerEvents="none"
              style={[styles.contactShadow, contactShadowStyle]}
            />
          ) : null}
          <Animated.View
            style={{
              opacity: mediaOpacity,
              transform: [{ scale: mediaScale }],
            }}
          >
            <SafeImage
              source={
                isDark && activeMedia.darkSource
                  ? activeMedia.darkSource
                  : activeMedia.source
              }
              alt={activeMedia.alt}
              width={activeMedia.width}
              height={activeMedia.height}
              aspectRatio="4/3"
              fitMode={activeMedia.fitMode}
              priority="high"
              padding={isFloatingCutout ? 24 : 0}
              testID={`${testID}-main-image`}
            />
          </Animated.View>

          {hasDiscount ? (
            <View pointerEvents="none" style={styles.discountSlot}>
              <Badge
                variant="discount"
                label={formatDiscount(product.discountPercent ?? 0)}
                testID={`${testID}-discount`}
              />
            </View>
          ) : null}

          <Pressable
            testID={`${testID}-favorite`}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite
                ? `Quitar ${product.name} de favoritos`
                : `Guardar ${product.name} en favoritos`
            }
            onPress={() => onToggleFavorite(product.id)}
            onFocus={() => setFocusedKey('fav')}
            onBlur={() => setFocusedKey(null)}
            {...webFavoriteAria}
            style={({ pressed }) => [
              styles.favoriteButton,
              {
                opacity: pressed ? (reduceMotion ? 0.8 : 0.82) : 1,
                transform:
                  pressed && !reduceMotion
                    ? [{ scale: MOTION_SCALE.heartPress }]
                    : [{ scale: 1 }],
              },
              pressed ? pressTransition : thumbTransition,
              getWebFocusRingStyle(focusedKey === 'fav', colors.focusRing, {
                offset: 1,
              }),
            ]}
          >
            <Animated.View
              style={[
                styles.favoriteVisualPill,
                {
                  backgroundColor: colors.bgSurface,
                  borderColor: colors.borderSubtle,
                  borderWidth: components.borderWidth,
                  transform: [{ scale: favPopScale }],
                },
              ]}
            >
              <Icon
                name={isFavorite ? 'heart-filled' : 'heart'}
                size={20}
                color={isFavorite ? colors.accentIcon : colors.textPrimary}
              />
            </Animated.View>
          </Pressable>
        </View>
      </SurfaceCard>

      {product.media.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbRow}
        >
          {product.media.map((item, idx) => {
            const isSelected = idx === safeIndex;
            const thumbKey = `thumb-${item.id}`;
            const webCurrent =
              Platform.OS === 'web' && isSelected
                ? { 'aria-current': 'true' as const }
                : {};

            return (
              <Pressable
                key={item.id}
                testID={`${testID}-thumb-${idx}`}
                accessibilityRole="button"
                accessibilityLabel={`Ver imagen ${idx + 1} de ${product.media.length}: ${item.alt}`}
                onPress={() => setActiveMediaIndex(idx)}
                onFocus={() => setFocusedKey(thumbKey)}
                onBlur={() => setFocusedKey(null)}
                {...webCurrent}
                style={({ pressed }) => [
                  styles.thumbButton,
                  {
                    backgroundColor: colors.bgSurface,
                    borderColor: isSelected
                      ? colors.accentIcon
                      : colors.borderSubtle,
                    borderWidth: isSelected ? 2 : components.borderWidth,
                    opacity: pressed ? 0.86 : 1,
                    transform:
                      pressed && !reduceMotion
                        ? [{ scale: MOTION_SCALE.tilePress }]
                        : [{ scale: 1 }],
                  },
                  pressed ? pressTransition : thumbTransition,
                  getWebFocusRingStyle(
                    focusedKey === thumbKey,
                    colors.focusRing,
                  ),
                ]}
              >
                <SafeImage
                  source={
                    isDark && item.darkSource ? item.darkSource : item.source
                  }
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  aspectRatio="4/3"
                  fitMode={item.fitMode}
                  padding={item.fitMode === 'contain' ? 4 : 0}
                />
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: SPACING[3],
  },
  stageCard: {
    width: '100%',
  },
  stageInner: {
    position: 'relative',
    width: '100%',
  },
  contactShadow: {
    position: 'absolute',
    left: '20%',
    right: '20%',
    bottom: 14,
    height: 18,
    borderRadius: RADII.pill,
  },
  discountSlot: {
    position: 'absolute',
    top: 14,
    left: 14,
    zIndex: 3,
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: TOUCH_TARGETS.min,
    height: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  favoriteVisualPill: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbRow: {
    flexDirection: 'row',
    gap: SPACING[2.5],
    paddingVertical: 2,
  },
  thumbButton: {
    width: 72,
    height: 54,
    borderRadius: RADII.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
