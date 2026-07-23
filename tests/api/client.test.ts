import { apiFetch, ApiError, configureAuthCallbacks, setTokens } from '../../src/shared/api/client';

type Init = { method?: string; headers?: Record<string, string>; body?: string };

function ok(body: unknown) {
  return { ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) };
}
function status(code: number, body: unknown = {}) {
  return { ok: false, status: code, json: async () => body, text: async () => JSON.stringify(body) };
}

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  (global as unknown as { fetch: typeof fetchMock }).fetch = fetchMock;
  setTokens({ accessToken: null, refreshToken: null });
});

describe('apiFetch — cliente HTTP', () => {
  it('adjunta Authorization y X-Organization-Id', async () => {
    setTokens({ accessToken: 'AT', refreshToken: 'RT' });
    fetchMock.mockResolvedValueOnce(ok([{ id: 't1' }]));

    const data = await apiFetch<{ id: string }[]>('/api/field/tasks/mine', { orgId: 'org-1' });

    expect(data).toEqual([{ id: 't1' }]);
    const [url, init] = fetchMock.mock.calls[0] as [string, Init];
    expect(url).toContain('/api/field/tasks/mine');
    expect(init.headers?.Authorization).toBe('Bearer AT');
    expect(init.headers?.['X-Organization-Id']).toBe('org-1');
  });

  it('ante un 401 renueva el token y reintenta con el nuevo', async () => {
    setTokens({ accessToken: 'OLD', refreshToken: 'RT' });
    const refreshed = jest.fn();
    configureAuthCallbacks({ onTokensRefreshed: refreshed, onSessionExpired: jest.fn() });

    fetchMock
      .mockResolvedValueOnce(status(401)) // primer intento
      .mockResolvedValueOnce(ok({ accessToken: 'NEW', refreshToken: 'RT2' })) // /api/auth/refresh
      .mockResolvedValueOnce(ok({ done: true })); // reintento

    const data = await apiFetch<{ done: boolean }>('/api/field/tasks/mine', { orgId: 'org-1' });

    expect(data).toEqual({ done: true });
    expect(refreshed).toHaveBeenCalledWith('NEW', 'RT2');
    // El reintento (3ra llamada) usa el token nuevo.
    const [, retryInit] = fetchMock.mock.calls[2] as [string, Init];
    expect(retryInit.headers?.Authorization).toBe('Bearer NEW');
  });

  it('lanza ApiError con code y message del backend', async () => {
    setTokens({ accessToken: 'AT', refreshToken: 'RT' });
    fetchMock.mockResolvedValue(status(403, { code: 'Tenant.NotAMember', message: 'No sos miembro.' }));

    await expect(apiFetch('/api/field/tasks/mine', { orgId: 'org-x' })).rejects.toMatchObject({
      code: 'Tenant.NotAMember',
      status: 403,
    });
    await expect(apiFetch('/api/field/tasks/mine', { orgId: 'org-x' })).rejects.toBeInstanceOf(ApiError);
  });
});
