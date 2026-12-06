import { act, render } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';
import { useDebouncedValue } from '../../src/hooks/useDebouncedValue';
import { createApiClient } from '../../src/services/apiClient';

interface SampleDto {
  readonly id: string;
}

function isSampleDto(payload: unknown): payload is SampleDto {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'id' in payload &&
    typeof (payload as { readonly id?: unknown }).id === 'string'
  );
}

describe('createApiClient — manejo de errores, abort, timeout y JSON inválido', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test('retorna ABORTED sin invocar fetch si la señal ya está cancelada', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as typeof fetch;

    const controller = new AbortController();
    controller.abort();

    const client = createApiClient('https://api.zenvu.test');
    const result = await client.getJson('/items', isSampleDto, {
      signal: controller.signal,
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('ABORTED');
    }
  });

  test('retorna ok=true con payload válido y mapea 404/500/JSON inválido/esquema inválido', async () => {
    const client = createApiClient('https://api.zenvu.test/');

    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 'prod-1' }),
    })) as unknown as typeof fetch;

    const okRes = await client.getJson('/items/1', isSampleDto);
    expect(okRes).toEqual({ ok: true, data: { id: 'prod-1' } });

    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    })) as unknown as typeof fetch;

    const badJsonRes = await client.getJson('/items/1', isSampleDto);
    expect(badJsonRes.ok).toBe(false);
    if (!badJsonRes.ok) {
      expect(badJsonRes.error.code).toBe('INVALID_RESPONSE');
    }

    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ wrongField: 123 }),
    })) as unknown as typeof fetch;

    const badSchemaRes = await client.getJson('/items/1', isSampleDto);
    expect(badSchemaRes.ok).toBe(false);
    if (!badSchemaRes.ok) {
      expect(badSchemaRes.error.code).toBe('INVALID_RESPONSE');
    }

    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 404,
      json: async () => ({}),
    })) as unknown as typeof fetch;

    const notFoundRes = await client.getJson('/items/missing', isSampleDto);
    expect(notFoundRes.ok).toBe(false);
    if (!notFoundRes.ok) {
      expect(notFoundRes.error.code).toBe('NOT_FOUND');
    }

    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 503,
      json: async () => ({}),
    })) as unknown as typeof fetch;

    const serverRes = await client.getJson('/items/fail', isSampleDto);
    expect(serverRes.ok).toBe(false);
    if (!serverRes.ok) {
      expect(serverRes.error.code).toBe('SERVER_ERROR');
    }
  });

  test('diferencia TIMEOUT real de error de red NETWORK_OFFLINE', async () => {
    const client = createApiClient('https://api.zenvu.test');

    global.fetch = jest.fn(
      (_url: unknown, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const abortErr = new Error('Aborted');
            abortErr.name = 'AbortError';
            reject(abortErr);
          });
        }),
    ) as unknown as typeof fetch;

    const timeoutRes = await client.getJson('/slow', isSampleDto, {
      timeoutMs: 15,
    });
    expect(timeoutRes.ok).toBe(false);
    if (!timeoutRes.ok) {
      expect(timeoutRes.error.code).toBe('TIMEOUT');
    }

    global.fetch = jest.fn(async () => {
      throw new TypeError('Network request failed');
    }) as unknown as typeof fetch;

    const offlineRes = await client.getJson('/offline', isSampleDto);
    expect(offlineRes.ok).toBe(false);
    if (!offlineRes.ok) {
      expect(offlineRes.error.code).toBe('NETWORK_OFFLINE');
    }
  });
});

describe('useDebouncedValue', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('retrasa la actualización hasta completar el delay configurado', () => {
    function Harness({ value }: { readonly value: string }): React.JSX.Element {
      const debounced = useDebouncedValue(value, 250);
      return <Text testID="debounced-out">{debounced}</Text>;
    }

    const view = render(<Harness value="lap" />);
    expect(view.getByTestId('debounced-out').props.children).toBe('lap');

    view.rerender(<Harness value="laptop" />);
    expect(view.getByTestId('debounced-out').props.children).toBe('lap');

    act(() => {
      jest.advanceTimersByTime(249);
    });
    expect(view.getByTestId('debounced-out').props.children).toBe('lap');

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(view.getByTestId('debounced-out').props.children).toBe('laptop');
  });
});
