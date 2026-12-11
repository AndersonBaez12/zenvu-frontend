import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import type { CompanyProduct } from '../../types/company';
import { AccessibleModal } from '../ui/AccessibleModal';
import { Button } from '../ui/Button';

/** Confirma antes de sacar un producto del catálogo. */
export function HideProductSheet({ product, onClose, onConfirm }: {
  readonly product: CompanyProduct | null;
  readonly onClose: () => void;
  readonly onConfirm: (productId: string) => Promise<unknown>;
}): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <AccessibleModal testID="hide-product" visible={product !== null} placement="sheet" title={product ? `¿Ocultar ${product.name}?` : ''} onClose={onClose}>
      <View style={styles.body}>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
          Sale del catálogo y los enlaces compartidos dejan de funcionar. Puedes volver a mostrarlo cuando quieras.
        </Text>
        <Button
          testID="hide-product-confirm"
          fullWidth
          label="Ocultar producto"
          onPress={() => {
            if (product) void onConfirm(product.id).then(onClose);
          }}
        />
        <Button testID="hide-product-cancel" variant="secondary" fullWidth label="Dejarlo visible" onPress={onClose} />
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({ body: { gap: 10 } });
