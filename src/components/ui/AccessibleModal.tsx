import type { ReactNode } from 'react';
import React, { useId } from 'react';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { type ModalPlacement, useModalMotion } from '../../hooks/useModalMotion';
import { getWebTransformOriginStyle } from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { MODAL_SCRIM, RADII, SPACING } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { Button } from './Button';
import { useWebModalFocusTrap } from './modalFocusTrap';
import { SurfaceCard } from './SurfaceCard';

export interface AccessibleModalProps {
  readonly visible: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
  readonly placement?: ModalPlacement;
  readonly maxWidth?: number;
  readonly contentStyle?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

/**
 * Dialog/sheet accesible multiplataforma (`docs/MOTION.md` §3.5):
 * - `animationType="none"` en `<Modal>` + `isMounted` para animar entrada (`220ms`) y salida (`160ms`).
 * - Focus trap Tab/Shift+Tab, foco inicial al abrir y retorno inmediato al cerrar o desmontar.
 * - Salto instantáneo sin escalado ni traslación cuando `reduceMotion === true`.
 */
export function AccessibleModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
  placement = 'center',
  maxWidth = 420,
  contentStyle,
  testID,
}: AccessibleModalProps): React.JSX.Element {
  const { colors, typography, reduceMotion } = useTheme();
  const titleId = useId();
  const dialogId = useId();

  useWebModalFocusTrap(visible, dialogId, onClose);
  const motion = useModalMotion(visible, placement, reduceMotion);

  const alignmentStyle: ViewStyle =
    placement === 'sheet'
      ? styles.alignSheet
      : placement === 'topRight'
        ? styles.alignTopRight
        : styles.alignCenter;

  const dialogRadius = placement === 'sheet' ? RADII.sheet : RADII.card;
  const webBackdropProps: Partial<PressableProps> =
    Platform.OS === 'web' ? ({ tabIndex: -1 } as Partial<PressableProps>) : {};

  return (
    <Modal
      visible={motion.isMounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[styles.overlay, alignmentStyle]}
      >
        <Animated.View
          pointerEvents={visible ? 'auto' : 'none'}
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: MODAL_SCRIM,
              opacity: motion.backdropOpacity,
            },
          ]}
        >
          <Pressable
            testID={testID ? `${testID}-backdrop` : 'accessible-modal-backdrop'}
            accessible={false}
            importantForAccessibility="no"
            onPress={onClose}
            {...webBackdropProps}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          testID={testID}
          nativeID={dialogId}
          accessibilityViewIsModal
          role={Platform.OS === 'web' ? 'dialog' : undefined}
          aria-modal={Platform.OS === 'web' && visible ? true : undefined}
          aria-hidden={Platform.OS === 'web' && !visible ? true : undefined}
          aria-labelledby={Platform.OS === 'web' ? titleId : undefined}
          style={[
            styles.dialogWrapper,
            placement === 'sheet'
              ? styles.sheetWrapper
              : { maxWidth, width: '100%' },
            getWebTransformOriginStyle(motion.origin),
            {
              opacity: motion.dialogOpacity,
              transform: [
                { translateY: motion.dialogTranslateY },
                { scale: motion.dialogScale },
              ],
            },
          ]}
        >
          <SurfaceCard
            variant="modal"
            borderRadius={dialogRadius}
            elevation="card"
            style={styles.card}
            contentStyle={[styles.cardContent, contentStyle]}
          >
            <View
              style={[styles.header, { borderBottomColor: colors.divider }]}
            >
              <View style={styles.headerTextWrap}>
                <Text
                  nativeID={titleId}
                  role={Platform.OS === 'web' ? 'heading' : undefined}
                  aria-level={Platform.OS === 'web' ? 2 : undefined}
                  accessibilityRole="header"
                  style={[
                    typography.sectionTitle,
                    { color: colors.textPrimary },
                  ]}
                >
                  {title}
                </Text>
                {subtitle ? (
                  <Text
                    style={[
                      typography.micro,
                      { color: colors.textSecondary, marginTop: 2 },
                    ]}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </View>

              <Button
                variant="icon"
                onPress={onClose}
                accessibilityLabel="Cerrar panel"
                testID={testID ? `${testID}-close` : 'accessible-modal-close'}
                leadingIcon={
                  <Icon name="close" size={18} color={colors.textPrimary} />
                }
              />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.body}
            >
              {children}
            </ScrollView>
          </SurfaceCard>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, padding: SPACING[4] },
  alignCenter: { justifyContent: 'center', alignItems: 'center' },
  alignSheet: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 0,
    paddingHorizontal: 0,
  },
  alignTopRight: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 68,
  },
  dialogWrapper: { maxHeight: '88%', zIndex: 2 },
  sheetWrapper: { width: '100%', maxWidth: 560 },
  // Ambas capas de la tarjeta deben encogerse hasta el `maxHeight` del diálogo para
  // que el `ScrollView` tenga un alto acotado y desplace el contenido largo.
  card: { flexShrink: 1 },
  cardContent: { maxHeight: '100%', flexShrink: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: SPACING[5],
    paddingVertical: SPACING[4],
    borderBottomWidth: 1,
  },
  headerTextWrap: { flex: 1, minWidth: 0 },
  body: { padding: SPACING[5], gap: SPACING[4] },
});
