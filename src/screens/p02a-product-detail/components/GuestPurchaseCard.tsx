import type { ReactNode } from 'react';
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Badge, Button, Icon, SurfaceCard } from '../../../components';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING, TOUCH_TARGETS } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { Product } from '../../../types/domain';
import {
  formatCop,
  formatDiscount,
  formatRating,
  formatReviewCountLong,
  formatStockCount,
} from '../../../utils/formatters';

export interface GuestPurchaseCardProps {
  readonly product: Product;
  readonly isGuest?: boolean;
  /** Contenido inyectado antes del aviso invitado y CTA (ej. descripción + bloque legal en móvil < 768px) */
  readonly beforeGuestNoticeSlot?: ReactNode;
  readonly onLoginToBuy: (productId: string) => void;
  readonly testID?: string;
}

function getPriceTransparencyNote(product: Product): string {
  const ivaSegment = product.includesIva
    ? 'Precio total en COP · IVA incluido.'
    : 'Precio expresado en COP.';

  if (product.shippingCostCop === 0) {
    return `${ivaSegment} Envío gratis a principales ciudades de Colombia.`;
  }
  if (product.shippingCostCop !== null && product.shippingCostCop > 0) {
    return `${ivaSegment} Envío informado desde ${formatCop(product.shippingCostCop)}.`;
  }
  return `${ivaSegment} El valor del envío se informa antes de pagar.`;
}

/**
 * Tarjeta principal de información y CTA de compra pública (Estándar ZENVU v1.2 §6.3):
 * - Único `<h1>` de P02A (nombre completo del producto sin truncar).
 * - Badge `Disponible` / `Agotado` con icono + texto, precio COP `tabular-nums`, stock honesto,
 *   aviso de invitado exacto y CTA en formato oración `Iniciar sesión para comprar`.
 */
