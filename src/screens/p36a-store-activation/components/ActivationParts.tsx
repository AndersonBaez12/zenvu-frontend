import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../../components/icons/Icons';
import { getWebFocusRingStyle } from '../../../theme/focus';
import { useTheme } from '../../../theme/ThemeContext';
import { RADII } from '../../../theme/tokens';

export type StepTone = 'done' | 'review' | 'pending' | 'later';

const TONE_LABEL: Record<StepTone, string> = { done: 'Listo', review: 'En revisión', pending: 'Falta', later: 'Después' };

/** Fila de un paso: número o check, texto y estado escrito (nunca solo color). */
export function ActivationStep({ index, tone, title, detail, onPress, testID }: {
  readonly index: number;
  /** Sin estado: solo explica qué se hará. */
  readonly tone?: StepTone;
  readonly title: string;
  readonly detail: string;
  readonly onPress?: () => void;
  readonly testID: string;
}): React.JSX.Element {
  const { colors, typography, components } = useTheme();
  const [focused, setFocused] = useState(false);
  const done = tone === 'done' || tone === 'review';
  const badge = tone === 'pending'
    ? { bg: colors.statusWarningBg, border: colors.statusWarningBorder, ink: colors.statusWarning }
    : tone === 'later'
      ? { bg: 'transparent', border: colors.divider, ink: colors.textSecondary }
      : { bg: colors.bgAccentSoft, border: colors.accentIcon, ink: colors.priceTextOnSurface };
  const body = (
    <>
      <View style={[styles.num, done ? { backgroundColor: colors.bgAccentSoft, borderColor: colors.accentIcon } : { backgroundColor: colors.bgSubtle, borderColor: colors.divider }, { borderWidth: components.borderWidth }]}>
        {done ? <Icon name="check" size={14} color={colors.accentIcon} /> : <Text style={[typography.micro, styles.bold, { color: colors.textPrimary }]}>{index}</Text>}
      </View>
      <View style={styles.copy}>
        <Text style={[typography.bodyDense, styles.semibold, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{detail}</Text>
      </View>
      {tone ? (
        <View style={[styles.badge, { backgroundColor: badge.bg, borderColor: badge.border }]}>
          <Text style={[typography.micro, styles.semibold, { color: badge.ink }]}>{TONE_LABEL[tone]}</Text>
        </View>
      ) : null}
    </>
  );
  if (!onPress) return <View testID={testID} style={styles.row}>{body}</View>;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${tone ? `${TONE_LABEL[tone]}. ` : ''}${detail}`}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.row, styles.pressable, getWebFocusRingStyle(focused, colors.focusRing)]}
    >
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 10 },
  pressable: { borderRadius: RADII.md },
  num: { width: 28, height: 28, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  badge: { minHeight: 28, paddingHorizontal: 9, borderRadius: RADII.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bold: { fontWeight: '700' },
  semibold: { fontWeight: '600' },
});
