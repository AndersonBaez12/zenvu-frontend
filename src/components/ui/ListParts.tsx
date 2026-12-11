import React, { Children, useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useHover } from '../../hooks/useHover';
import { getWebFocusRingStyle } from '../../theme/focus';
import {
  getPressFeedbackStyle,
  IS_TEST_ENV,
  MOTION_EASING,
  MOTION_EFFECT,
  MOTION_SCALE,
  NATIVE_DRIVER,
} from '../../theme/motion';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { DrawCheck } from './Effects';
import { SelectPop } from './Reveal';
import { SurfaceCard } from './SurfaceCard';

/** Una sola superficie con filas separadas por líneas. */
export function ListCard({ children, testID }: { readonly children: React.ReactNode; readonly testID?: string }): React.JSX.Element {
  const { colors } = useTheme();
  const rows = Children.toArray(children);
  return (
    <SurfaceCard testID={testID} borderRadius={RADII.card} contentStyle={styles.list}>
      {rows.map((row, index) => (
        <View key={index} style={index < rows.length - 1 ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.divider } : null}>
          {row}
        </View>
      ))}
    </SurfaceCard>
  );
}

interface TabLayout {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type PillTone = 'ok' | 'warn' | 'muted';

/** Estado escrito: nunca depende solo del color. */
export function StatusPill({ label, tone }: { readonly label: string; readonly tone: PillTone }): React.JSX.Element {
  const { colors, typography } = useTheme();
  const skin = tone === 'warn'
    ? { bg: colors.statusWarningBg, border: colors.statusWarningBorder, ink: colors.statusWarning }
    : tone === 'ok'
      ? { bg: colors.bgAccentSoft, border: colors.accentIcon, ink: colors.priceTextOnSurface }
      : { bg: 'transparent', border: colors.divider, ink: colors.textSecondary };
  return (
    <View style={[styles.pill, { backgroundColor: skin.bg, borderColor: skin.border }]}>
      <Text style={[typography.micro, styles.semibold, { color: skin.ink }]}>{label}</Text>
    </View>
  );
}

export function TextAction({ label, onPress, testID, danger = false, disabled = false, accessibilityLabel }: {
  readonly label: string;
  readonly onPress: () => void;
  readonly testID: string;
  readonly danger?: boolean;
  readonly disabled?: boolean;
  readonly accessibilityLabel?: string;
}): React.JSX.Element {
  const { colors, typography, reduceMotion } = useTheme();
  const [focused, setFocused] = useState(false);
  const hover = useHover();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={hover.onHoverIn}
      onHoverOut={hover.onHoverOut}
      style={({ pressed }) => [styles.action, { opacity: disabled ? 0.5 : 1 }, disabled ? null : getPressFeedbackStyle(pressed, reduceMotion, MOTION_SCALE.buttonPress, hover.hovered, 'highlight'), getWebFocusRingStyle(focused, colors.focusRing)]}
    >
      <Text style={[typography.bodyDense, styles.semibold, { color: danger ? colors.statusDanger : colors.accentText }]}>{label}</Text>
    </Pressable>
  );
}

/** Casilla con etiqueta y detalle opcional. Siempre empieza como la entregue quien la usa. */
export function CheckRow({ checked, label, detail, onChange, testID, disabled = false }: {
  readonly checked: boolean;
  readonly label: string;
  readonly detail?: string;
  readonly onChange: (next: boolean) => void;
  readonly testID: string;
  readonly disabled?: boolean;
}): React.JSX.Element {
  const { colors, typography, reduceMotion } = useTheme();
  const [focused, setFocused] = useState(false);
  const hover = useHover();
  const [touched, setTouched] = useState(false);
  return (
    <Pressable
      testID={testID}
      {...(Platform.OS === 'web' ? ({ role: 'checkbox', 'aria-checked': checked } as object) : { accessibilityRole: 'checkbox' as const })}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => { setTouched(true); onChange(!checked); }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={hover.onHoverIn}
      onHoverOut={hover.onHoverOut}
      style={({ pressed }) => [styles.check, disabled ? null : getPressFeedbackStyle(pressed, reduceMotion, MOTION_SCALE.rowPress, hover.hovered, 'highlight'), getWebFocusRingStyle(focused, colors.focusRing)]}
    >
      <View style={[styles.box, { borderColor: checked ? colors.accentIcon : disabled ? colors.divider : colors.textSecondary, backgroundColor: checked ? colors.accentBg : 'transparent' }]}>
        {checked ? <DrawCheck size={16} color={colors.accentOnBg} animated={touched} /> : null}
      </View>
      <View style={styles.checkCopy}>
        <Text style={[typography.bodyDense, detail ? styles.semibold : null, { color: colors.textPrimary }]}>{label}</Text>
        {detail ? <Text style={[typography.micro, { color: colors.textSecondary }]}>{detail}</Text> : null}
      </View>
    </Pressable>
  );
}

