import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';

export interface CartConfirmDialogProps {
  readonly visible: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export function CartConfirmDialog({ visible, title, message, confirmLabel, onCancel, onConfirm }: CartConfirmDialogProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const responsive = useResponsive();
  return (
    <AccessibleModal visible={visible} title={title} onClose={onCancel} placement={responsive.isMobileLayout ? 'sheet' : 'center'} maxWidth={420} testID="p12a-confirm-dialog">
      <View style={styles.content}>
        <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>{message}</Text>
        <View style={styles.actions}>
          <Button testID="p12a-confirm-cancel" label="Cancelar" variant="secondary" onPress={onCancel} style={styles.button} />
          <Button testID="p12a-confirm-accept" label={confirmLabel} variant="primary" onPress={onConfirm} style={styles.button} />
        </View>
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({ content: { gap: 16 }, actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, button: { flex: 1, minWidth: 120 } });
