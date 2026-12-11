import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AccessibleModal } from '../../../components/ui/AccessibleModal';
import { Button } from '../../../components/ui/Button';
import { GlassTextField } from '../../../components/ui/GlassTextField';
import type { CartItem } from '../../../types/buyer';

export function PersonalizationSheet({ item, onClose, onSave }: {
  readonly item: CartItem | null;
  readonly onClose: () => void;
  readonly onSave: (lineId: string, text: string) => void;
}): React.JSX.Element {
  return (
    <AccessibleModal testID="p12a-personalization" visible={item !== null} placement="sheet" title="Cambiar personalización" onClose={onClose}>
      {item ? <Fields item={item} onSave={onSave} /> : null}
    </AccessibleModal>
  );
}

function Fields({ item, onSave }: { readonly item: CartItem; readonly onSave: (lineId: string, text: string) => void }): React.JSX.Element {
  const [text, setText] = useState(item.personalization?.text ?? '');
  return (
    <View style={styles.body}>
      <GlassTextField testID="p12a-personalization-input" label="Qué quieres personalizar" value={text} onChangeText={setText} multiline />
      <Button testID="p12a-personalization-save" fullWidth label="Guardar texto" disabled={!text.trim()} onPress={() => onSave(item.lineId ?? item.productId, text)} />
    </View>
  );
}

const styles = StyleSheet.create({ body: { gap: 10 } });
