import { useCallback, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';

// Posición por listado mientras la app está abierta: al volver de una ficha se recupera
const positions = new Map<string, number>();

/** Recuerda y restaura la posición vertical de un listado al regresar a él. */
export function useScrollMemory(key: string): {
  readonly ref: React.RefObject<ScrollView | null>;
  readonly onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  readonly onContentSizeChange: () => void;
  readonly scrollEventThrottle: number;
} {
  const ref = useRef<ScrollView | null>(null);
  const restored = useRef(false);
  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    positions.set(key, event.nativeEvent.contentOffset.y);
  }, [key]);
  // Se restaura cuando el contenido ya tiene altura suficiente
  const onContentSizeChange = useCallback(() => {
    if (restored.current) return;
    const y = positions.get(key);
    if (!y) { restored.current = true; return; }
    ref.current?.scrollTo({ y, animated: false });
    restored.current = true;
  }, [key]);
  return { ref, onScroll, onContentSizeChange, scrollEventThrottle: 100 };
}
