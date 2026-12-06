import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Badge, Icon, SurfaceCard } from '../../../components';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { Product } from '../../../types/domain';

export interface ProductLegalNoticeCardProps {
  readonly product: Product;
  readonly testID?: string;
}

/**
 * Bloque legal obligatorio Ley 1480 de 2011 y Ley 2439 de 2024:
 * - Identificación del vendedor (nombre comercial, ciudad y verificación).
 * - Plazo máximo de entrega (<= 30 días calendario).
 * - Derecho de retracto (5 días hábiles, reembolso <= 15 días calendario previa devolución física)
 *   O excepción por producto personalizado (Art. 47 numeral 3 + `tiempoPreparacion`).
 */
export function ProductLegalNoticeCard({
  product,
  testID = 'p02a-legal-card',
}: ProductLegalNoticeCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const { seller } = product;
  const { withdrawalPolicy } = seller;
  const isPersonalized =
    product.isPersonalized || withdrawalPolicy.isPersonalizedException;
  const prepTime =
    product.tiempoPreparacion ?? withdrawalPolicy.tiempoPreparacion;

  return (
    <SurfaceCard
      testID={testID}
      variant="subtle"
      borderRadius={RADII.category}
      elevation="none"
      contentStyle={styles.container}
    >
      <Text
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 2 : undefined}
        accessibilityRole="header"
        style={[
          typography.bodyDense,
          styles.sectionHeading,
          { color: colors.textSecondary },
        ]}
      >
        Información comercial y garantías
      </Text>

      {/* Fila 1: Identificación del vendedor */}
      <View style={styles.row} testID={`${testID}-seller`}>
        <View style={styles.iconSlot}>
          <Icon name="shield" size={18} color={colors.accentIcon} />
        </View>
        <View style={styles.rowBody}>
          <View style={styles.sellerHeader}>
            <Text
              style={[
                typography.bodyDense,
                styles.rowTitle,
                { color: colors.textPrimary },
              ]}
            >
              {`${seller.commercialName} · ${seller.city}`}
            </Text>
            {seller.verified ? (
              <Badge
                variant="success"
                label={seller.verificationLabel}
                testID={`${testID}-verified-badge`}
              />
            ) : null}
          </View>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            Comercio identificado en Colombia conforme al Estatuto del
            Consumidor.
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      {/* Fila 2: Plazo máximo de entrega */}
      <View style={styles.row} testID={`${testID}-delivery`}>
        <View style={styles.iconSlot}>
          <Icon name="clock" size={18} color={colors.accentIcon} />
        </View>
        <View style={styles.rowBody}>
          <Text
            style={[
              typography.bodyDense,
              styles.rowTitle,
              { color: colors.textPrimary },
            ]}
          >
            Plazo máximo de entrega
          </Text>
          <Text
            style={[
              typography.micro,
              TABULAR_NUMS_STYLE,
              { color: colors.textSecondary },
            ]}
          >
            {seller.deliveryPromiseText}
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      {/* Fila 3: Derecho de retracto o Excepción por producto personalizado */}
      <View style={styles.row} testID={`${testID}-withdrawal`}>
        <View style={styles.iconSlot}>
          <Icon
            name={isPersonalized ? 'alert' : 'refresh'}
            size={18}
            color={isPersonalized ? colors.statusWarning : colors.accentIcon}
          />
        </View>
        <View style={styles.rowBody}>
          <View style={styles.sellerHeader}>
            <Text
              style={[
                typography.bodyDense,
                styles.rowTitle,
                { color: colors.textPrimary },
              ]}
            >
              {isPersonalized
                ? 'Condición especial de retracto'
                : 'Derecho de retracto'}
            </Text>
            {isPersonalized ? (
              <Badge
                variant="warning"
                label="Producto personalizado"
                testID={`${testID}-personalized-badge`}
              />
            ) : null}
          </View>

          {isPersonalized && prepTime ? (
            <Text
              testID={`${testID}-prep-time`}
              style={[
                typography.micro,
                TABULAR_NUMS_STYLE,
                styles.prepTime,
                { color: colors.textPrimary },
              ]}
            >
              {`Tiempo de preparación estimado: ${prepTime}.`}
            </Text>
          ) : null}

          <Text
            style={[
              typography.micro,
              TABULAR_NUMS_STYLE,
              { color: colors.textSecondary },
            ]}
          >
            {withdrawalPolicy.legalNotice}
          </Text>
        </View>
      </View>
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING[4],
    gap: SPACING[3],
  },
  sectionHeading: {
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING[3],
  },
  iconSlot: {
    paddingTop: 2,
    flexShrink: 0,
  },
  rowBody: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  sellerHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING[2],
  },
  rowTitle: {
    fontWeight: '600',
    flexShrink: 1,
  },
  prepTime: {
    fontWeight: '600',
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
