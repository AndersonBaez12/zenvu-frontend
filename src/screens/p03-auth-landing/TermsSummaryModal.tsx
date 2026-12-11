import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccessibleModal, Button } from '../../components';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { SPACING } from '../../theme/tokens';

export interface TermsSummaryModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
}

/** Modal sólido de términos y privacidad para P03 */
export function TermsSummaryModal({
  visible,
  onClose,
}: TermsSummaryModalProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title="Términos y privacidad"
      subtitle="Lo esencial antes de usar tu cuenta"
      placement={responsive.isMobileLayout ? 'sheet' : 'center'}
      maxWidth={440}
      testID="p03-terms-modal"
    >
      <View style={styles.modalBody}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>
          Cómo funciona tu cuenta en Zenvu:
        </Text>
        <View style={styles.modalList}>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            • Cada cuenta sirve para comprar o para vender por separado.
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            • Puedes consultar, corregir o eliminar tus datos personales cuando quieras.
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            • Si abres una tienda, empiezas en borrador y subes documentos solo al activar pagos.
          </Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            • Para consultas sobre privacidad, escribe a privacidad@zenvu.co.
          </Text>
        </View>
        <Button
          testID="p03-terms-modal-accept"
          variant="primary"
          fullWidth
          label="Entendido"
          onPress={onClose}
        />
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  modalBody: { gap: SPACING[3] },
  modalList: { gap: SPACING[2] },
});
