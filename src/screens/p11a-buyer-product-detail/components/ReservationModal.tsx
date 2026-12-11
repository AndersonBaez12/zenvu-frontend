import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../../theme/typography';
import type { Product } from '../../../types/domain';
import type { ReservationRequestPayload } from '../../../types/buyer';
import { formatCop } from '../../../utils/formatters';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';
import { Icon } from '../../../components/icons/Icons';

export interface ReservationModalProps {
  readonly visible: boolean;
  readonly product: Product;
  readonly quantity: number;
  /** Variante y personalización elegidas en la ficha. */
  readonly options?: Pick<ReservationRequestPayload, 'variantId' | 'personalization'>;
  readonly optionsLabel?: string;
  readonly isSubmitting?: boolean;
  readonly onClose: () => void;
  readonly onConfirm: (payload: ReservationRequestPayload) => Promise<boolean> | boolean;
  readonly testID?: string;
}

export function ReservationModal({ visible, product, quantity, options, optionsLabel, isSubmitting = false, onClose, onConfirm, testID = 'p11a-reservation-modal' }: ReservationModalProps): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const responsive = useResponsive();
  const [accepted, setAccepted] = useState(false);
  const totalCop = product.priceCop * quantity;
  useEffect(() => {
    setAccepted(false);
  }, [visible, product.id, product.priceCop, quantity]);
  const depositCop = Math.round(totalCop * 0.2);
  const remainingCop = totalCop - depositCop;
  const payload: ReservationRequestPayload = {
    productId: product.id,
    ...options,
    quantity,
    depositCop,
    remainingCop,
    sellerConditions: `Guardamos tu unidad de ${product.name} por 7 días. Nunca cobramos el saldo sin tu permiso: tú decides cuándo pagarlo antes del envío.`,
  };
  const checkboxAria = Platform.OS === 'web' ? { 'aria-checked': accepted } : {};

  const handleClose = (): void => {
    setAccepted(false);
    onClose();
  };

  const handleConfirm = async (): Promise<void> => {
    const created = await onConfirm(payload);
    if (created) {
      handleClose();
    }
  };

  return (
    <AccessibleModal visible={visible} onClose={handleClose} title="Reservar producto" subtitle="Sepáralo hoy con un abono del 20 %." placement={responsive.isMobileLayout ? 'sheet' : 'center'} maxWidth={480} testID={testID}>
      <View style={styles.content}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{product.name} · {quantity} {quantity === 1 ? 'unidad' : 'unidades'}</Text>
        {optionsLabel ? <Text style={[typography.micro, { color: colors.textSecondary }]}>{optionsLabel}</Text> : null}
        <View style={[styles.amounts, { backgroundColor: colors.bgModalRow, borderColor: colors.divider, borderWidth: components.borderWidth }]}>
          <AmountRow label="Total" value={formatCop(totalCop)} />
          <AmountRow label="Abonas hoy (20 %)" value={formatCop(depositCop)} strong />
          <AmountRow label="Pagas antes del envío (80 %)" value={formatCop(remainingCop)} />
        </View>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{payload.sellerConditions}</Text>
        <Pressable testID={`${testID}-accept`} accessibilityRole="checkbox" accessibilityState={{ checked: accepted }} accessibilityLabel="Entiendo cómo funciona la reserva" onPress={() => setAccepted((current) => !current)} {...checkboxAria} style={styles.acceptRow}>
          <View style={[styles.checkbox, { borderColor: accepted ? colors.accentIcon : colors.borderInteractive, backgroundColor: accepted ? colors.bgAccentSoft : colors.bgInput, borderWidth: Math.max(1, components.borderWidth) }]}>
            {accepted ? <Icon name="check" size={14} color={colors.accentIcon} /> : null}
          </View>
          <Text style={[typography.micro, { color: colors.textPrimary, flex: 1 }]}>Entiendo cómo funciona la reserva.</Text>
        </Pressable>
        <Button fullWidth label={`Crear reserva con abono de ${formatCop(depositCop)}`} disabled={!accepted} isSubmitting={isSubmitting} onPress={() => void handleConfirm()} />
      </View>
    </AccessibleModal>
  );
}

function AmountRow({ label, value, strong = false }: { readonly label: string; readonly value: string; readonly strong?: boolean }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return <View style={styles.amountRow}><Text style={[strong ? typography.bodyDense : typography.micro, { color: strong ? colors.textPrimary : colors.textSecondary, fontWeight: strong ? '700' : '500', flex: 1 }]}>{label}</Text><Text style={[strong ? typography.bodyDense : typography.micro, { color: colors.priceTextOnSurface, fontWeight: '700', flexShrink: 0 }, TABULAR_NUMS_STYLE]}>{value}</Text></View>;
}

const styles = StyleSheet.create({ content: { gap: 13 }, amounts: { padding: 12, borderRadius: RADII.md, gap: 9 }, amountRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }, acceptRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, paddingVertical: 5 }, checkbox: { width: 22, height: 22, borderRadius: RADII.sm, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }, });
