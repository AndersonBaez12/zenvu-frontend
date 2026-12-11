import { Platform } from 'react-native';
import { resolveInitialPreviewScreen } from '../../src/preview/previewConfig';

describe('la vista previa solo existe en desarrollo', () => {
  const globals = globalThis as unknown as { __DEV__: boolean; window?: unknown };
  const original = { dev: globals.__DEV__, os: Platform.OS, window: globals.window };

  afterEach(() => {
    globals.__DEV__ = original.dev;
    globals.window = original.window;
    Platform.OS = original.os;
  });

  it('ignora ?screen en un build publicado', () => {
    Platform.OS = 'web';
    globals.window = { location: { search: '?screen=p30-company-dashboard' } };

    globals.__DEV__ = true;
    expect(resolveInitialPreviewScreen()).toBe('p30-company-dashboard');
    globals.__DEV__ = false;
    expect(resolveInitialPreviewScreen()).toBe('p01-home');
  });
});
