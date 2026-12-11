import React from 'react';
import { TextAction } from '../../../components/ui/ListParts';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/ui/Button';
import { SafeImage } from '../../../components/ui/SafeImage';
import { SurfaceCard } from '../../../components/ui/SurfaceCard';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { CartItem } from '../../../types/buyer';
import { formatCop } from '../../../utils/formatters';

export interface CartItemRowProps {
  readonly item: CartItem;
  readonly onUpdateQuantity?: (productId: string, quantity: number) => void;
  readonly onRequestRemove: (item: CartItem) => void;
  readonly onEditText?: (item: CartItem) => void;
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRequestRemove,
  onEditText,
}: CartItemRowProps): React.JSX.Element {
  const { colors, typography, components, isDark, isHighContrast, reduceTransparency } = useTheme();
  const subtleBorder = isHighContrast
    ? colors.borderInteractive
    : isDark
      ? colors.borderSubtle
      : colors.divider;
  const stepperBg =
    isHighContrast || reduceTransparency || isDark
      ? colors.bgSubtle
      : 'rgba(255, 255, 255, 0.68)';

  return (
    <SurfaceCard testID={`p12a-cart-item-${item.productId}`} contentStyle={styles.itemCard}>
      <View style={styles.itemTopRow}>
        <SafeImage
          testID={`p12a-cart-image-${item.productId}`}
          source={item.product.media[0].source}
          alt={item.product.media[0].alt}
          width={68}
          height={68}
          aspectRatio="1/1"
          fitMode="contain"
          borderRadius={RADII.md}
          padding={2}
          style={styles.thumbnail}
        />
        <View style={styles.itemCopy}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
            {item.product.name}
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            {item.product.seller.commercialName}
          </Text>
          {item.variantLabel ? <Text style={[typography.micro, { color: colors.textSecondary }]}>{item.variantLabel}</Text> : null}
          {item.personalization ? (
            <>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>Personalización: {item.personalization.text}</Text>
              {onEditText ? <TextAction testID={`p12a-edit-text-${item.lineId ?? item.productId}`} label="Cambiar texto" accessibilityLabel={`Cambiar la personalización de ${item.product.name}`} onPress={() => onEditText(item)} /> : null}
            </>
          ) : null}
          <Text
            style={[
              typography.bodyDense,
              { color: colors.priceTextOnSurface, fontWeight: '700' },
              TABULAR_NUMS_STYLE,
            ]}
          >
            {formatCop(item.lineTotalCop)}
          </Text>
        </View>
      </View>

      <View style={[styles.itemFooter, { borderTopColor: colors.divider }]}>
        <View
          style={[
            styles.stepperCapsule,
            {
              backgroundColor: stepperBg,
              borderColor: subtleBorder,
              borderWidth: components.borderWidth,
            },
          ]}
        >
          <Button
            testID={`p12a-decrease-${item.productId}`}
            variant="ghost"
            label="−"
            accessibilityLabel={`Reducir ${item.product.name}`}
            disabled={item.quantity <= 1}
            onPress={() => onUpdateQuantity?.(item.lineId ?? item.productId, item.quantity - 1)}
            style={styles.stepButton}
          />
          <Text
            accessibilityLabel={`${item.quantity} unidades`}
            style={[typography.bodyDense, styles.quantity, { color: colors.textPrimary }, TABULAR_NUMS_STYLE]}
          >
            {item.quantity}
          </Text>
          <Button
            testID={`p12a-increase-${item.productId}`}
            variant="ghost"
            label="+"
            accessibilityLabel={`Aumentar ${item.product.name}`}
            disabled={item.quantity >= Math.min(10, item.product.stockAvailable)}
            onPress={() => onUpdateQuantity?.(item.lineId ?? item.productId, item.quantity + 1)}
            style={styles.stepButton}
          />
        </View>

        <Button
          testID={`p12a-remove-${item.productId}`}
          variant="ghost"
          label="Quitar"
          onPress={() => onRequestRemove(item)}
          textStyle={{ color: colors.textSecondary }}
          style={styles.removeButton}
        />
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  itemCard: { gap: SPACING[3], padding: SPACING[4] },
  itemTopRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING[3] },
  thumbnail: { width: 68, height: 68, flexShrink: 0 },
  itemCopy: { flex: 1, minWidth: 0, gap: 4 },
  itemFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  stepperCapsule: { flexDirection: 'row', alignItems: 'center', borderRadius: RADII.pill, paddingHorizontal: 2 },
  stepButton: { minWidth: 44, minHeight: 44, paddingHorizontal: 10 },
  quantity: { minWidth: 28, textAlign: 'center', fontWeight: '700' },
  removeButton: { paddingHorizontal: 10 },
});
