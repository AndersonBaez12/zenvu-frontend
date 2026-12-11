import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthHeading, Button } from '../../../components';
import { BurstOnMount, DrawCheck } from '../../../components/ui/Effects';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, SPACING } from '../../../theme/tokens';
import type { RegistrationRole } from '../../../types/auth';

export interface RegisterStepCompleteProps {
  readonly role: RegistrationRole;
  readonly displayName: string;
  readonly onGoToLogin: () => void;
  readonly onBack: () => void;
  /** Móvil: la vitrina reemplaza el círculo de éxito y el titular vive aquí */
  readonly isMobile?: boolean;
}

/** Paso 3 de P03B (`3 Finalizar`): confirmación de cuenta creada o empresa en borrador */
export function RegisterStepComplete({
  role,
  displayName,
  onGoToLogin,
  onBack,
  isMobile = false,
}: RegisterStepCompleteProps): React.JSX.Element {
  const { colors, components, typography } = useTheme();

  return (
    <View testID="p03b-step3-success" style={[styles.root, isMobile ? styles.rootMobile : null]}>
      {isMobile ? (
        <AuthHeading testID="p03b-heading">Tu cuenta está lista</AuthHeading>
      ) : (
        <View
          style={[
            styles.circle,
            {
              backgroundColor: colors.statusSuccessBg,
              borderColor: colors.statusSuccessBorder,
              borderWidth: Math.max(1, components.statusBorderWidth),
            },
          ]}
        >
          <DrawCheck size={28} color={colors.statusSuccess} />
          <BurstOnMount kind="sparks" color={colors.statusSuccess} />
        </View>
      )}

      <Text
        style={[
          typography.bodyDense,
          styles.message,
          isMobile ? styles.messageMobile : null,
          { color: colors.textSecondary },
        ]}
      >
        {role === 'seller'
          ? `Creamos ${displayName}. Está en revisión; mientras la aprobamos puedes armar tu catálogo.`
          : 'Ya puedes guardar favoritos y comprar cuando quieras.'}
      </Text>

      <Button
        testID="p03b-finish-login-cta"
        variant="primary"
        fullWidth
        label="Iniciar sesión"
        onPress={onGoToLogin}
        style={styles.primaryCta}
      />
      <Button
        testID="p03b-finish-back-cta"
        variant="secondary"
        fullWidth
        label="Volver"
        onPress={onBack}
        style={styles.secondaryCta}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    alignItems: 'center',
    gap: SPACING[3],
    paddingVertical: SPACING[2],
  },
  rootMobile: { alignItems: 'stretch', paddingVertical: 0 },
  messageMobile: { textAlign: 'left' },
  circle: {
    width: 52,
    height: 52,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryCta: { minHeight: 54 },
  secondaryCta: { minHeight: 52 },
});
