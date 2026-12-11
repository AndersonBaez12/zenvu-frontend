import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { BuyerBannerNotice } from '../../types/buyer';
import { Icon } from '../icons/Icons';
import { PopIn, Reveal } from '../ui/Reveal';
import { BuyerIcon } from './BuyerIcons';

export interface BuyerNoticeBannerProps {
  readonly notice: BuyerBannerNotice | null | undefined;
  readonly testID?: string;
}

export function BuyerNoticeBanner({ notice, testID = 'buyer-banner-notice' }: BuyerNoticeBannerProps): React.JSX.Element | null {
  const { colors, components, typography } = useTheme();
  if (!notice) return null;
  const palette = notice.tone === 'success'
    ? { color: colors.statusSuccess, bg: colors.statusSuccessBg, border: colors.statusSuccessBorder, icon: 'check' as const }
    : notice.tone === 'warning'
      ? { color: colors.statusWarning, bg: colors.statusWarningBg, border: colors.statusWarningBorder, icon: 'alert' as const }
      : notice.tone === 'danger'
        ? { color: colors.statusDanger, bg: colors.statusDangerBg, border: colors.statusDangerBorder, icon: 'alert' as const }
        : { color: colors.accentText, bg: colors.bgAccentSoft, border: colors.borderSubtle, icon: 'info' as const };
  const iconNode = palette.icon === 'info' ? <BuyerIcon name="info" size={17} color={palette.color} /> : <Icon name={palette.icon} size={17} color={palette.color} />;
  return (
    <Reveal resetKey={`${notice.title}|${notice.message}`}>
      <View testID={testID} role={Platform.OS === 'web' ? 'status' : undefined} accessibilityLiveRegion="polite" style={[styles.root, { backgroundColor: palette.bg, borderColor: palette.border, borderWidth: Math.max(1, components.statusBorderWidth) }]}>
        {notice.tone === 'success' ? <PopIn burst>{iconNode}</PopIn> : iconNode}
        <View style={styles.copy}>
          <Text style={[typography.bodyDense, { color: palette.color, fontWeight: '600' }]}>{notice.title}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{notice.message}</Text>
        </View>
      </View>
    </Reveal>
  );
}

const styles = StyleSheet.create({ root: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, padding: 12, borderRadius: RADII.md }, copy: { flex: 1, minWidth: 0, gap: 2 } });
