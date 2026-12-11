import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { BotChannelType } from '../../types/bot';
import type { ChatMessage } from '../../types/chat';
import { ASSISTANT_QUESTIONS, assistantAnswer } from '../../utils/assistant';
import { AccessibleModal } from './AccessibleModal';
import { Button } from './Button';
import { ChatThread } from './ChatThread';
import { SegmentedTabs, TextAction } from './ListParts';

export interface AssistantSheetProps {
  readonly visible: boolean;
  /** Un visitante usa el bot, pero para hablar con una persona debe entrar (RF-81). */
  readonly isGuest: boolean;
  readonly onClose: () => void;
  readonly onLogin?: () => void;
}

const bot = (id: number, text: string): ChatMessage => ({ id: `bot-${id}`, author: 'Asistente', text, mine: false });

export function AssistantSheet({ visible, isGuest, onClose, onLogin }: AssistantSheetProps): React.JSX.Element {
  const [channel, setChannel] = useState<BotChannelType>('Ventas');
  const [messages, setMessages] = useState<readonly ChatMessage[]>([bot(0, 'Hola. Soy el asistente automático de ZENVU. ¿En qué te ayudo?')]);
  const [offerPerson, setOfferPerson] = useState(false);
  const [withPerson, setWithPerson] = useState(false);
  const [needsLogin, setNeedsLogin] = useState(false);

  const ask = (text: string): string | null => {
    const question = text.trim();
    if (!question) return 'Escribe tu pregunta.';
    const answer = withPerson ? null : assistantAnswer(question);
    setMessages((current) => {
      const next = [...current, { id: `mine-${current.length}`, author: 'Tú', text: question, mine: true }];
      if (withPerson) return next;
      return [...next, bot(next.length, answer ?? 'No tengo esa respuesta. Puedo pasarte con una persona.')];
    });
    setOfferPerson(!withPerson && !answer);
    return null;
  };

  const transfer = (): void => {
    setOfferPerson(false);
    if (isGuest) {
      setNeedsLogin(true);
      setMessages((current) => [...current, bot(current.length, 'Para hablar con una persona entra o crea tu cuenta.')]);
      return;
    }
    setWithPerson(true);
    setMessages((current) => [...current, bot(current.length, `Pasé tu conversación a ${channel.toLocaleLowerCase('es-CO')}. Una persona te responderá aquí.`)]);
  };

  return (
    <AccessibleModal testID="assistant" visible={visible} placement="sheet" title="Asistente ZENVU" onClose={onClose}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <SegmentedTabs<BotChannelType> testID="assistant-channel" label="Tema" value={channel} onChange={setChannel} tabs={[{ id: 'Ventas', label: 'Comprar' }, { id: 'Soporte', label: 'Ayuda' }]} />
        {withPerson ? null : (
          <View style={styles.quick}>
            {ASSISTANT_QUESTIONS[channel].map((question, index) => <TextAction key={question} testID={`assistant-question-${index}`} label={question} onPress={() => { ask(question); }} />)}
          </View>
        )}
        <ChatThread testID="assistant-chat" messages={messages} onSend={ask} />
        {offerPerson ? <Button testID="assistant-person" variant="secondary" fullWidth label="Hablar con una persona" onPress={transfer} /> : null}
        {needsLogin && onLogin ? <Button testID="assistant-login" variant="secondary" fullWidth label="Iniciar sesión" onPress={() => { onClose(); onLogin(); }} /> : null}
      </ScrollView>
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  scroll: { maxHeight: 520 },
  content: { gap: 12 },
  quick: { alignItems: 'flex-start' },
});
