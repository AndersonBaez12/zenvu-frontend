export type ApiErrorCode =
  | 'NETWORK_OFFLINE'
  | 'TIMEOUT'
  | 'ABORTED'
  | 'NOT_FOUND'
  | 'SERVER_ERROR'
  | 'INVALID_RESPONSE';

export interface ApiError {
  readonly code: ApiErrorCode;
  readonly message: string;
  readonly statusCode?: number;
}

export type ApiResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: ApiError };

export interface ApiRequestOptions {
  readonly method?: 'GET' | 'POST';
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
  readonly headers?: Readonly<Record<string, string>>;
}

export interface ApiClient {
  getJson<T>(
    path: string,
    validator: (payload: unknown) => payload is T,
    options?: ApiRequestOptions,
  ): Promise<ApiResult<T>>;
}

const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Cliente HTTP tipado preparado para conectar con NestJS sin almacenar secretos en el cliente.
 */
export function createApiClient(baseUrl: string): ApiClient {
  const normalizedBase = baseUrl.replace(/\/+$/, '');

  return {
    async getJson<T>(
      path: string,
      validator: (payload: unknown) => payload is T,
      options?: ApiRequestOptions,
    ): Promise<ApiResult<T>> {
      if (options?.signal?.aborted) {
        return {
          ok: false,
          error: {
            code: 'ABORTED',
            message: 'La solicitud fue cancelada antes de enviarse.',
          },
        };
      }

      const controller = new AbortController();
      let timedOut = false;
      const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
      const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      const handleExternalAbort = (): void => {
        controller.abort();
      };
      options?.signal?.addEventListener('abort', handleExternalAbort);

      try {
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        const response = await fetch(`${normalizedBase}${cleanPath}`, {
          method: options?.method ?? 'GET',
          headers: {
            Accept: 'application/json',
            ...options?.headers,
          },
          signal: controller.signal,
        });

        if (response.status === 404) {
          return {
            ok: false,
            error: {
              code: 'NOT_FOUND',
              message: 'No encontramos el recurso solicitado.',
              statusCode: 404,
            },
          };
        }

        if (!response.ok) {
          return {
            ok: false,
            error: {
              code: 'SERVER_ERROR',
              message: 'No pudimos completar la solicitud en este momento.',
              statusCode: response.status,
            },
          };
        }

        let payload: unknown;
        try {
          payload = await response.json();
        } catch {
          return {
            ok: false,
            error: {
              code: 'INVALID_RESPONSE',
              message: 'La respuesta del servidor no contiene JSON válido.',
              statusCode: response.status,
            },
          };
        }

        if (!validator(payload)) {
          return {
            ok: false,
            error: {
              code: 'INVALID_RESPONSE',
              message: 'La respuesta del servidor no tiene el formato esperado.',
              statusCode: response.status,
            },
          };
        }

        return { ok: true, data: payload };
      } catch (error: unknown) {
        if (timedOut) {
          return {
            ok: false,
            error: {
              code: 'TIMEOUT',
              message:
                'La consulta tardó más de lo esperado. Inténtalo de nuevo.',
            },
          };
        }
        if (
          options?.signal?.aborted ||
          (error instanceof Error && error.name === 'AbortError')
        ) {
          return {
            ok: false,
            error: {
              code: 'ABORTED',
              message: 'La solicitud fue cancelada.',
            },
          };
        }
        return {
          ok: false,
          error: {
            code: 'NETWORK_OFFLINE',
            message:
              'Sin conexión a internet. Verifica tu red e inténtalo nuevamente.',
          },
        };
      } finally {
        clearTimeout(timer);
        options?.signal?.removeEventListener('abort', handleExternalAbort);
      }
    },
  };
}
