import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';
import { TextAction } from '../../../components/ui/ListParts';
import { useTheme } from '../../../theme/ThemeContext';
import { SPACING } from '../../../theme/tokens';

/** Resumen de las reglas de venta que la app ya aplica. Falta el texto legal definitivo. */
const POINTS: readonly string[] = [
  'No hay pago contra entrega: preparas un pedido cuando su compra está aprobada.',
  'En cada compra se cobra un solo envío por tienda: el más alto de tus productos sin envío gratis.',
  'El comprador puede devolver un producto entregado dentro de 15 días. Los personalizados no se devuelven.',
  'Tienes 8 días desde la guía de devolución para aprobarla u objetarla con evidencia.',
  'Primero se aplica la promoción y después el cupón, sin contar el envío.',
];

export function CommercialTerms(): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <TextAction testID="p03b-commercial-terms" label="Leer cómo se vende en ZENVU" onPress={() => setOpen(true)} />
      <AccessibleModal testID="p03b-commercial-terms-sheet" visible={open} placement="sheet" title="Cómo se vende en ZENVU" subtitle="Resumen. El documento legal completo está en preparación." onClose={() => setOpen(false)}>
        <View style={styles.list}>
          {POINTS.map((point) => <Text key={point} style={[typography.bodyDense, { color: colors.textPrimary }]}>• {point}</Text>)}
        </View>
        <Button fullWidth label="Entendido" onPress={() => setOpen(false)} />
      </AccessibleModal>
    </>
  );
}

const styles = StyleSheet.create({ list: { gap: SPACING[1] } });
