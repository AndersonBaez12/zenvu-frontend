import React, { useRef, useState } from 'react';
import type { ViewProps } from 'react-native';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import controlImg from '../../../../assets/products/control-gaming-stage.webp';
import laptopImg from '../../../../assets/products/laptop-z15.webp';
import { AuthIcon, Icon } from '../../../components';
import { useResponsive } from '../../../hooks/useResponsive';
import { getWebFocusRingStyle } from '../../../theme/focus';
import {
  getWebTransitionStyle,
  MOTION_DURATION,
  MOTION_EASING_CSS,
  MOTION_SCALE,
} from '../../../theme/motion';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../../theme/tokens';
import type { RegistrationRole } from '../../../types/auth';

export interface RegistrationRoleSelectorProps {
  readonly value: RegistrationRole;
  readonly onChange: (nextRole: RegistrationRole) => void;
  readonly disabled?: boolean;
  /** `doors`: dos puertas con objeto (móvil >= 360px) */
  readonly variant?: 'segmented' | 'doors';
  readonly doorHeight?: number;
  readonly testID?: string;
}

interface WebRadioGroupKeyboardProps {
  readonly onKeyDown?: (event: {
    readonly key: string;
    preventDefault: () => void;
  }) => void;
}

interface FocusableNode {
  focus?: () => void;
}

const ROLE_OPTIONS: readonly {
  readonly id: RegistrationRole;
  readonly label: string;
}[] = [
  { id: 'buyer', label: 'Quiero comprar' },
  { id: 'seller', label: 'Quiero vender' },
] as const;

/**
 * Selector segmentado estrictamente excluyente (`buyer` XOR `seller`).
 * Usa semántica `radiogroup` / `radio` con `aria-checked`, foco visible AA y
 * apilamiento automático en `320px` cuando `fontScale >= 1.5`.
 */