export function SegmentedTabs<T extends string>({ tabs, value, onChange, testID, label }: {
  readonly tabs: readonly { readonly id: T; readonly label: string; readonly count?: number }[];
  readonly value: T;
  readonly onChange: (next: T) => void;
  readonly testID: string;
  readonly label: string;
}): React.JSX.Element {
  const { colors, typography, components, isHighContrast, reduceMotion } = useTheme();
  const [focused, setFocused] = useState<T | null>(null);
  const [hoveredTab, setHoveredTab] = useState<T | null>(null);
  const [layouts, setLayouts] = useState<Partial<Record<T, TabLayout>>>({});
  const indicatorX = useRef(new Animated.Value(0)).current;
  const placedRef = useRef(false);
  const current = layouts[value];
  // El indicador solo existe cuando hay movimiento y se midió la pestaña; si no, la pestaña pinta su propio fondo.
  const slideIndicator = !reduceMotion && !IS_TEST_ENV && current !== undefined;
  const selectedSkin = { backgroundColor: isHighContrast ? colors.accentBg : colors.bgAccentSoft, borderColor: isHighContrast ? colors.borderInteractive : colors.accentIcon, borderWidth: isHighContrast ? 2 : 1.5 };
  const currentX = current ? current.x - components.borderWidth : undefined;

  useEffect(() => {
    if (currentX === undefined || !slideIndicator) {
      return undefined;
    }
    if (!placedRef.current) {
      placedRef.current = true;
      indicatorX.setValue(currentX);
      return undefined;
    }
    const anim = Animated.timing(indicatorX, {
      toValue: currentX,
      duration: MOTION_EFFECT.indicator,
      easing: MOTION_EASING.easeOutCubic,
      useNativeDriver: NATIVE_DRIVER,
    });
    anim.start();
    return () => {
      anim.stop();
    };
  }, [currentX, indicatorX, slideIndicator]);

  return (
    <View role={Platform.OS === 'web' ? 'tablist' : undefined} accessibilityLabel={label} style={[styles.track, { backgroundColor: colors.bgSubtle, borderColor: colors.divider, borderWidth: components.borderWidth }]}>
      {slideIndicator && current ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            selectedSkin,
            { width: current.width, height: current.height, top: current.y - components.borderWidth, transform: [{ translateX: indicatorX }] },
          ]}
        />
      ) : null}
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <Pressable
            key={tab.id}
            onLayout={(event) => {
              const next = event.nativeEvent.layout;
              setLayouts((prev) => {
                const known = prev[tab.id];
                return known && known.x === next.x && known.y === next.y && known.width === next.width && known.height === next.height
                  ? prev
                  : { ...prev, [tab.id]: { x: next.x, y: next.y, width: next.width, height: next.height } };
              });
            }}
            testID={`${testID}-${tab.id}`}
            {...(Platform.OS === 'web' ? ({ role: 'tab', 'aria-selected': selected } as object) : { accessibilityRole: 'tab' as const })}
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.id)}
            onFocus={() => setFocused(tab.id)}
            onBlur={() => setFocused(null)}
            onHoverIn={Platform.OS === 'web' ? () => setHoveredTab(tab.id) : undefined}
            onHoverOut={Platform.OS === 'web' ? () => setHoveredTab(null) : undefined}
            style={({ pressed }) => [styles.tab, getPressFeedbackStyle(pressed, reduceMotion, MOTION_SCALE.buttonPress, hoveredTab === tab.id, 'highlight'), selected && !slideIndicator ? selectedSkin : null, getWebFocusRingStyle(focused === tab.id, colors.focusRing)]}
          >
            <SelectPop selected={selected}>
              <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>{tab.count === undefined ? tab.label : `${tab.label} · ${tab.count}`}</Text>
            </SelectPop>
          </Pressable>
        );
      })}
    </View>
  );
}

export interface PressableRowProps {
  readonly children: React.ReactNode;
  readonly accessibilityLabel: string;
  readonly onPress: () => void;
  readonly testID: string;
  readonly expanded?: boolean;
}

export function PressableRow({ children, accessibilityLabel, onPress, testID, expanded }: PressableRowProps): React.JSX.Element {
  const { colors, reduceMotion } = useTheme();
  const [focused, setFocused] = useState(false);
  const hover = useHover();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      {...(Platform.OS === 'web' && expanded !== undefined ? ({ 'aria-expanded': expanded } as object) : {})}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onHoverIn={hover.onHoverIn}
      onHoverOut={hover.onHoverOut}
      style={({ pressed }) => [styles.row, getPressFeedbackStyle(pressed, reduceMotion, MOTION_SCALE.rowPress, hover.hovered, 'highlight'), getWebFocusRingStyle(focused, colors.focusRing)]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  indicator: { position: 'absolute', left: 0, borderRadius: RADII.pill },
  track: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: RADII.pill },
  tab: { flex: 1, minHeight: TOUCH_TARGETS.min, paddingHorizontal: 8, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: 14, paddingVertical: 2 },
  pill: { minHeight: 28, paddingHorizontal: 9, borderRadius: RADII.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  action: { minHeight: TOUCH_TARGETS.min, justifyContent: 'center', borderRadius: RADII.md },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, minHeight: TOUCH_TARGETS.min, paddingVertical: 8, borderRadius: RADII.md },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1, flexShrink: 0 },
  checkCopy: { flex: 1, minWidth: 0, gap: 2 },
  semibold: { fontWeight: '600' },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderRadius: RADII.md },
});
