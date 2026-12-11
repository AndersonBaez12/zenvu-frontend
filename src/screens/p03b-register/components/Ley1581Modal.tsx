import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccessibleModal, AuthIcon, Button, Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';

export type Ley1581ModalTopic = 'arco' | 'terms';

export interface Ley1581ModalProps {
  readonly visible: boolean;
  readonly topic: Ley1581ModalTopic;
  readonly onClose: () => void;
  readonly testID?: string;
}

const PRIVACY_CONTROLS = [
  {
    id: 'access',
    title: 'Consultar',
    text: 'Conoce en cualquier momento los datos personales que guardamos en tu cuenta.',
  },
  {
    id: 'rectification',
    title: 'Corregir',
    text: 'Actualiza o corrige información incompleta o desactualizada.',
  },
  {
    id: 'cancellation',
    title: 'Eliminar',
    text: 'Solicita la eliminación de tus datos cuando quieras cerrar tu cuenta.',
  },
  {
    id: 'opposition',
    title: 'Dejar de recibir ofertas',
    text: 'Cancela las novedades por correo sin afectar el uso de tu cuenta.',
  },
] as const;

/**
 * Modal sólido (`AccessibleModal` + `SurfaceCard variant="modal"`) con información
 * clara de privacidad, control sobre datos personales y términos de uso de Zenvu.
 */
export function Ley1581Modal({
  visible,
  topic,
  onClose,
  testID = 'p03b-ley1581-modal',
}: Ley1581ModalProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();
  const responsive = useResponsive();
  const isPrivacy = topic === 'arco';

  return (
    <AccessibleModal
      visible={visible}
      onClose={onClose}
      title={
        isPrivacy ? 'Privacidad y datos personales' : 'Términos y privacidad'
      }
      subtitle={
        isPrivacy
          ? 'Cómo usamos tu información y cómo controlarla'
          : 'Lo esencial sobre comprar y vender en Zenvu'
      }
      placement={responsive.isMobileLayout ? 'sheet' : 'center'}
      maxWidth={460}
      testID={testID}
    >
      {isPrivacy ? (
        <View style={styles.section}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>
            Usamos tus datos únicamente para crear tu cuenta, proteger tus compras
            y mantener tu acceso seguro. Las novedades por correo son siempre opcionales.
          </Text>

          <View style={styles.rightsList}>
            {PRIVACY_CONTROLS.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.itemCard,
                  {
                    backgroundColor: colors.bgModalRow,
                    borderColor: colors.borderSubtle,
                    borderWidth: components.borderWidth,
                  },
                ]}
              >
                <AuthIcon
                  name="shield-check"
                  size={16}
                  color={colors.accentIcon}
                />
                <View style={styles.itemCopy}>
                  <Text
                    style={[
                      typography.micro,
                      { color: colors.textPrimary, fontWeight: '700' },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text style={[typography.micro, { color: colors.textSecondary }]}>
                    {item.text}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View
            testID={`${testID}-controller-info`}
            style={[
              styles.itemCard,
              {
                backgroundColor: colors.bgAccentSoft,
                borderColor: colors.borderSubtle,
                borderWidth: components.borderWidth,
              },
            ]}
          >
            <AuthIcon name="mail" size={16} color={colors.accentIcon} />
            <View style={styles.itemCopy}>
              <Text
                style={[
                  typography.micro,
                  { color: colors.textPrimary, fontWeight: '700' },
                ]}
              >
                Contacto de privacidad
              </Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                ¿Necesitas ayuda con tus datos? Escribe a privacidad@zenvu.co
                (Zenvu S.A.S., Colombia).
              </Text>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>
            Al crear tu cuenta aceptas las condiciones de compra, venta y entrega
            de Zenvu.
          </Text>

          <View style={styles.rightsList}>
            <View
              style={[
                styles.itemCard,
                {
                  backgroundColor: colors.bgModalRow,
                  borderColor: colors.borderSubtle,
                  borderWidth: components.borderWidth,
                },
              ]}
            >
              <Icon name="shield" size={16} color={colors.accentIcon} />
              <Text
                style={[
                  typography.micro,
                  styles.itemCopy,
                  { color: colors.textSecondary },
                ]}
              >
                Cada cuenta sirve para comprar o para vender por separado.
              </Text>
            </View>
            <View
              style={[
                styles.itemCard,
                {
                  backgroundColor: colors.bgModalRow,
                  borderColor: colors.borderSubtle,
                  borderWidth: components.borderWidth,
                },
              ]}
            >
              <Icon name="check" size={16} color={colors.accentIcon} />
              <Text
                style={[
                  typography.micro,
                  styles.itemCopy,
                  { color: colors.textSecondary },
                ]}
              >
                Si abres una tienda, empiezas en borrador y subes tus documentos
                solo cuando actives pagos.
              </Text>
            </View>
          </View>
        </View>
      )}

      <Button
        testID={`${testID}-close-confirm`}
        variant="primary"
        fullWidth
        label="Entendido"
        onPress={onClose}
      />
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  section: { gap: SPACING[3] },
  rightsList: { gap: SPACING[2] },
  itemCard: {
    borderRadius: RADII.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING[2.5],
  },
  itemCopy: { flex: 1, minWidth: 0, gap: 2 },
});