export function RegistrationRoleSelector({
  value,
  onChange,
  disabled = false,
  variant = 'segmented',
  doorHeight = 112,
  testID = 'p03b-role-selector',
}: RegistrationRoleSelectorProps): React.JSX.Element {
  const {
    colors,
    components,
    typography,
    accessibility,
    reduceMotion,
    isHighContrast,
  } = useTheme();
  const responsive = useResponsive();
  const [focusedRole, setFocusedRole] = useState<RegistrationRole | null>(null);
  const radioRefs = useRef<Record<RegistrationRole, FocusableNode | null>>({
    buyer: null,
    seller: null,
  });

  const isDoors = variant === 'doors';
  const stackOptions =
    !isDoors && responsive.isCompact && accessibility.fontScaleMultiplier >= 1.5;
  const allowTwoLines = !stackOptions && responsive.width <= 360;
  const isTightHorizontal = !stackOptions && responsive.width <= 420;

  const moveSelectionAndFocus = (nextRole: RegistrationRole): void => {
    onChange(nextRole);
    if (Platform.OS === 'web') {
      radioRefs.current[nextRole]?.focus?.();
    }
  };

  const webGroupKeyboardProps: Partial<ViewProps> =
    Platform.OS === 'web'
      ? ({
          onKeyDown: (event: {
            readonly key: string;
            preventDefault: () => void;
          }) => {
            if (disabled) return;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              event.preventDefault();
              moveSelectionAndFocus(value === 'buyer' ? 'seller' : 'buyer');
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              event.preventDefault();
              moveSelectionAndFocus(value === 'seller' ? 'buyer' : 'seller');
            }
          },
        } as WebRadioGroupKeyboardProps as Partial<ViewProps>)
      : {};

  const webOptionTransition = getWebTransitionStyle(
    ['background-color', 'border-color'],
    MOTION_DURATION.fast,
    MOTION_EASING_CSS.easeOutCubic,
    reduceMotion,
  );

  return (
    <View testID={testID} style={styles.root}>
      <View
        role={Platform.OS === 'web' ? 'radiogroup' : undefined}
        accessibilityRole="radiogroup"
        accessibilityLabel="Tipo de cuenta exclusivo"
        {...webGroupKeyboardProps}
        style={
          isDoors
            ? styles.doorRow
            : [
                styles.track,
                stackOptions ? styles.trackColumn : styles.trackRow,
                {
                  backgroundColor: colors.bgInput,
                  borderColor: isHighContrast
                    ? colors.borderInteractive
                    : colors.divider,
                  borderWidth: components.borderWidth,
                },
              ]
        }
      >
        {ROLE_OPTIONS.map((option) => {
          const isSelected = value === option.id;
          const isFocused = focusedRole === option.id;

          const activeBg = isHighContrast
            ? colors.accentBg
            : colors.bgAccentSoft;
          const activeBorder = isHighContrast
            ? colors.borderInteractive
            : colors.accentIcon;
          const activeText = isHighContrast
            ? colors.accentOnBg
            : colors.textPrimary;
          const iconColor = isSelected
            ? isHighContrast
              ? colors.accentOnBg
              : colors.accentIcon
            : colors.textSecondary;

          if (isDoors) {
            return (
              <Pressable
                key={option.id}
                ref={(node) => {
                  radioRefs.current[option.id] = node as FocusableNode | null;
                }}
                testID={`p03b-role-${option.id}`}
                role="radio"
                accessibilityRole="radio"
                accessibilityLabel={`Cuenta tipo ${option.label}`}
                accessibilityState={{ checked: isSelected, disabled }}
                aria-checked={isSelected}
                disabled={disabled}
                onPress={disabled ? undefined : () => onChange(option.id)}
                onFocus={() => setFocusedRole(option.id)}
                onBlur={() => setFocusedRole(null)}
                style={({ pressed }) => [
                  styles.door,
                  {
                    height: doorHeight,
                    backgroundColor: isSelected ? colors.bgAccentSoft : colors.bgSheetSolid,
                    borderColor: isSelected ? colors.accentIcon : 'transparent',
                    opacity: disabled ? 0.65 : 1,
                    transform: [{ scale: pressed && !reduceMotion ? MOTION_SCALE.cardPress : 1 }],
                  },
                  webOptionTransition,
                  getWebFocusRingStyle(isFocused, colors.focusRing, { disabled }),
                ]}
              >
                <View
                  pointerEvents="none"
                  aria-hidden
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={styles.doorArt}
                >
                  <Image
                    alt=""
                    source={option.id === 'buyer' ? controlImg : laptopImg}
                    resizeMode="contain"
                    fadeDuration={0}
                    style={styles.doorImage}
                  />
                </View>
                <Text
                  style={[
                    typography.bodyDense,
                    styles.doorLabel,
                    { color: colors.textPrimary },
                  ]}
                >
                  {option.label}
                </Text>
                {isSelected ? (
                  <View style={[styles.doorCheck, { backgroundColor: colors.accentBg }]}>
                    <Icon name="check" size={14} color={colors.accentOnBg} strokeWidth={2.4} />
                  </View>
                ) : null}
              </Pressable>
            );
          }

          return (
            <Pressable
              key={option.id}
              ref={(node) => {
                radioRefs.current[option.id] = node as FocusableNode | null;
              }}
              testID={`p03b-role-${option.id}`}
              role="radio"
              accessibilityRole="radio"
              accessibilityLabel={`Cuenta tipo ${option.label}`}
              accessibilityState={{ checked: isSelected, disabled }}
              aria-checked={isSelected}
              disabled={disabled}
              onPress={disabled ? undefined : () => onChange(option.id)}
              onFocus={() => setFocusedRole(option.id)}
              onBlur={() => setFocusedRole(null)}
              style={[
                styles.segment,
                isTightHorizontal ? styles.segmentTight : null,
                stackOptions ? styles.segmentFull : styles.segmentEqualFlex,
                {
                  backgroundColor: isSelected ? activeBg : 'transparent',
                  borderColor: isSelected ? activeBorder : 'transparent',
                  borderWidth: isSelected
                    ? Math.max(1.5, components.borderWidth)
                    : 1,
                  opacity: disabled ? 0.65 : 1,
                },
                webOptionTransition,
                getWebFocusRingStyle(isFocused, colors.focusRing, { disabled }),
              ]}
            >
              {option.id === 'buyer' ? (
                <Icon name="profile" size={16} color={iconColor} />
              ) : (
                <AuthIcon name="store" size={16} color={iconColor} />
              )}
              <Text
                numberOfLines={allowTwoLines ? 2 : undefined}
                style={[
                  typography.micro,
                  styles.segmentLabel,
                  isTightHorizontal ? styles.segmentLabelTight : null,
                  {
                    color: isSelected ? activeText : colors.textSecondary,
                    fontWeight: isSelected ? '600' : '500',
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[typography.micro, { color: colors.textSecondary }]}>
        Cada cuenta sirve para comprar o para vender.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: 6 },
  doorRow: { width: '100%', flexDirection: 'row', gap: 10 },
  door: {
    flex: 1,
    minWidth: 0,
    borderRadius: 24,
    borderWidth: 2,
    padding: 10,
    alignItems: 'center',
    gap: 4,
    overflow: 'hidden',
  },
  doorArt: { flex: 1, width: '100%', minHeight: 0 },
  doorImage: { width: '100%', height: '100%' },
  doorLabel: { fontWeight: '700', textAlign: 'center' },
  doorCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    width: '100%',
    padding: 4,
    gap: 4,
    borderRadius: RADII.pill,
  },
  trackRow: { flexDirection: 'row', alignItems: 'center' },
  trackColumn: { flexDirection: 'column', borderRadius: RADII.category },
  segment: {
    minHeight: TOUCH_TARGETS.min,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentTight: {
    paddingHorizontal: 6,
    gap: 5,
  },
  segmentEqualFlex: { flex: 1, minWidth: 0 },
  segmentFull: { width: '100%' },
  segmentLabel: { fontSize: 13, textAlign: 'center', flexShrink: 1 },
  segmentLabelTight: { fontSize: 12.5 },
});
