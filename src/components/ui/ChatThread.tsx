import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII } from '../../theme/tokens';
import type { ChatMessage } from '../../types/chat';
import { Button } from './Button';
import { GlassTextField } from './GlassTextField';

export interface ChatThreadProps {
  readonly testID: string;
  readonly messages: readonly ChatMessage[];
  readonly disabled?: boolean;
  /** Devuelve el mensaje de error, o null si se envió. */
  readonly onSend: (text: string) => string | null;
}

export function ChatThread({ testID, messages, disabled = false, onSend }: ChatThreadProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const send = (): void => {
    const problem = onSend(text);
    setError(problem);
    if (!problem) setText('');
  };
  return (
    <View style={styles.thread}>
      <View testID={`${testID}-messages`} accessibilityLiveRegion="polite" style={styles.messages}>
        {messages.map((message) => (
          <View key={message.id} style={[styles.bubble, message.mine ? styles.mine : styles.theirs, { backgroundColor: message.mine ? colors.bgAccentSoft : colors.bgSubtle }]}>
            {message.mine ? null : <Text style={[typography.micro, styles.author, { color: colors.textSecondary }]}>{message.author}</Text>}
            <Text style={[typography.bodyDense, { color: colors.textPrimary }]}>{message.text}</Text>
          </View>
        ))}
      </View>
      <GlassTextField testID={`${testID}-input`} label="Tu mensaje" value={text} editable={!disabled} onChangeText={(value) => { setText(value); setError(null); }} onSubmitEditing={send} />
      {error ? <Text testID={`${testID}-error`} role="alert" style={[typography.micro, { color: colors.statusDanger }]}>{error}</Text> : null}
      <Button testID={`${testID}-send`} fullWidth label="Enviar" disabled={disabled || !text.trim()} onPress={send} />
    </View>
  );
}

const styles = StyleSheet.create({
  thread: { gap: 10 },
  messages: { gap: 8 },
  bubble: { maxWidth: '85%', paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.md, gap: 2 },
  mine: { alignSelf: 'flex-end' },
  theirs: { alignSelf: 'flex-start' },
  author: { fontWeight: '700' },
});
