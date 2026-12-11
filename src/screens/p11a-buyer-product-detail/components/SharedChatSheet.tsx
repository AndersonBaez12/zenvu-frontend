import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';
import { ChatThread } from '../../../components/ui/ChatThread';
import { DrawCheck } from '../../../components/ui/Effects';
import { PopIn } from '../../../components/ui/Reveal';
import { SwitchSettingRow } from '../../../components/ui/SwitchSettingRow';
import { useTheme } from '../../../theme/ThemeContext';
import type { SharedChat } from '../../../types/chat';

export interface SharedChatSheetProps {
  readonly visible: boolean;
  readonly productName: string;
  readonly chat: SharedChat | null;
  readonly onSend: (text: string) => string | null;
  readonly onToggleLink: (enabled: boolean) => void;
  readonly onClose: () => void;
}

export function SharedChatSheet({ visible, productName, chat, onSend, onToggleLink, onClose }: SharedChatSheetProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [copied, setCopied] = useState(false);
  const copy = (): void => {
    if (!chat) return;
    void navigator.clipboard?.writeText(chat.link).then(() => setCopied(true), () => setCopied(false));
  };
  return (
    <AccessibleModal testID="p11a-shared-chat" visible={visible && chat !== null} placement="sheet" title="Conversar sobre este producto" subtitle={productName} onClose={() => { setCopied(false); onClose(); }}>
      {chat ? (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          <Text selectable testID="p11a-shared-link" style={[typography.bodyDense, { color: chat.linkEnabled ? colors.textPrimary : colors.textSecondary }]}>{chat.link}</Text>
          {Platform.OS === 'web' && chat.linkEnabled ? <Button testID="p11a-copy-link" variant="secondary" fullWidth label={copied ? 'Enlace copiado' : 'Copiar enlace'} leadingIcon={copied ? <PopIn><DrawCheck size={18} color={colors.textPrimary} /></PopIn> : undefined} onPress={copy} /> : null}
          <SwitchSettingRow title="Enlace activo" description={chat.linkEnabled ? 'Quien lo tenga puede entrar al chat.' : 'Nadie puede entrar. La conversación se conserva.'} value={chat.linkEnabled} onValueChange={onToggleLink} switchTestID="p11a-link-enabled" accessibilityLabel="Enlace activo" />
          {chat.messages.length === 0 ? <Text style={[typography.micro, { color: colors.textSecondary }]}>Comparte el enlace. Los mensajes aparecen aquí.</Text> : null}
          <ChatThread testID="p11a-chat" messages={chat.messages} disabled={!chat.linkEnabled} onSend={onSend} />
        </ScrollView>
      ) : null}
    </AccessibleModal>
  );
}

const styles = StyleSheet.create({
  scroll: { maxHeight: 520 },
  content: { gap: 12 },
});
