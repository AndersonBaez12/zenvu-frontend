import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProductFavoriteButton } from '../../../components/catalog/ProductFavoriteButton';
import { Badge } from '../../../components/ui/Badge';
import { SafeImage } from '../../../components/ui/SafeImage';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';
import { getFloatingContactShadowStyle } from '../../../theme/shadows';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import type { Product } from '../../../types/domain';
import { formatDiscount } from '../../../utils/formatters';

export interface BuyerProductGalleryProps {
  readonly product: Product;
  readonly isFavorite: boolean;
  readonly onToggleFavorite: (productId: string) => void;
  readonly testID?: string;
}

/** Galería de producto comprador alineada con P01: foto flotante sin caja blanca + miniaturas suaves */
export function BuyerProductGallery({
  product,
  isFavorite,
  onToggleFavorite,
  testID = 'p11a-gallery',
}: BuyerProductGalleryProps): React.JSX.Element {
  const { colors, components, isDark, isHighContrast } = useTheme();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const media =
    product.media[Math.min(selectedIndex, product.media.length - 1)] ??
    product.media[0];
  const mediaSource = isDark && media.darkSource ? media.darkSource : media.source;
  const contactShadowStyle = getFloatingContactShadowStyle(isDark, 'card');
  const inactiveThumbBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;

  return (
    <SurfaceCard testID={testID} borderRadius={RADII.hero} elevation="card" contentStyle={styles.card}>
      <View style={styles.stage}>
        <View pointerEvents="none" style={[styles.contactShadow, contactShadowStyle]} />
        <SafeImage
          source={mediaSource}
          alt={media.alt}
          width={media.width}
          height={media.height}
          aspectRatio="4/3"
          fitMode="contain"
          priority="high"
          padding={14}
          style={styles.image}
          testID={`${testID}-image`}
        />
        {product.discountPercent ? (
          <Badge variant="discount" label={formatDiscount(product.discountPercent)} style={styles.discount} />
        ) : null}
        <ProductFavoriteButton
          productName={product.name}
          isFavorite={isFavorite}
          onPress={() => onToggleFavorite(product.id)}
          showPillBackground={false}
          pillSize={38}
          iconSize={22}
          style={styles.favorite}
          testID={`${testID}-favorite`}
        />
      </View>

      {product.media.length > 1 ? (
        <View testID={`${testID}-thumbnails`} style={styles.thumbnails}>
          {product.media.map((item, index) => {
            const active = selectedIndex === index;
            const thumbSource = isDark && item.darkSource ? item.darkSource : item.source;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Ver imagen ${index + 1} de ${product.name}`}
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedIndex(index)}
                style={[
                  styles.thumbButton,
                  {
                    backgroundColor: active ? colors.bgAccentSoft : colors.bgSubtle,
                    borderColor: active
                      ? isHighContrast
                        ? colors.borderInteractive
                        : colors.accentIcon
                      : inactiveThumbBorder,
                    borderWidth: active ? (isHighContrast ? 2 : 1.5) : components.borderWidth,
                  },
                ]}
              >
                <SafeImage
                  source={thumbSource}
                  alt={item.alt}
                  width={68}
                  height={50}
                  aspectRatio="4/3"
                  fitMode="contain"
                  padding={2}
                  style={styles.thumbImage}
                />
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <Text style={styles.srOnly}>{media.alt}</Text>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, gap: 12 },
  stage: { position: 'relative' },
  contactShadow: {
    position: 'absolute',
    left: '20%',
    right: '20%',
    bottom: 10,
    height: 18,
    borderRadius: RADII.pill,
  },
  image: { width: '100%' },
  discount: { position: 'absolute', top: 8, left: 8, zIndex: 3 },
  favorite: { top: 2, right: 2 },
  thumbnails: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  thumbButton: {
    width: 76,
    height: 58,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  thumbImage: { width: 68, height: 50 },
  srOnly: { position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' },
});
