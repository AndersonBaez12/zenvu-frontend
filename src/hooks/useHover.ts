import { useMemo, useState } from 'react';
import { Platform } from 'react-native';

export interface HoverBinding {
  readonly hovered: boolean;
  /** Props para `Pressable`; `undefined` fuera de web para no registrar hover en nativo. */
  readonly onHoverIn: (() => void) | undefined;
  readonly onHoverOut: (() => void) | undefined;
}

/** Estado de hover para `Pressable` (solo web). */
export function useHover(): HoverBinding {
  const [hovered, setHovered] = useState<boolean>(false);
  return useMemo<HoverBinding>(
    () =>
      Platform.OS === 'web'
        ? {
            hovered,
            onHoverIn: () => setHovered(true),
            onHoverOut: () => setHovered(false),
          }
        : { hovered: false, onHoverIn: undefined, onHoverOut: undefined },
    [hovered],
  );
}
