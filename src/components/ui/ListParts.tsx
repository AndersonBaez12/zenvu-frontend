import React, { Children, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { getWebFocusRingStyle } from '../../theme/focus';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, TOUCH_TARGETS } from '../../theme/tokens';
import { Icon } from '../icons/Icons';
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
  const { colors, typography } = useTheme();
  const [focused, setFocused] = useState(false);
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
      style={[styles.action, { opacity: disabled ? 0.5 : 1 }, getWebFocusRingStyle(focused, colors.focusRing)]}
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
  const { colors, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      testID={testID}
      {...(Platform.OS === 'web' ? ({ role: 'checkbox', 'aria-checked': checked } as object) : { accessibilityRole: 'checkbox' as const })}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.check, getWebFocusRingStyle(focused, colors.focusRing)]}
    >
      <View style={[styles.box, { borderColor: checked ? colors.accentIcon : disabled ? colors.divider : colors.textSecondary, backgroundColor: checked ? colors.accentBg : 'transparent' }]}>
        {checked ? <Icon name="check" size={14} color={colors.accentOnBg} /> : null}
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
  const { colors, typography, components, isHighContrast } = useTheme();
  const [focused, setFocused] = useState<T | null>(null);
  return (
    <View role={Platform.OS === 'web' ? 'tablist' : undefined} accessibilityLabel={label} style={[styles.track, { backgroundColor: colors.bgSubtle, borderColor: colors.divider, borderWidth: components.borderWidth }]}>
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <Pressable
            key={tab.id}
            testID={`${testID}-${tab.id}`}
            {...(Platform.OS === 'web' ? ({ role: 'tab', 'aria-selected': selected } as object) : { accessibilityRole: 'tab' as const })}
            accessibilityState={{ selected }}
            onPress={() => onChange(tab.id)}
            onFocus={() => setFocused(tab.id)}
            onBlur={() => setFocused(null)}
            style={[styles.tab, selected ? { backgroundColor: isHighContrast ? colors.accentBg : colors.bgAccentSoft, borderColor: isHighContrast ? colors.borderInteractive : colors.accentIcon, borderWidth: isHighContrast ? 2 : 1.5 } : null, getWebFocusRingStyle(focused === tab.id, colors.focusRing)]}
          >
            <Text style={[typography.micro, { color: selected && isHighContrast ? colors.accentOnBg : colors.textPrimary, fontWeight: selected ? '700' : '500' }]}>{tab.count === undefined ? tab.label : `${tab.label} · ${tab.count}`}</Text>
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
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      {...(Platform.OS === 'web' && expanded !== undefined ? ({ 'aria-expanded': expanded } as object) : {})}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.row, getWebFocusRingStyle(focused, colors.focusRing)]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
