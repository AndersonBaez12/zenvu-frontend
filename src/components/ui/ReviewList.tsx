import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { ProductReview } from '../../types/review';
import { formatBogotaDate, formatRating } from '../../utils/formatters';
import { ratingSummary, stars } from '../../utils/reviews';
import { SurfaceCard } from './SurfaceCard';

export interface ReviewListProps {
  readonly testID: string;
  readonly rating: number;
  readonly reviewCount: number;
  readonly reviews: readonly ProductReview[];
  /** Dentro de otra tarjeta: sin superficie propia. */
  readonly embedded?: boolean;
}

export function ReviewList({ testID, rating, reviewCount, reviews, embedded = false }: ReviewListProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const summary = ratingSummary(rating, reviewCount, reviews);
  const latest = [...reviews].sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso)).slice(0, 4);
  const body = (
    <>
      <Text role="heading" aria-level={2} accessibilityRole="header" style={[typography.sectionTitle, { color: colors.textPrimary }]}>Reseñas</Text>
      <Text style={[typography.bodyDense, { color: colors.textSecondary }]}>
        {summary.count === 0 ? 'Aún no tiene reseñas.' : `${formatRating(summary.rating)} de 5 · ${summary.count === 1 ? '1 reseña' : `${summary.count} reseñas`}`}
      </Text>
      {latest.map((review) => (
        <View key={review.id} style={[styles.review, { borderTopColor: colors.divider }]}>
          <View style={styles.head}>
            <Text style={[typography.micro, styles.author, { color: colors.textPrimary }]}>{review.author}</Text>
            <Text accessibilityLabel={`${review.rating} de 5 estrellas`} style={[typography.micro, { color: colors.accentText }]}>{stars(review.rating)}</Text>
          </View>
          {review.comment ? <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>{review.comment}</Text> : null}
          <Text style={[typography.micro, { color: colors.textSecondary }]}>{formatBogotaDate(new Date(review.createdAtIso))}</Text>
        </View>
      ))}
    </>
  );
  return embedded
    ? <View testID={testID} style={[styles.embedded, { borderTopColor: colors.divider }]}>{body}</View>
    : <SurfaceCard testID={testID} borderRadius={RADII.hero} contentStyle={styles.card}>{body}</SurfaceCard>;
}

const styles = StyleSheet.create({
  card: { padding: SPACING[3], gap: SPACING[2] },
  embedded: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: SPACING[3], gap: SPACING[2] },
  review: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: SPACING[2], gap: 4 },
  head: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  author: { fontWeight: '700', flex: 1, minWidth: 0 },
});
