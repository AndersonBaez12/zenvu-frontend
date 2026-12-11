import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getFloatingContactShadowStyle } from '../../theme/shadows';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { Product } from '../../types/domain';
import { formatCop, formatDiscount, formatRating, formatReviewCount } from '../../utils/formatters';
import { ProductFavoriteButton } from '../catalog/ProductFavoriteButton';
import { SafeImage } from '../ui/SafeImage';
import { SurfaceCard } from '../ui/SurfaceCard';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Icon } from '../icons/Icons';

export interface BuyerProductCardProps {
  readonly product: Product;
  readonly isFavorite: boolean;
  readonly cartQuantity: number;
  readonly isOffline?: boolean;
  readonly isSubmitting?: boolean;
  readonly compact?: boolean;
  readonly onSelect: (productId: string) => void;
  readonly onToggleFavorite: (productId: string) => void;
  readonly onAddToCart: (productId: string) => void;
  readonly testID?: string;
}

export function BuyerProductCard({
  product,
  isFavorite,
  cartQuantity,
  isOffline = false,
  isSubmitting = false,
  compact = false,
  onSelect,
  onToggleFavorite,
  onAddToCart,
  testID,
}: BuyerProductCardProps): React.JSX.Element {
  const { colors, typography, isDark } = useTheme();
  const media = product.media[0];
  const mediaSource = isDark && media.darkSource ? media.darkSource : media.source;
  const contactShadowStyle = getFloatingContactShadowStyle(isDark, 'card');
  const addLabel = compact ? 'Añadir' : cartQuantity > 0 ? `En carrito (${cartQuantity})` : 'Añadir al carrito';
  const webPressed = Platform.OS === 'web' ? {} : {};

  return (
    <SurfaceCard
      testID={testID ?? `buyer-product-card-${product.id}`}
      borderRadius={RADII.card}
      elevation="card"
      contentStyle={styles.cardContent}
    >
      <View style={styles.cardInner}>
        <Pressable
          testID={`buyer-product-open-${product.id}`}
          accessibilityRole="button"
          accessibilityLabel={`Ver ${product.name}, ${formatRating(product.rating)} estrellas, ${formatCop(product.priceCop)}`}
          onPress={() => onSelect(product.id)}
          {...webPressed}
          style={styles.productOpen}
        >
          <View style={styles.imageZone}>
            <View pointerEvents="none" style={[styles.contactShadow, contactShadowStyle]} />
            <SafeImage
              source={mediaSource}
              alt={media.alt}
              width={media.width}
              height={media.height}
              aspectRatio="4/3"
              fitMode="contain"
              padding={4}
              style={styles.productImage}
              testID={`buyer-product-image-${product.id}`}
            />
          </View>
          <View style={styles.productCopy}>
            <Text numberOfLines={2} ellipsizeMode="tail" style={[typography.bodyDense, styles.productName, { color: colors.textPrimary }]}>{product.name}</Text>
            <View style={styles.ratingRow}>
              <Icon name="star" size={14} color={colors.accentIcon} />
              <Text style={[typography.micro, styles.ratingText, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}>{formatRating(product.rating)}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatReviewCount(product.reviewCount)}</Text>
            </View>
            {product.originalPriceCop && product.originalPriceCop > product.priceCop ? (
              <Text style={[typography.micro, styles.oldPrice, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>{formatCop(product.originalPriceCop)}</Text>
            ) : null}
            <Text style={[typography.bodyDense, styles.price, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>{formatCop(product.priceCop)}</Text>
          </View>
        </Pressable>
        {product.discountPercent ? (
          <View pointerEvents="none" style={styles.discount}><Badge variant="discount" label={formatDiscount(product.discountPercent)} /></View>
        ) : null}
        <ProductFavoriteButton
          testID={`buyer-product-favorite-${product.id}`}
          productName={product.name}
          isFavorite={isFavorite}
          onPress={() => onToggleFavorite(product.id)}
          showPillBackground={false}
          pillSize={32}
          iconSize={20}
          style={styles.favorite}
        />
        <View style={styles.actionFooter}>
          <Button
            testID={`buyer-product-add-${product.id}`}
            variant={cartQuantity > 0 ? 'secondary' : 'primary'}
            fullWidth
            label={product.stockAvailable === 0 ? 'Agotado' : addLabel}
            accessibilityLabel={compact ? `Añadir ${product.name} al carrito` : undefined}
            disabled={product.stockAvailable === 0 || isOffline}
            isSubmitting={isSubmitting}
            confirmOnPress
            confirmLabel={compact ? undefined : 'Añadido'}
            onPress={() => onAddToCart(product.id)}
            leadingIcon={cartQuantity > 0 ? <Icon name="check" size={15} color={colors.accentIcon} /> : undefined}
            style={styles.addButton}
            textStyle={styles.addText}
          />
          {isOffline ? <Text style={[typography.micro, { color: colors.textSecondary, textAlign: 'center' }]}>Conéctate para agregar productos.</Text> : null}
        </View>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  cardContent: { padding: 0 },
  cardInner: { position: 'relative', minWidth: 0 },
  productOpen: { minWidth: 0, paddingBottom: 8 },
  imageZone: { width: '100%', position: 'relative', paddingTop: 6, paddingHorizontal: 4 },
  contactShadow: { position: 'absolute', left: '18%', right: '18%', bottom: 4, height: 14, borderRadius: RADII.pill },
  productImage: { width: '100%' },
  productCopy: { paddingHorizontal: SPACING[3], paddingTop: 7, gap: 5 },
  productName: { minHeight: 40, fontWeight: '600' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontWeight: '600' },
  oldPrice: { textDecorationLine: 'line-through' },
  price: { fontSize: 16, fontWeight: '700', flexShrink: 0 },
  discount: { position: 'absolute', top: 8, left: 8, zIndex: 3 },
  favorite: { top: 3, right: 3, zIndex: 5 },
  actionFooter: { paddingHorizontal: 10, paddingBottom: 10, gap: 5 },
  addButton: { minHeight: 44, paddingHorizontal: 8 },
  addText: { fontSize: 12, fontWeight: '600' },
});
