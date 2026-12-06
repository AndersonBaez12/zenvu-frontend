import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SurfaceCard } from '../../../components';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import type { Product } from '../../../types/domain';

export interface ProductDescriptionCardProps {
  readonly product: Product;
  /** Cuando true, renderiza embebido dentro de GuestPurchaseCard (< 768px) sin anidar SurfaceCard */
  readonly embedded?: boolean;
  readonly testID?: string;
}

/** Tarjeta de descripción y especificaciones clave del producto en P02A */
export function ProductDescriptionCard({
  product,
  embedded = false,
  testID = 'p02a-description-card',
}: ProductDescriptionCardProps): React.JSX.Element {
  const { colors, typography } = useTheme();

  const innerContent = (
    <>
      <Text
        role={Platform.OS === 'web' ? 'heading' : undefined}
        aria-level={Platform.OS === 'web' ? 2 : undefined}
        accessibilityRole="header"
        style={[typography.sectionTitle, { color: colors.textPrimary }]}
      >
        Descripción del producto
      </Text>
      <Text style={[typography.body, { color: colors.textPrimary }]}>
        {product.description}
      </Text>

      {product.specs && product.specs.length > 0 ? (
        <View style={styles.specsBlock}>
          <View
            style={[styles.specDivider, { backgroundColor: colors.divider }]}
          />
          <Text
            role={Platform.OS === 'web' ? 'heading' : undefined}
            aria-level={Platform.OS === 'web' ? 3 : undefined}
            accessibilityRole="header"
            style={[
              typography.bodyDense,
              { color: colors.textSecondary, fontWeight: '600' },
            ]}
          >
            Especificaciones clave
          </Text>
          {product.specs.map((spec) => (
            <View key={spec.label} style={styles.specRow}>
              <Text
                style={[
                  typography.bodyDense,
                  styles.specLabel,
                  { color: colors.textSecondary },
                ]}
              >
                {spec.label}
              </Text>
              <Text
                style={[
                  typography.bodyDense,
                  styles.specValue,
                  { color: colors.textPrimary },
                ]}
              >
                {spec.value}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </>
  );

  if (embedded) {
    return (
      <View testID={testID} style={styles.embeddedBody}>
        <View
          style={[styles.specDivider, { backgroundColor: colors.divider }]}
        />
        {innerContent}
      </View>
    );
  }

  return (
    <SurfaceCard
      testID={testID}
      borderRadius={RADII.hero}
      elevation="card"
      contentStyle={styles.descCardBody}
    >
      {innerContent}
    </SurfaceCard>
  );
}

const styles = StyleSheet.create({
  descCardBody: {
    padding: SPACING[5],
    gap: SPACING[3],
  },
  embeddedBody: {
    gap: SPACING[3],
    paddingTop: SPACING[1],
  },
  specsBlock: {
    gap: SPACING[2.5],
    marginTop: SPACING[1],
  },
  specDivider: {
    height: 1,
    width: '100%',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING[2],
  },
  specLabel: {
    fontWeight: '500',
  },
  specValue: {
    fontWeight: '600',
  },
});
