import { apiFetch } from '../../shared/api/client';

/** Una organización a la que pertenece el usuario (identidad global cross-org). */
export interface OrganizationSummary {
  id: string;
  name: string;
  role: string;
  profile: string;
}

export const coreApi = {
  // Cross-org: se resuelve desde el JWT, sin header de tenant.
  organizations: () => apiFetch<OrganizationSummary[]>('/api/core/organizations'),
};
