import type { ReactNode } from 'react';
import React, { useEffect, useId, useRef, useState } from 'react';
import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
import { Shake } from './Effects';

export interface GlassTextFieldProps {
  readonly label?: string;
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly placeholder?: string;
  readonly leadingIcon?: ReactNode | ((focused: boolean) => ReactNode);
  readonly prefixText?: string;
  readonly error?: string | null;
  readonly errorTestID?: string;
  readonly multiline?: boolean;
  readonly numberOfLines?: number;
  readonly editable?: boolean;
  readonly capsule?: boolean;
  readonly keyboardType?: TextInputProps['keyboardType'];
  readonly autoComplete?: TextInputProps['autoComplete'];
  readonly autoCapitalize?: TextInputProps['autoCapitalize'];
  readonly returnKeyType?: TextInputProps['returnKeyType'];
  readonly accessibilityLabel?: string;
  readonly ariaInvalid?: boolean;
  readonly ariaDescribedBy?: string;
  readonly onSubmitEditing?: () => void;
  readonly style?: StyleProp<ViewStyle>;
  readonly inputBoxStyle?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

interface WebAriaProps {
  readonly 'aria-invalid'?: boolean;
  readonly 'aria-describedby'?: string;
}

const WEB_INPUT_NO_OUTLINE: StyleProp<TextStyle> =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle)
    : undefined;

/**
 * Campo de texto cristalino unificado ZENVU (>= 48px, ícono izquierdo, foco claro y soporte HC 2px).
 * Comparte la misma receta visual de `AuthTextField` para formularios Comprador y Empresa B2B.
 */
export function GlassTextField({
  label,
  value,
  onChangeText,
  placeholder,
  leadingIcon,
  prefixText,
  error,
  errorTestID,
  multiline = false,
  numberOfLines,
  editable = true,
  capsule = false,
  keyboardType,
  autoComplete,
  autoCapitalize,
  returnKeyType,
  accessibilityLabel,
  ariaInvalid,
  ariaDescribedBy,
  onSubmitEditing,
  style,
  inputBoxStyle,
  testID,
}: GlassTextFieldProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    isDark,
    isHighContrast,
    reduceMotion,
    reduceTransparency,
  } = useTheme();
  const generatedId = useId();
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [shakeCount, setShakeCount] = useState<number>(0);
  const prevErrorRef = useRef<string | null | undefined>(error || (ariaInvalid ? 'invalid' : null));

  // Temblor corto cuando aparece un error nuevo (no al montar con un error ya presente).
  const invalidSignal = error || (ariaInvalid ? 'invalid' : null);
  useEffect(() => {
    if (invalidSignal && invalidSignal !== prevErrorRef.current) {
      setShakeCount((count) => count + 1);
    }
    prevErrorRef.current = invalidSignal;
  }, [invalidSignal]);

  const hasError = Boolean(error) || Boolean(ariaInvalid);
  const resolvedErrorId = errorTestID ?? (testID ? `${testID}-error` : `${generatedId}-error`);
  const effectiveDescribedBy =
    ariaDescribedBy ?? (error ? resolvedErrorId : undefined);

  const backgroundColor =
    isHighContrast || reduceTransparency
      ? colors.bgSubtle
      : isDark
        ? isFocused
          ? 'rgba(58, 59, 54, 0.92)'
          : 'rgba(46, 48, 44, 0.72)'
        : isFocused
          ? '#FFFFFF'
          : 'rgba(255, 255, 255, 0.78)';

  const borderColor = hasError
    ? colors.statusDangerBorder
    : isFocused
      ? colors.focusRing
      : isHighContrast
        ? colors.borderInteractive
        : isDark
          ? colors.borderSubtle
          : colors.divider;

  const borderWidth =
    hasError || isFocused ? 2 : isHighContrast ? components.borderWidth : 1;

  const iconNode =
    typeof leadingIcon === 'function' ? leadingIcon(isFocused) : leadingIcon;

  const webTransition = getWebTransitionStyle(
    ['border-color', 'background-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  const ariaProps: Partial<TextInputProps> = {
    ...(ariaInvalid !== undefined
      ? { 'aria-invalid': ariaInvalid }
      : error
        ? { 'aria-invalid': true }
        : {}),
    ...(effectiveDescribedBy ? { 'aria-describedby': effectiveDescribedBy } : {}),
  } as WebAriaProps as Partial<TextInputProps>;

  return (
    <View style={[styles.root, style]}>
      {label ? (
        <Text style={[typography.micro, styles.label, { color: colors.textPrimary }]}>
          {label}
        </Text>
      ) : null}

      <Shake fire={shakeCount}>
      <View
        style={[
          styles.inputBox,
          multiline ? styles.multilineBox : null,
          {
            minHeight: multiline ? 96 : 48,
            borderRadius: capsule ? RADII.pill : RADII.lg,
            backgroundColor,
            borderColor,
            borderWidth,
            opacity: editable ? 1 : 0.65,
          },
          webTransition,
          getWebFocusRingStyle(isFocused, colors.focusRing, { disabled: !editable }),
          inputBoxStyle,
        ]}
      >
        {iconNode ? (
          <View style={[styles.leadingSlot, multiline ? styles.multilineIcon : null]}>
            {iconNode}
          </View>
        ) : null}

        {prefixText ? (
          <Text
            style={[
              typography.input,
              styles.prefix,
              { color: isFocused ? colors.accentText : colors.textSecondary },
            ]}
          >
            {prefixText}
          </Text>
        ) : null}

        <TextInput
          testID={testID}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          editable={editable}
          multiline={multiline}
          numberOfLines={numberOfLines}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          {...ariaProps}
          style={[
            typography.input,
            styles.input,
            multiline ? styles.multilineInput : null,
            WEB_INPUT_NO_OUTLINE,
            { color: colors.textPrimary },
          ]}
        />
      </View>
      </Shake>

      {error ? (
        <View
          nativeID={resolvedErrorId}
          testID={resolvedErrorId}
          role={Platform.OS === 'web' ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
          style={styles.errorRow}
        >
          <Icon name="alert" size={14} color={colors.statusDanger} />
          <Text style={[typography.micro, styles.errorText, { color: colors.statusDanger }]}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 6 },
  label: { fontWeight: '600' },
  inputBox: {
    width: '100%',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  multilineBox: { alignItems: 'flex-start', paddingVertical: 10 },
  leadingSlot: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  multilineIcon: { marginTop: 4 },
  prefix: { fontWeight: '700', flexShrink: 0 },
  input: { flex: 1, minWidth: 0, minHeight: 40, paddingVertical: 8 },
  multilineInput: { minHeight: 74, textAlignVertical: 'top', paddingVertical: 0 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  errorText: { flex: 1, minWidth: 0, fontWeight: '500' },
});
