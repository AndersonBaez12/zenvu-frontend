import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { AccessibleModal } from '../ui/AccessibleModal';
import { Button } from '../ui/Button';

export interface PurchaseConditionEntry {
  readonly id: string;
  /** Identifica a qué producto aplica cuando se listan varios (checkout). */
  readonly productName?: string;
  readonly sellerName: string;
  readonly city: string;
  readonly verified: boolean;
  readonly deliveryPromiseText: string;
  readonly maxDeliveryCalendarDays: number;
  readonly isPersonalized: boolean;
  readonly preparationTime?: string;
  /** Producto bajo pedido sin plazo informado: se declara por confirmar. */
  readonly preparationTimePending?: boolean;
  readonly withdrawalNotice: string;
}

export interface PurchaseConditionsModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly entries: readonly PurchaseConditionEntry[];
  readonly testID?: string;
}

/**
 * Modal sólido compartido por `P02A`, `P11A` y `P12B` con el detalle completo de
 * vendedor verificado, plazo máximo de entrega, devoluciones/retracto (o excepción
 * para productos hechos bajo pedido) y garantía.
 */
export function PurchaseConditionsModal({
  visible,
  onClose,
  entries,
  testID = 'purchase-conditions-modal',
}: PurchaseConditionsModalProps): React.JSX.Element {
  const { colors, typography } = useTheme();

  return (
    <AccessibleModal
      visible={visible}
      title="Garantía y devoluciones"
      subtitle="Condiciones claras de entrega, devolución y respaldo antes de comprar."
      onClose={onClose}
      maxWidth={500}
      testID={testID}
    >
      <View style={styles.stack}>
        {entries.map((entry) => (
          <View
            key={entry.id}
            testID={`${testID}-entry-${entry.id}`}
            style={[
              styles.entryBox,
              { backgroundColor: colors.bgModalRow, borderColor: colors.divider },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={styles.sellerTitleWrap}>
                <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                  {entry.sellerName}
                </Text>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>
                  {entry.city}
                </Text>
              </View>
              {entry.verified ? (
                <View
                  style={[
                    styles.verifiedPill,
                    { backgroundColor: colors.bgAccentSoft },
                  ]}
                >
                  <Icon name="check" size={12} color={colors.accentIcon} />
                  <Text
                    style={[typography.micro, { color: colors.accentText }]}
                  >
                    Verificado
                  </Text>
                </View>
              ) : null}
            </View>

            <View
              style={[styles.divider, { backgroundColor: colors.divider }]}
            />

            {entry.productName ? (
              <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
                {entry.productName}
              </Text>
            ) : null}

            <View style={styles.detailBlock}>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                Entrega estimada y plazo máximo
              </Text>
              <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>
                {entry.deliveryPromiseText} · Máximo {entry.maxDeliveryCalendarDays} días calendario
                (tope máximo 30 días).
              </Text>
            </View>

            {entry.isPersonalized &&
            (entry.preparationTime || entry.preparationTimePending) ? (
              <View style={styles.detailBlock}>
                <Text style={[typography.micro, { color: colors.textSecondary }]}>
                  Tiempo de preparación
                </Text>
                <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>
                  {entry.preparationTime
                    ? `${entry.preparationTime} antes del despacho.`
                    : 'Está por confirmar.'}
                </Text>
              </View>
            ) : null}

            <View style={styles.detailBlock}>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                {entry.isPersonalized
                  ? 'Producto hecho bajo pedido'
                  : 'Política de devoluciones'}
              </Text>
              <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>
                {entry.withdrawalNotice}
              </Text>
            </View>
          </View>
        ))}

        <View
          style={[
            styles.warrantyRow,
            { backgroundColor: colors.bgModalRow, borderColor: colors.divider },
          ]}
        >
          <Icon name="shield" size={18} color={colors.textPrimary} />
          <Text
            style={[
              typography.bodyDense,
              { color: colors.textSecondary, flex: 1 },
            ]}
          >
            Todos los productos conservan garantía por calidad e idoneidad en Colombia.
          </Text>
        </View>

        <Button
          testID={`${testID}-close`}
          label="Entendido"
          variant="primary"
          fullWidth
          onPress={onClose}
        />
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  stack: { gap: SPACING[4] },
  entryBox: {
    borderRadius: RADII.category,
    borderWidth: 1,
    padding: SPACING[4],
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  sellerTitleWrap: { flex: 1, minWidth: 140, gap: 2 },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  divider: { height: 1, width: '100%' },
  detailBlock: { gap: 2 },
  warrantyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: RADII.category,
    borderWidth: 1,
    padding: SPACING[4],
  },
});
