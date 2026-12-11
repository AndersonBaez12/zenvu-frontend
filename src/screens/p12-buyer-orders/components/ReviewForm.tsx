import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../../components/ui/Button';
import { PopWhenActive } from '../../../components/ui/Effects';
import { GlassTextField } from '../../../components/ui/GlassTextField';
import { MOTION_EFFECT } from '../../../theme/motion';
import { useTheme } from '../../../theme/ThemeContext';
import { TOUCH_TARGETS } from '../../../theme/tokens';

const STAR_CASCADE_MS = MOTION_EFFECT.starCascade;

export interface ReviewFormProps {
  readonly productName: string;
  /** Devuelve el mensaje de error, o null si quedó publicada. */
  readonly onSend: (rating: number, comment: string) => string | null;
  readonly onDone: () => void;
}

export function ReviewForm({ productName, onSend, onDone }: ReviewFormProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [rating, setRating] = useState(0);
  const [fromRating, setFromRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const send = (): void => {
    const problem = onSend(rating, comment);
    if (problem) setError(problem);
    else onDone();
  };
  return (
    <View testID="p12-review-form" style={styles.content}>
      <Text style={[typography.bodyDense, { color: colors.textPrimary, fontWeight: '600' }]}>{productName}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel="Calificación" style={styles.stars}>
        {[1, 2, 3, 4, 5].map((value) => (
          <Pressable key={value} testID={`p12-review-star-${value}`} accessibilityRole="radio" accessibilityState={{ checked: rating === value }} accessibilityLabel={value === 1 ? '1 estrella' : `${value} estrellas`} onPress={() => { setFromRating(rating); setRating(value); setError(null); }} style={styles.star}>
            <PopWhenActive active={value <= rating} delay={Math.max(0, value - fromRating - 1) * STAR_CASCADE_MS}>
              <Text style={[typography.sectionTitle, { color: value <= rating ? colors.accentText : colors.textSecondary }]}>{value <= rating ? '★' : '☆'}</Text>
            </PopWhenActive>
          </Pressable>
        ))}
      </View>
      <GlassTextField testID="p12-review-comment" label="Comentario (opcional)" multiline value={comment} onChangeText={(text) => { setComment(text); setError(null); }} />
      {error ? <Text testID="p12-review-error" role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <Button testID="p12-review-send" fullWidth label="Publicar reseña" onPress={send} />
      <Button variant="ghost" fullWidth label="Ahora no" onPress={onDone} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  stars: { flexDirection: 'row', justifyContent: 'center', gap: 4 },
  star: { minWidth: TOUCH_TARGETS.min, minHeight: TOUCH_TARGETS.min, alignItems: 'center', justifyContent: 'center' },
});
