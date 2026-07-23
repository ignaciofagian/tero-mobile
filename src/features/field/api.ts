import { apiFetch } from '../../shared/api/client';

/** Espeja MobilePackageDto del backend (GET /api/field/packages/mine). */
export interface MobilePackageDto {
  id: string;
  projectId: string;
  name: string;
  description: string | null;
  version: number;
  publishedOnUtc: string;
}

/** Espeja TaskDto del backend (GET /api/field/tasks/mine). */
export interface TaskDto {
  id: string;
  projectId: string;
  formId: string;
  assignedToUserId: string;
  title: string;
  featureId: string | null;
  status: string;
  dueOnUtc: string | null;
  packageId: string | null;
}

/** Un relevamiento a subir (espeja MobileSurvey; idempotente por clientId). */
export interface MobileSurvey {
  clientId: string;
  formId: string;
  taskId: string | null;
  answers: unknown;
  longitude: number | null;
  latitude: number | null;
  capturedOnUtc: string;
}

/**
 * Todas las rutas de Field son por organización activa → requieren orgId
 * (header X-Organization-Id). El manifiesto se devuelve como JSON crudo.
 */
export const fieldApi = {
  myPackages: (orgId: string) => apiFetch<MobilePackageDto[]>('/api/field/packages/mine', { orgId }),
  myTasks: (orgId: string) => apiFetch<TaskDto[]>('/api/field/tasks/mine', { orgId }),
  latestManifest: (packageId: string, orgId: string) =>
    apiFetch<unknown>(`/api/field/packages/${packageId}/releases/latest`, { orgId }),
  syncSurveys: (orgId: string, surveys: MobileSurvey[]) =>
    apiFetch<void>('/api/field/surveys/sync', { method: 'POST', body: { surveys }, orgId }),
};
