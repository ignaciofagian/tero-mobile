import { apiFetch } from '../../shared/api/client';

export interface TokensResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresOnUtc: string;
}

export interface MeResponse {
  userId: string;
  email: string;
  fullName: string;
  isPlatformAdmin: boolean;
}

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<TokensResponse>('/api/auth/login', { method: 'POST', body: { email, password } }),
  me: () => apiFetch<MeResponse>('/api/auth/me'),
};
