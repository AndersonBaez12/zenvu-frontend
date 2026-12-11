import React from 'react';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { SPACING } from '../theme/tokens';
import type { PreviewScreenOption } from './previewConfig';

export interface PreviewScreenOptionsSectionProps {
  readonly title: string;
  readonly screens: readonly PreviewScreenOption[];
  readonly renderOption: (screen: PreviewScreenOption) => ReactNode;
}

export function PreviewScreenOptionsSection({ title, screens, renderOption }: PreviewScreenOptionsSectionProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  return <View style={styles.section}><Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{title}</Text><View style={styles.options}>{screens.map((screen) => renderOption(screen))}</View></View>;
}

const styles = StyleSheet.create({ section: { gap: SPACING[2] }, options: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING[2] } });
