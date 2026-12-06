import type * as ReactModule from 'react';
import type { ReactNode } from 'react';
import type * as ReactNativeModule from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

const mockMemoryStore = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key: string): Promise<string | null> => {
      return mockMemoryStore.has(key)
        ? (mockMemoryStore.get(key) ?? null)
        : null;
    }),
    setItem: jest.fn(async (key: string, value: string): Promise<void> => {
      mockMemoryStore.set(key, value);
    }),
    removeItem: jest.fn(async (key: string): Promise<void> => {
      mockMemoryStore.delete(key);
    }),
    clear: jest.fn(async (): Promise<void> => {
      mockMemoryStore.clear();
    }),
    getAllKeys: jest.fn(async (): Promise<readonly string[]> => {
      return Array.from(mockMemoryStore.keys());
    }),
  },
}));

jest.mock('expo-blur', () => {
  const mockReact = jest.requireActual<typeof ReactModule>('react');
  const mockRn =
    jest.requireActual<typeof ReactNativeModule>('react-native');

  return {
    BlurView: ({
      children,
      style,
      testID,
    }: {
      readonly children?: ReactNode;
      readonly style?: StyleProp<ViewStyle>;
      readonly testID?: string;
    }) =>
      mockReact.createElement(
        mockRn.View,
        {
          style,
          testID: testID ?? 'mock-blur-view',
        },
        children,
      ),
  };
});

jest.mock('react-native-safe-area-context', () => {
  const mockReact = jest.requireActual<typeof ReactModule>('react');
  const mockRn =
    jest.requireActual<typeof ReactNativeModule>('react-native');
  const inset = { top: 0, right: 0, bottom: 0, left: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };

  return {
    SafeAreaProvider: ({ children }: { readonly children?: ReactNode }) =>
      mockReact.createElement(mockRn.View, { style: { flex: 1 } }, children),
    SafeAreaView: ({
      children,
      style,
    }: {
      readonly children?: ReactNode;
      readonly style?: StyleProp<ViewStyle>;
    }) => mockReact.createElement(mockRn.View, { style }, children),
    useSafeAreaInsets: () => inset,
    useSafeAreaFrame: () => frame,
    initialWindowMetrics: { frame, insets: inset },
  };
});

jest.mock('expo-font', () => ({
  useFonts: () => [true, null] as const,
  isLoaded: () => true,
  loadAsync: jest.fn(async () => undefined),
}));

jest.mock('@expo-google-fonts/plus-jakarta-sans', () => ({
  useFonts: () => [true, null] as const,
  PlusJakartaSans_600SemiBold: 'PlusJakartaSans_600SemiBold',
  PlusJakartaSans_700Bold: 'PlusJakartaSans_700Bold',
}));

jest.mock('@expo-google-fonts/inter', () => ({
  useFonts: () => [true, null] as const,
  Inter_400Regular: 'Inter_400Regular',
  Inter_500Medium: 'Inter_500Medium',
  Inter_600SemiBold: 'Inter_600SemiBold',
  Inter_700Bold: 'Inter_700Bold',
}));

beforeEach(() => {
  mockMemoryStore.clear();
});
