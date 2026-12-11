import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { AccessibleModal } from '../ui/AccessibleModal';
import { Button } from '../ui/Button';

export interface HelpAndPrivacyModalProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly activeCaseReference?: string | null;
  readonly onWriteSupport?: () => boolean | Promise<boolean>;
  readonly testID?: string;
}

/**
 * Centro dedicado de privacidad, soporte (PQRS) y garantías.
 * Vive aparte sobre `AccessibleModal` sólido (`colors.bgModal`, cero blur) para mantener
 * `P10`, `P18` y `P18A` libres de bloques legales en primer plano.
 */
export function HelpAndPrivacyModal({
  visible,
  onClose,
  activeCaseReference = null,
  onWriteSupport,
  testID = 'help-and-privacy-modal',
}: HelpAndPrivacyModalProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [supportSent, setSupportSent] = React.useState(false);
  const [isSubmittingSupport, setIsSubmittingSupport] = React.useState(false);
  const [supportError, setSupportError] = React.useState<string | null>(null);

  const handleClose = (): void => {
    setSupportSent(false);
    setSupportError(null);
    onClose();
  };

  const handleWriteSupport = async (): Promise<void> => {
    if (!onWriteSupport || isSubmittingSupport) return;
    setIsSubmittingSupport(true);
    setSupportError(null);
    try {
      if (await onWriteSupport()) setSupportSent(true);
      else setSupportError('No pudimos enviar la solicitud. Inténtalo de nuevo.');
    } catch {
      setSupportError('No pudimos enviar la solicitud. Inténtalo de nuevo.');
    } finally {
      setIsSubmittingSupport(false);
    }
  };

  return (
    <AccessibleModal
      visible={visible}
      title="Privacidad y ayuda"
      subtitle="Tus datos personales, solicitudes y garantías en un solo lugar."
      onClose={handleClose}
      maxWidth={500}
      testID={testID}
    >
      <View style={styles.stack}>
        <View
          testID={`${testID}-support-section`}
          style={[
            styles.sectionBox,
            { backgroundColor: colors.bgModalRow, borderColor: colors.divider },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Icon name="shield" size={18} color={colors.textPrimary} />
            <Text style={[typography.sectionTitle, { color: colors.textPrimary, flexShrink: 1 }]}>
              Soporte y solicitudes
            </Text>
          </View>
          {activeCaseReference ? (
            <View style={styles.caseBlock}>
              <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
                Tienes una solicitud abierta en seguimiento por el equipo de ayuda (PQRS).
              </Text>
              <View
                testID={`${testID}-case-reference`}
                style={[
                  styles.caseRow,
                  { backgroundColor: colors.bgModal, borderColor: colors.divider },
                ]}
              >
                <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
                  Seguimiento
                </Text>
                <Text style={[typography.sectionTitle, { color: colors.textPrimary }]}>
                  Radicado {activeCaseReference}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.caseBlock}>
              <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
                Aún no tienes solicitudes registradas.
              </Text>
              {supportSent ? (
                <Text style={[typography.micro, { color: colors.statusSuccess }]}>
                  Recibimos tu solicitud. Te responderemos a tu correo registrado.
                </Text>
              ) : (
                onWriteSupport ? (
                  <Button
                    testID={`${testID}-write-support`}
                    label="Escribir a soporte"
                    variant="secondary"
                    isSubmitting={isSubmittingSupport}
                    disabled={isSubmittingSupport}
                    onPress={() => void handleWriteSupport()}
                  />
                ) : (
                  <Text testID={`${testID}-support-unavailable`} style={[typography.micro, { color: colors.textSecondary }]}>
                    No podemos enviar solicitudes desde esta vista. Para temas de datos personales, escribe a privacidad@zenvu.co.
                  </Text>
                )
              )}
              {supportError ? (
                <Text testID={`${testID}-support-error`} role="alert" style={[typography.micro, { color: colors.statusDanger }]}>
                  {supportError}
                </Text>
              ) : null}
            </View>
          )}
        </View>

        <View
          testID={`${testID}-privacy-section`}
          style={[
            styles.sectionBox,
            { backgroundColor: colors.bgModalRow, borderColor: colors.divider },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Icon name="lock" size={18} color={colors.textPrimary} />
            <Text style={[typography.sectionTitle, { color: colors.textPrimary, flexShrink: 1 }]}>
              Privacidad y datos personales
            </Text>
          </View>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Protegemos tu información conforme a la Ley 1581 de 2012. Puedes consultar,
            corregir, actualizar o eliminar tus datos personales cuando lo necesites y pedir
            revisión humana sobre tu reputación de cuenta.
          </Text>
          <Text style={[typography.micro, { color: colors.textPrimary }]}>
            Canal de privacidad: privacidad@zenvu.co
          </Text>
        </View>

        <View
          testID={`${testID}-guarantees-section`}
          style={[
            styles.sectionBox,
            { backgroundColor: colors.bgModalRow, borderColor: colors.divider },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Icon name="package" size={18} color={colors.textPrimary} />
            <Text style={[typography.sectionTitle, { color: colors.textPrimary, flexShrink: 1 }]}>
              Garantías y devoluciones
            </Text>
          </View>
          <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
            Tus compras cuentan con garantía por calidad e idoneidad y retracto dentro de los
            5 días hábiles posteriores a la entrega (reembolso en hasta 15 días calendario),
            salvo bienes confeccionados bajo pedido conforme a la Ley 1480 de 2011. Aparte del
            retracto, puedes pedir la devolución hasta 15 días después de la entrega.
          </Text>
        </View>

        <Button
          testID={`${testID}-close`}
          label="Entendido"
          variant="primary"
          fullWidth
          onPress={handleClose}
        />
      </View>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  stack: { gap: SPACING[4] },
  sectionBox: {
    borderRadius: RADII.category,
    borderWidth: 1,
    padding: SPACING[4],
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  caseBlock: { gap: 10 },
  caseRow: {
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2,
  },
});
