import { API_BASE_URL } from '../../config';

/** Error uniforme de la API: el backend responde `{ code, message }`. */
export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Estado de auth en un solo lugar, para que TODA request lleve los headers
 * correctos (espeja el patrón del panel web). El AuthProvider lo mantiene al día.
 */
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
}

let auth: AuthState = { accessToken: null, refreshToken: null };
let onTokensRefreshed: ((accessToken: string, refreshToken: string) => void) | null = null;
let onSessionExpired: (() => void) | null = null;

export function setTokens(next: Partial<AuthState>): void {
  auth = { ...auth, ...next };
}

export function getAccessToken(): string | null {
  return auth.accessToken;
}

export function configureAuthCallbacks(callbacks: {
  onTokensRefreshed: (accessToken: string, refreshToken: string) => void;
  onSessionExpired: () => void;
}): void {
  onTokensRefreshed = callbacks.onTokensRefreshed;
  onSessionExpired = callbacks.onSessionExpired;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Organización activa → header X-Organization-Id (endpoints tenant-scoped). */
  orgId?: string | null;
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: auth.refreshToken }),
      });
      if (!response.ok) return false;
      const tokens = (await response.json()) as { accessToken: string; refreshToken: string };
      setTokens({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
      onTokensRefreshed?.(tokens.accessToken, tokens.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

function execute(path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {};
  if (auth.accessToken) headers.Authorization = `Bearer ${auth.accessToken}`;
  if (options.orgId) headers['X-Organization-Id'] = options.orgId;
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  return fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? (options.body !== undefined ? 'POST' : 'GET'),
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

/** Request tipada con auth, header de tenant, refresh transparente y errores uniformes. */
export async function apiFetch<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await execute(path, options);

  // 401 en una ruta protegida → intentar refresh una vez y reintentar.
  if (response.status === 401 && auth.refreshToken && !path.startsWith('/api/auth/')) {
    if (await tryRefresh()) {
      response = await execute(path, options);
    } else {
      onSessionExpired?.();
    }
  }

  if (!response.ok) {
    let code = 'Unknown';
    let message = 'Ocurrió un error inesperado.';
    try {
      const parsed = (await response.json()) as { code?: string; message?: string };
      code = parsed.code ?? code;
      message = parsed.message ?? message;
    } catch {
      /* cuerpo de error no-JSON */
    }
    throw new ApiError(code, message, response.status);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
