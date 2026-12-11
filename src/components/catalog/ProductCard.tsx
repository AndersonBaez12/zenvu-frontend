import React, { useState } from 'react';
import type { GestureResponderEvent, StyleProp, ViewStyle } from 'react-native';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_OFFSET,
  MOTION_SCALE,
} from '../../theme/motion';
import { getFloatingContactShadowStyle } from '../../theme/shadows';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { createTypographyScale, TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { MediaAspectRatio, Product } from '../../types/domain';
import {
  formatCop,
  formatDiscount,
  formatRating,
  formatReviewCount,
} from '../../utils/formatters';
import { Icon } from '../icons/Icons';
import { Badge } from '../ui/Badge';
import { SafeImage } from '../ui/SafeImage';
import { SurfaceCard } from '../ui/SurfaceCard';
import { ProductFavoriteButton } from './ProductFavoriteButton';

export interface ProductCardProps {
  readonly product: Product;
  readonly isFavorite: boolean;
  readonly onPress: (productId: string) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly aspectRatio?: Extract<MediaAspectRatio, '4/3' | '16/10'>;
  /** Compacta el título a 1 línea uniforme (usado en P01 móvil para alinear 2.ª fila detrás del dock) */
  readonly singleLineTitle?: boolean;
  /** Sin efecto: se conserva por compatibilidad (la entrada animada se retiró). */
  readonly entranceIndex?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

/**
 * Tarjeta compartida de producto ZENVU (usada por P01 y P02 sin acoplar pantallas).
 * - Foco visible exterior (fuera del recorte de SurfaceCard) para cumplir WCAG 2.4.7 en web.
 * - Botón favorito >= 44x44 con `aria-pressed` (sin `aria-selected` inválido en button) y sin disparar `onPress`.
 * - Precios COP en `tabular-nums` sin truncar jamás.
 */
export function ProductCard({
  product,
  isFavorite,
  onPress,
  onToggleFavorite,
  aspectRatio = '4/3',
  singleLineTitle = false,
  style,
  testID,
}: ProductCardProps): React.JSX.Element {
  const { colors, accessibility, isDark, reduceMotion } = useTheme();
  const responsive = useResponsive();
  const [isCardFocused, setIsCardFocused] = useState<boolean>(false);
  const [isCardHovered, setIsCardHovered] = useState<boolean>(false);

  const scale = createTypographyScale(accessibility.fontScaleMultiplier, {
    readingMode: accessibility.readingMode,
    boldText: accessibility.boldText,
    isCompact: responsive.isCompact,
    isDesktop: responsive.isDesktopHeader,
  });

  const titleLineHeight = scale.cardTitle.lineHeight ?? 20;
  const titleUniformHeight = singleLineTitle
    ? titleLineHeight
    : titleLineHeight * 2;
  const strikeLineHeight = scale.priceStrike.lineHeight ?? 16;
  const primaryMedia = product.media[0];
  const isFloatingCutout = primaryMedia.fitMode === 'contain';
  const contactShadowStyle = getFloatingContactShadowStyle(isDark, 'card');
  const hasDiscount = (product.discountPercent ?? 0) > 0;
  const formattedPrice = formatCop(product.priceCop);
  const formattedOriginal =
    product.originalPriceCop !== undefined &&
    product.originalPriceCop > product.priceCop
      ? formatCop(product.originalPriceCop)
      : undefined;
  const mediaSource =
    isDark && primaryMedia.darkSource
      ? primaryMedia.darkSource
      : primaryMedia.source;

  const handleFavoritePress = (event?: GestureResponderEvent): void => {
    event?.stopPropagation?.();
    onToggleFavorite(product.id);
  };

  const cardTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const cardPressTransition = getWebTransitionStyle(
    ['transform', 'opacity'],
    MOTION_DURATION.press,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );
  const hoverLiftActive = isCardHovered && isFloatingCutout && !reduceMotion;
  const webPointerStyle: ViewStyle | undefined =
    Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : undefined;

  return (
    <View
      style={[
        styles.focusOuterShell,
        getWebFocusRingStyle(isCardFocused, colors.focusRing),
        style,
      ]}
    >
      <SurfaceCard
        testID={testID ?? `product-card-${product.id}`}
        borderRadius={RADII.card}
        elevation="card"
        style={styles.cardShell}
      >
        <View style={styles.mediaWrapper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${product.name}, precio ${formattedPrice}`}
            onPress={() => onPress(product.id)}
            onFocus={() => setIsCardFocused(true)}
            onBlur={() => setIsCardFocused(false)}
            onHoverIn={
              Platform.OS === 'web' ? () => setIsCardHovered(true) : undefined
            }
            onHoverOut={
              Platform.OS === 'web' ? () => setIsCardHovered(false) : undefined
            }
            testID={`product-card-press-${product.id}`}
            style={({ pressed }) => [
              styles.cardPressable,
              {
                opacity: pressed ? (reduceMotion ? 0.88 : 0.94) : 1,
                transform:
                  pressed && !reduceMotion
                    ? [{ scale: MOTION_SCALE.cardPress }]
                    : isCardHovered && !reduceMotion
                      ? [{ translateY: MOTION_OFFSET.productHoverY }]
                      : [{ scale: 1 }],
              },
              pressed ? cardPressTransition : cardTransition,
              webPointerStyle,
            ]}
          >
            <View
              style={[
                styles.imageZone,
                isFloatingCutout ? styles.imageZoneContain : null,
              ]}
            >
              {isFloatingCutout ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.contactShadow,
                    contactShadowStyle,
                    cardTransition,
                    hoverLiftActive
                      ? { opacity: 0.72, transform: [{ scaleX: 1.06 }] }
                      : null,
                  ]}
                />
              ) : null}
              <View
                style={[
                  styles.imageLiftWrap,
                  cardTransition,
                  isCardHovered && !reduceMotion
                    ? {
                        transform: [
                          { translateY: hoverLiftActive ? MOTION_OFFSET.cardHoverY : 0 },
                          { scale: MOTION_SCALE.mediaHover },
                        ],
                      }
                    : null,
                ]}
              >
                <SafeImage
                  source={mediaSource}
                  alt={primaryMedia.alt}
                  width={primaryMedia.width}
                  height={primaryMedia.height}
                  aspectRatio={aspectRatio}
                  fitMode={primaryMedia.fitMode}
                  padding={isFloatingCutout ? 2 : 0}
                  testID={`product-card-image-${product.id}`}
                />
              </View>
            </View>

            <View style={styles.body}>
              <Text
                numberOfLines={singleLineTitle ? 1 : 2}
                ellipsizeMode="tail"
                style={[
                  scale.cardTitle,
                  {
                    color: colors.textPrimary,
                    minHeight: titleUniformHeight,
                  },
                ]}
              >
                {product.name}
              </Text>

              <View
                style={styles.ratingRow}
                accessible
                accessibilityLabel={`Calificación ${formatRating(product.rating)} de 5 con ${product.reviewCount} reseñas`}
              >
                <Icon name="star" size={13} color={colors.accentIcon} />
                <Text
                  style={[
                    scale.micro,
                    styles.ratingValue,
                    TABULAR_NUMS_STYLE,
                    { color: colors.textPrimary },
                  ]}
                >
                  {formatRating(product.rating)}
                </Text>
                <Text
                  style={[
                    scale.micro,
                    TABULAR_NUMS_STYLE,
                    { color: colors.textSecondary },
                  ]}
                >
                  {formatReviewCount(product.reviewCount)}
                </Text>
              </View>

              <View style={styles.priceBlock}>
                {formattedOriginal ? (
                  <Text
                    style={[
                      scale.priceStrike,
                      {
                        color: colors.textSecondary,
                        minHeight: strikeLineHeight,
                      },
                    ]}
                  >
                    {formattedOriginal}
                  </Text>
                ) : (
                  <View
                    accessible={false}
                    importantForAccessibility="no-hide-descendants"
                    style={{ minHeight: strikeLineHeight }}
                  />
                )}
                <Text
                  testID={`product-card-price-${product.id}`}
                  style={[
                    scale.priceCard,
                    styles.priceCurrent,
                    { color: colors.priceTextOnSurface },
                  ]}
                >
                  {formattedPrice}
                </Text>
              </View>
            </View>
          </Pressable>

          {hasDiscount ? (
            <View pointerEvents="none" style={styles.discountBadgeSlot}>
              <Badge
                variant="discount"
                label={formatDiscount(product.discountPercent ?? 0)}
                testID={`product-card-discount-${product.id}`}
              />
            </View>
          ) : null}

          <ProductFavoriteButton
            testID={`product-card-favorite-${product.id}`}
            productName={product.name}
            isFavorite={isFavorite}
            onPress={handleFavoritePress}
            showPillBackground={!isFloatingCutout}
            pillSize={32}
            iconSize={isFloatingCutout ? 20 : 18}
            style={styles.favoriteSlot}
          />
        </View>
      </SurfaceCard>
    </View>
  );
}

const styles = StyleSheet.create({
  focusOuterShell: { width: '100%', minWidth: 0, borderRadius: RADII.card },
  cardShell: { width: '100%', minWidth: 0 },
  mediaWrapper: { position: 'relative', width: '100%' },
  cardPressable: { width: '100%', borderRadius: RADII.card },
  imageZone: { width: '100%', position: 'relative' },
  imageZoneContain: { paddingTop: 6, paddingHorizontal: 4 },
  imageLiftWrap: { width: '100%' },
  contactShadow: {
    position: 'absolute',
    left: '18%',
    right: '18%',
    bottom: 4,
    height: 14,
    borderRadius: RADII.pill,
  },
  discountBadgeSlot: { position: 'absolute', top: SPACING[2], left: SPACING[2], zIndex: 3 },
  favoriteSlot: { top: 2, right: 2 },
  body: { paddingHorizontal: SPACING[3], paddingTop: 4, paddingBottom: 10, gap: 3 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingValue: { fontWeight: '600' },
  priceBlock: { marginTop: 2, gap: 1, flexShrink: 0 },
  priceCurrent: { flexShrink: 0 },
});