export function GuestPurchaseCard({
  product,
  isGuest = true,
  beforeGuestNoticeSlot,
  onLoginToBuy,
  testID = 'p02a-purchase-card',
}: GuestPurchaseCardProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();

  const isOutOfStock =
    product.stockAvailable <= 0 ||
    product.availabilityStatus === 'out_of_stock';
  const hasOriginalPrice =
    product.originalPriceCop !== undefined &&
    product.originalPriceCop > product.priceCop;
  const hasDiscount =
    product.discountPercent !== undefined && product.discountPercent > 0;

  return (
    <SurfaceCard
      testID={testID}
      borderRadius={RADII.hero}
      elevation="card"
      contentStyle={styles.cardBody}
    >
      {/* Fila 1: Categoría · Vista pública + Estado de disponibilidad */}
      <View style={styles.metaRow}>
        <Text
          style={[
            typography.micro,
            styles.metaText,
            { color: colors.textSecondary },
          ]}
        >
          {`${product.categoryLabel} · Vista pública`}
        </Text>

        <Badge
          variant={isOutOfStock ? 'danger' : 'success'}
          label={isOutOfStock ? 'Agotado' : 'Disponible'}
          testID={`${testID}-availability-badge`}
        />
      </View>

      {product.isPersonalized ? (
        <Badge
          variant="editorial"
          label="Producto personalizado"
          testID={`${testID}-personalized-pill`}
        />
      ) : null}

      {/* Fila 2: Título único <h1> del producto (nunca truncar) */}
      <Text
        testID="p02a-product-title"
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 1 : undefined}
        accessibilityRole="header"
        style={[typography.pageTitle, { color: colors.textPrimary }]}
      >
        {product.detailTitle ?? product.name}
      </Text>

      {/* Fila 3: Calificación y conteo de reseñas */}
      <View
        style={styles.ratingRow}
        accessible
        accessibilityLabel={`Calificación ${formatRating(product.rating)} de 5 con ${product.reviewCount} reseñas`}
      >
        <Icon name="star" size={15} color={colors.accentIcon} />
        <Text
          style={[
            typography.bodyDense,
            TABULAR_NUMS_STYLE,
            { color: colors.textPrimary, fontWeight: '600' },
          ]}
        >
          {formatRating(product.rating)}
        </Text>
        <Text
          style={[
            typography.bodyDense,
            TABULAR_NUMS_STYLE,
            { color: colors.textSecondary },
          ]}
        >
          {formatReviewCountLong(product.reviewCount)}
        </Text>
      </View>

      {/* Fila 4: Bloque de precio en COP con transparencia Ley 1480 */}
      <View style={styles.priceSection}>
        <View style={styles.priceRow}>
          <Text
            testID="p02a-product-price"
            style={[
              typography.priceHero,
              styles.priceCurrent,
              { color: colors.priceTextOnSurface },
            ]}
          >
            {formatCop(product.priceCop)}
          </Text>

          {hasOriginalPrice ? (
            <Text
              testID="p02a-product-original-price"
              style={[
                typography.bodyDense,
                styles.strikePrice,
                TABULAR_NUMS_STYLE,
                { color: colors.textSecondary },
              ]}
            >
              {formatCop(product.originalPriceCop)}
            </Text>
          ) : null}

          {hasDiscount ? (
            <Badge
              variant="discount"
              label={formatDiscount(product.discountPercent ?? 0)}
            />
          ) : null}
        </View>

        <Text
          style={[
            typography.micro,
            TABULAR_NUMS_STYLE,
            { color: colors.textSecondary },
          ]}
        >
          {getPriceTransparencyNote(product)}
        </Text>
      </View>

      {/* Fila 5: Stock disponible */}
      <View
        testID="p02a-stock-block"
        style={[
          styles.stockRow,
          {
            backgroundColor: colors.bgSubtle,
            borderColor: colors.borderSubtle,
            borderWidth: components.borderWidth,
          },
        ]}
      >
        <View style={styles.stockLeft}>
          <Icon
            name="package"
            size={18}
            color={isOutOfStock ? colors.statusDanger : colors.accentIcon}
          />
          <Text
            style={[
              typography.bodyDense,
              { color: colors.textPrimary, fontWeight: '600' },
            ]}
          >
            Stock disponible
          </Text>
        </View>
        <Text
          style={[
            typography.bodyDense,
            TABULAR_NUMS_STYLE,
            {
              color: isOutOfStock ? colors.statusDanger : colors.textPrimary,
              fontWeight: '600',
            },
          ]}
        >
          {formatStockCount(product.stockAvailable)}
        </Text>
      </View>

      {/* Contenido previo obligatorio antes de comprar (descripción y bloque legal Ley 1480/2439 en móvil) */}
      {beforeGuestNoticeSlot ? (
        <View style={styles.beforeCtaSlot}>{beforeGuestNoticeSlot}</View>
      ) : null}

      {/* Fila 6: Aviso de invitado exacto */}
      {isGuest ? (
        <View
          testID="p02a-guest-notice"
          style={[
            styles.guestCallout,
            {
              backgroundColor: colors.bgAccentSoft,
              borderColor: colors.borderSubtle,
              borderWidth: components.borderWidth,
            },
          ]}
        >
          <Icon name="lock" size={18} color={colors.accentIcon} />
          <Text
            style={[
              typography.bodyDense,
              styles.guestText,
              { color: colors.textPrimary },
            ]}
          >
            Para comprar o reservar este producto debes iniciar sesión.
          </Text>
        </View>
      ) : null}

      {/* Fila 7: Botón CTA principal en formato oración */}
      <Button
        variant="primary"
        fullWidth
        disabled={isOutOfStock}
        label={
          isOutOfStock
            ? 'Producto sin stock disponible'
            : 'Iniciar sesión para comprar'
        }
        testID="p02a-login-to-buy-cta"
        onPress={() => onLoginToBuy(product.id)}
        style={styles.ctaButton}
      />
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  cardBody: {
    padding: SPACING[5],
    gap: SPACING[4],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  metaText: {
    fontWeight: '500',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceSection: {
    gap: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: SPACING[2.5],
  },
  priceCurrent: {
    flexShrink: 0,
  },
  strikePrice: {
    textDecorationLine: 'line-through',
  },
  stockRow: {
    borderRadius: RADII.lg,
    paddingHorizontal: 14,
    paddingVertical: SPACING[3],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  stockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  beforeCtaSlot: {
    width: '100%',
    gap: SPACING[3],
  },
  guestCallout: {
    borderRadius: RADII.lg,
    paddingHorizontal: 14,
    paddingVertical: SPACING[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2.5],
  },
  guestText: {
    flex: 1,
    minWidth: 0,
    fontWeight: '500',
  },
  ctaButton: {
    minHeight: TOUCH_TARGETS.ctaHeight,
    paddingVertical: 12,
  },
});
