import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { RADII, SPACING } from '../../theme/tokens';
import type { BotChannel, BotSettings } from '../../types/bot';
import type { UiAsyncState } from '../../types/ui';
import { Button } from './Button';
import { PageHeading } from './FormParts';
import { GlassTextField } from './GlassTextField';
import { ErrorState, OfflineBanner, Skeleton } from './States';
import { SurfaceCard } from './SurfaceCard';
import { SwitchSettingRow } from './SwitchSettingRow';

export interface BotSettingsFormProps {
  readonly testID: string;
  readonly uiState: UiAsyncState;
  readonly subtitle: string;
  readonly settings: BotSettings;
  /** La tienda enciende el bot y le da instrucciones; la plataforma solo maneja canales. */
  readonly withGeneral: boolean;
  /** Devuelve el mensaje de error, o null si quedó guardado. */
  readonly onSave: (settings: BotSettings) => Promise<string | null> | string | null;
  readonly onRetry: () => void;
}

export function BotSettingsForm({ testID, uiState, subtitle, settings, withGeneral, onSave, onRetry }: BotSettingsFormProps): React.JSX.Element {
  const { colors, typography } = useTheme();
  const [draft, setDraft] = useState(settings);
  const [message, setMessage] = useState('');

  if (uiState === 'loading') return <View testID={`${testID}-loading`} style={styles.content}><Skeleton height={64} /><Skeleton height={320} /></View>;
  if (uiState === 'error') return <ErrorState testID={`${testID}-error`} title="No pudimos cargar el bot" message="Intenta cargarlo otra vez." onRetry={onRetry} />;

  const offline = uiState === 'offline';
  const change = (next: BotSettings): void => { setDraft(next); setMessage(''); };
  const changeChannel = (type: BotChannel['type'], patch: Partial<BotChannel>): void => change({ ...draft, channels: draft.channels.map((item) => (item.type === type ? { ...item, ...patch } : item)) });
  const save = async (): Promise<void> => setMessage((await onSave(draft)) ?? 'Cambios guardados.');

  return (
    <View testID={`${testID}-content`} style={styles.content}>
      {offline ? <OfflineBanner testID={`${testID}-offline`} message="Sin conexión. Podrás guardar cuando vuelva." onRetry={onRetry} /> : null}
      <PageHeading title="Bot de ayuda" subtitle={subtitle} />
      {withGeneral ? (
        <>
          <SurfaceCard borderRadius={RADII.card} contentStyle={styles.card}>
            <SwitchSettingRow title="Bot encendido" description="Responde por tu tienda." value={draft.enabled} onValueChange={(enabled) => change({ ...draft, enabled })} switchTestID={`${testID}-enabled`} accessibilityLabel="Bot encendido" />
          </SurfaceCard>
          <GlassTextField testID={`${testID}-instructions`} label="Instrucciones de tu tienda" multiline value={draft.instructions} onChangeText={(instructions) => change({ ...draft, instructions })} />
        </>
      ) : null}
      {draft.channels.map((channel) => (
        <SurfaceCard key={channel.type} borderRadius={RADII.card} contentStyle={styles.channel}>
          <SwitchSettingRow title={`Canal de ${channel.type.toLocaleLowerCase('es-CO')}`} description={channel.type === 'Soporte' ? 'Pedidos, devoluciones y problemas.' : 'Dudas antes de comprar.'} value={channel.enabled} onValueChange={(enabled) => changeChannel(channel.type, { enabled })} switchTestID={`${testID}-${channel.type}`} accessibilityLabel={`Canal de ${channel.type}`} />
          <GlassTextField testID={`${testID}-${channel.type}-rules`} label="Qué responde" multiline value={channel.rules} onChangeText={(rules) => changeChannel(channel.type, { rules })} />
        </SurfaceCard>
      ))}
      <Button testID={`${testID}-save`} fullWidth label="Guardar cambios" disabled={offline} onPress={() => { void save(); }} />
      <Text accessibilityLiveRegion="polite" style={[typography.micro, styles.note, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: SPACING[3] },
  card: { paddingHorizontal: 12, paddingVertical: 4 },
  channel: { padding: 12, gap: SPACING[1] },
  note: { textAlign: 'center' },
});
