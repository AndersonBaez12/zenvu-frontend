import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import { TABULAR_NUMS_STYLE } from '../../theme/typography';
import type { BuyerScoringSummary } from '../../types/buyer';
import { AccessibleModal } from '../ui/AccessibleModal';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProgressFill } from '../ui/Reveal';
import { Icon } from '../icons/Icons';
import { BuyerIcon } from './BuyerIcons';

export interface BuyerScoringBadgeProps {
  readonly scoring: BuyerScoringSummary;
  readonly testID?: string;
}

export function BuyerScoringBadge({ scoring, testID = 'buyer-scoring' }: BuyerScoringBadgeProps): React.JSX.Element {
  const { colors, typography, components, isHighContrast } = useTheme();
  const responsive = useResponsive();
  const [isOpen, setIsOpen] = useState(false);
  const safeScore = Math.max(0, Math.min(5, scoring.score));
  const tier = safeScore >= 4.5
    ? { label: 'Confiable', variant: 'success' as const }
    : safeScore >= 3
      ? { label: 'Estándar', variant: 'neutral' as const }
      : { label: 'En revisión', variant: 'warning' as const };
  const progressProps = Platform.OS === 'web'
    ? { role: 'progressbar' as const, 'aria-valuemin': 0, 'aria-valuemax': 5, 'aria-valuenow': safeScore, 'aria-valuetext': `${safeScore.toFixed(2)} de 5.00, ${scoring.tierLabel}` }
    : {};

  return (
    <View testID={testID} style={styles.root}>
      <View style={styles.topLine}>
        <Text style={[typography.micro, { color: colors.textSecondary, fontWeight: '600' }]}>Tu reputación</Text>
        <Button
          variant="ghost"
          testID="p10-scoring-explainer-trigger"
          accessibilityLabel="Cómo calculamos tu reputación"
          label="¿Cómo se calcula?"
          onPress={() => setIsOpen(true)}
          leadingIcon={<BuyerIcon name="info" size={15} color={colors.accentText} />}
          style={styles.explainerButton}
          textStyle={{ color: colors.accentText, fontSize: 12, fontWeight: '600' }}
        />
      </View>
      <View style={styles.scoreLine}>
        <View style={styles.scoreWrap}>
          <Text testID={`${testID}-score`} style={[typography.sectionTitle, styles.score, { color: colors.priceTextOnSurface }, TABULAR_NUMS_STYLE]}>{safeScore.toFixed(2)}</Text>
          <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>/ 5.00</Text>
        </View>
        <Badge variant={tier.variant} label={tier.label} icon={tier.variant === 'neutral' ? 'check' : undefined} />
      </View>
      <View
        {...progressProps}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 5, now: safeScore }}
        accessibilityLabel={`Tu reputación: ${safeScore.toFixed(2)} de 5.00`}
        style={[styles.progressTrack, { backgroundColor: colors.bgSubtle, borderColor: colors.borderSubtle, borderWidth: components.borderWidth }]}
      >
        <ProgressFill percent={(safeScore / 5) * 100} style={[styles.progressFill, { backgroundColor: isHighContrast ? colors.accentIcon : colors.accentBg }]} />
      </View>
      <View style={styles.scaleRow}>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>0.00</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>2.50</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }, TABULAR_NUMS_STYLE]}>5.00</Text>
      </View>
      <AccessibleModal
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title="Cómo calculamos tu reputación"
        subtitle="Se basa en tus compras y entregas, de 0 a 5."
        placement={responsive.isMobileLayout ? 'sheet' : 'center'}
        maxWidth={460}
        testID="p10-scoring-modal"
      >
        <View style={styles.modalContent}>
          <ScoringFactor title="Pagos y reservas a tiempo (45 %)" text="Pagos confirmados sin contracargos; compras y abonos pagados dentro del plazo." />
          <ScoringFactor title="Entregas recibidas (35 %)" text="Pedidos recibidos sin novedades y entrega confirmada con código." />
          <ScoringFactor title="Historial de cuenta (20 %)" text="Tiempo en Zenvu y uso habitual de tu cuenta." />
          <View style={[styles.note, { backgroundColor: colors.bgModalRow, borderColor: colors.divider }]}>
            <Icon name="shield" size={17} color={colors.accentIcon} />
            <Text style={[typography.bodyDense, { color: colors.textSecondary, flex: 1 }]}>Si crees que hay un error, escríbenos desde Privacidad y ayuda en tu perfil.</Text>
          </View>
          <Button fullWidth label="Entendido" onPress={() => setIsOpen(false)} />
        </View>
      </AccessibleModal>
    </View>
  );
}

function ScoringFactor({ title, text }: { readonly title: string; readonly text: string }): React.JSX.Element {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.factor}>
      <View style={[styles.factorIcon, { backgroundColor: colors.bgAccentSoft }]}><Icon name="check" size={14} color={colors.accentIcon} /></View>
      <View style={styles.factorCopy}>
        <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{title}</Text>
        <Text style={[typography.micro, { color: colors.textSecondary }]}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 9 },
  topLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  explainerButton: { minHeight: 44, paddingHorizontal: 6, gap: 4 },
  scoreLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  scoreWrap: { flexDirection: 'row', alignItems: 'baseline', gap: 5 },
  score: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  progressTrack: { width: '100%', height: 8, borderRadius: RADII.pill, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: RADII.pill },
  scaleRow: { flexDirection: 'row', justifyContent: 'space-between' },
  modalContent: { gap: 14 },
  factor: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  factorIcon: { width: 26, height: 26, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  factorCopy: { flex: 1, minWidth: 0, gap: 2 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderWidth: 1, borderRadius: RADII.md },
});
